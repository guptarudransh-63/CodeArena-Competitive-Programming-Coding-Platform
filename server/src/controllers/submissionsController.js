import Submission from '../models/Submission.js';
import Problem from '../models/Problem.js';
import TestCase from '../models/TestCase.js';
import User from '../models/User.js';
import Contest from '../models/Contest.js';
import { judgeEngine } from '../judge/judgeEngine.js';
import { VERDICTS } from '../config/constants.js';
import { emitToUser, emitToContest, emitGlobal, emitToAdmin } from '../sockets/socketManager.js';

export const runCode = async (req, res, next) => {
  try {
    const { problemId, code, language, customInput } = req.body;

    if (!code || !language) {
      return res.status(400).json({ success: false, message: 'Code and language are required' });
    }

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    let casesToRun = problem.sampleTestCases;
    if (customInput !== undefined && customInput !== null && customInput.trim() !== '') {
      casesToRun = [
        {
          input: customInput,
          output: '',
          explanation: 'Custom User Test Case'
        }
      ];
    }

    const results = await judgeEngine.runSampleCases({
      code,
      language,
      sampleCases: casesToRun,
      timeLimit: problem.timeLimit || 2.0,
      memoryLimit: problem.memoryLimit || 256
    });

    res.status(200).json({
      success: true,
      results
    });
  } catch (error) {
    next(error);
  }
};

export const submitCode = async (req, res, next) => {
  try {
    const { problemId, code, language, contestId } = req.body;
    const userId = req.user._id;

    if (!code || !language) {
      return res.status(400).json({ success: false, message: 'Code and language are required' });
    }

    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    // Check contest constraints if submitted within a contest
    let contest = null;
    if (contestId) {
      contest = await Contest.findById(contestId);
      if (!contest) {
        return res.status(404).json({ success: false, message: 'Contest not found' });
      }

      const now = new Date();
      if (now < contest.startTime) {
        return res.status(403).json({ success: false, message: 'Contest has not started yet' });
      }
      if (now > contest.endTime) {
        return res.status(403).json({ success: false, message: 'Contest has ended' });
      }
    }

    // Retrieve all test cases for this problem (sample + hidden)
    const testCases = await TestCase.find({ problem: problem._id }).sort({ order: 1 });

    if (testCases.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No test cases configured for this problem yet.'
      });
    }

    // 1. Create Pending Submission in MongoDB
    const submission = await Submission.create({
      user: userId,
      problem: problem._id,
      contest: contestId || null,
      code,
      language,
      verdict: VERDICTS.PENDING,
      totalCases: testCases.length,
      passedCases: 0
    });

    // Notify user immediately via socket and return submission ID
    emitToUser(userId.toString(), 'submission:created', {
      submissionId: submission._id,
      verdict: VERDICTS.PENDING
    });

    // Respond to HTTP request right away with Pending submission
    res.status(202).json({
      success: true,
      message: 'Submission queued for judging',
      submission: {
        id: submission._id,
        verdict: submission.verdict,
        status: 'queued'
      }
    });

    // 2. Perform Real Asynchronous Sandbox Execution
    (async () => {
      try {
        submission.verdict = VERDICTS.JUDGING;
        await submission.save();

        emitToUser(userId.toString(), 'submission:status', {
          submissionId: submission._id,
          verdict: VERDICTS.JUDGING
        });

        // Judge all test cases with progress feedback
        const judgeResult = await judgeEngine.judgeSubmission({
          code,
          language,
          testCases,
          timeLimit: problem.timeLimit || 2.0,
          memoryLimit: problem.memoryLimit || 256,
          onProgress: (progress) => {
            emitToUser(userId.toString(), 'submission:progress', {
              submissionId: submission._id,
              ...progress
            });
          }
        });

        submission.verdict = judgeResult.verdict;
        submission.passedCases = judgeResult.passedCases;
        submission.totalCases = judgeResult.totalCases;
        submission.executionTime = judgeResult.executionTime;
        submission.memory = judgeResult.memory;
        submission.errorDetails = judgeResult.errorDetails || '';
        submission.testCaseResults = judgeResult.caseResults;
        submission.score = judgeResult.score;

        await submission.save();

        // Update problem statistics
        await problem.updateStats(judgeResult.verdict === VERDICTS.ACCEPTED);

        // Update user statistics
        const user = await User.findById(userId);
        if (user) {
          user.totalSubmissions += 1;

          // Track language usage
          if (user.languageStats[language] !== undefined) {
            user.languageStats[language] += 1;
          }

          // Check if this problem was already solved by user
          const wasPreviouslyAccepted = await Submission.findOne({
            user: userId,
            problem: problem._id,
            verdict: VERDICTS.ACCEPTED,
            _id: { $ne: submission._id }
          });

          if (judgeResult.verdict === VERDICTS.ACCEPTED && !wasPreviouslyAccepted) {
            user.solvedCount += 1;
            const diffKey = problem.difficulty.toLowerCase();
            if (user.difficultyStats[diffKey] !== undefined) {
              user.difficultyStats[diffKey] += 1;
            }

            // Update topic stats
            if (problem.tags && problem.tags.length > 0) {
              problem.tags.forEach(tag => {
                const current = user.topicStats.get(tag) || 0;
                user.topicStats.set(tag, current + 1);
              });
            }

            // Streak tracking
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (user.streak.lastActiveDate) {
              const lastActive = new Date(user.streak.lastActiveDate);
              lastActive.setHours(0, 0, 0, 0);
              const diffDays = Math.round((today - lastActive) / (1000 * 60 * 60 * 24));

              if (diffDays === 1) {
                user.streak.current += 1;
              } else if (diffDays > 1) {
                user.streak.current = 1;
              }
            } else {
              user.streak.current = 1;
            }

            user.streak.longest = Math.max(user.streak.longest, user.streak.current);
            user.streak.lastActiveDate = new Date();

            // Check badges
            if (user.solvedCount === 1) {
              user.badges.push({
                name: 'First Blood',
                description: 'Solved your first algorithmic problem on CodeArena',
                icon: 'zap'
              });
            }
            if (user.solvedCount === 5) {
              user.badges.push({
                name: 'Code Explorer',
                description: 'Solved 5 algorithmic problems',
                icon: 'compass'
              });
            }
            if (user.solvedCount === 10) {
              user.badges.push({
                name: 'Problem Slayer',
                description: 'Solved 10 algorithmic problems',
                icon: 'award'
              });
            }
          }

          await user.save();
        }

        // Notify client through Socket.IO
        const verdictPayload = {
          submissionId: submission._id,
          problemId: problem._id,
          verdict: submission.verdict,
          passedCases: submission.passedCases,
          totalCases: submission.totalCases,
          executionTime: submission.executionTime,
          memory: submission.memory,
          score: submission.score
        };

        emitToUser(userId.toString(), 'submission:judged', verdictPayload);

        if (contestId) {
          emitToContest(contestId, 'contest:submission', {
            username: user.username,
            problemId: problem._id,
            verdict: submission.verdict,
            time: new Date()
          });
        }

        emitGlobal('feed:submission', {
          username: user.username,
          problemTitle: problem.title,
          verdict: submission.verdict,
          language: submission.language
        });

      } catch (judgeError) {
        console.error('[Judge] Asynchronous judging failure:', judgeError);
        submission.verdict = VERDICTS.INTERNAL_ERROR;
        submission.errorDetails = judgeError.message;
        await submission.save();

        emitToUser(userId.toString(), 'submission:judged', {
          submissionId: submission._id,
          verdict: VERDICTS.INTERNAL_ERROR,
          error: judgeError.message
        });
      }
    })();

  } catch (error) {
    next(error);
  }
};

export const getSubmissions = async (req, res, next) => {
  try {
    const { problemId, userId, language, verdict, contestId, page = 1, limit = 20 } = req.query;

    const query = {};
    if (problemId) query.problem = problemId;
    if (userId) query.user = userId;
    if (language) query.language = language;
    if (verdict) query.verdict = verdict;
    if (contestId) query.contest = contestId;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [submissions, total] = await Promise.all([
      Submission.find(query)
        .populate('user', 'username avatar rating')
        .populate('problem', 'problemNumber title slug difficulty')
        .select('-code -testCaseResults') // Don't send entire source code in list
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Submission.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: submissions.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      submissions
    });
  } catch (error) {
    next(error);
  }
};

export const getSubmissionById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const submission = await Submission.findById(id)
      .populate('user', 'username avatar rating')
      .populate('problem', 'problemNumber title slug difficulty timeLimit memoryLimit');

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    // Check visibility permissions
    // Owner or admin can view source code and details
    const isOwner = req.user && req.user._id.toString() === submission.user._id.toString();
    const isAdmin = req.user && req.user.role === 'admin';

    // Filter hidden test case details if user is not admin
    const sanitizedSubmission = submission.toObject();
    if (!isAdmin) {
      sanitizedSubmission.testCaseResults = sanitizedSubmission.testCaseResults.map(tc => {
        if (!tc.isSample) {
          return {
            testCaseIndex: tc.testCaseIndex,
            isSample: false,
            passed: tc.passed,
            verdict: tc.verdict,
            executionTime: tc.executionTime,
            memory: tc.memory
            // hidden input/expectedOutput/actualOutput omitted
          };
        }
        return tc;
      });
    }

    res.status(200).json({
      success: true,
      submission: sanitizedSubmission,
      canViewCode: isOwner || isAdmin
    });
  } catch (error) {
    next(error);
  }
};

export const rejudgeSubmission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const submission = await Submission.findById(id);

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    const testCases = await TestCase.find({ problem: submission.problem }).sort({ order: 1 });
    const problem = await Problem.findById(submission.problem);

    submission.verdict = VERDICTS.JUDGING;
    await submission.save();

    res.status(200).json({ success: true, message: 'Rejudging started' });

    (async () => {
      const judgeResult = await judgeEngine.judgeSubmission({
        code: submission.code,
        language: submission.language,
        testCases,
        timeLimit: problem ? problem.timeLimit : 2.0,
        memoryLimit: problem ? problem.memoryLimit : 256
      });

      submission.verdict = judgeResult.verdict;
      submission.passedCases = judgeResult.passedCases;
      submission.totalCases = judgeResult.totalCases;
      submission.executionTime = judgeResult.executionTime;
      submission.memory = judgeResult.memory;
      submission.testCaseResults = judgeResult.caseResults;
      submission.score = judgeResult.score;
      await submission.save();

      emitToUser(submission.user.toString(), 'submission:judged', {
        submissionId: submission._id,
        verdict: submission.verdict
      });
    })();

  } catch (error) {
    next(error);
  }
};
