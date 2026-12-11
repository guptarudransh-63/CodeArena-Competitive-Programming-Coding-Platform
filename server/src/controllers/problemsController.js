import Problem from '../models/Problem.js';
import TestCase from '../models/TestCase.js';
import Submission from '../models/Submission.js';
import { VERDICTS } from '../config/constants.js';

export const getProblems = async (req, res, next) => {
  try {
    const {
      q,
      difficulty,
      tag,
      status,
      sortBy = 'problemNumber',
      order = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    const query = { isPublished: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { tags: { $regex: q, $options: 'i' } }
      ];
    }

    if (difficulty && ['Easy', 'Medium', 'Hard'].includes(difficulty)) {
      query.difficulty = difficulty;
    }

    if (tag) {
      query.tags = tag;
    }

    // Determine solved problem IDs for the current user if logged in
    let userSolvedProblemIds = new Set();
    if (req.user) {
      const acceptedSubmissions = await Submission.find({
        user: req.user._id,
        verdict: VERDICTS.ACCEPTED
      }).distinct('problem');

      userSolvedProblemIds = new Set(acceptedSubmissions.map(id => id.toString()));

      if (status === 'solved') {
        query._id = { $in: Array.from(userSolvedProblemIds) };
      } else if (status === 'unsolved') {
        query._id = { $nin: Array.from(userSolvedProblemIds) };
      }
    }

    const sortOptions = {};
    const sortDirection = order === 'desc' ? -1 : 1;
    if (sortBy === 'acceptanceRate') {
      sortOptions.acceptanceRate = sortDirection;
    } else if (sortBy === 'difficulty') {
      sortOptions.difficulty = sortDirection;
    } else if (sortBy === 'title') {
      sortOptions.title = sortDirection;
    } else {
      sortOptions.problemNumber = sortDirection;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [problems, total] = await Promise.all([
      Problem.find(query)
        .select('problemNumber title slug difficulty tags acceptanceRate totalSubmissions')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Problem.countDocuments(query)
    ]);

    // Annotate with user solved status
    const annotatedProblems = problems.map(prob => ({
      ...prob,
      isSolved: userSolvedProblemIds.has(prob._id.toString())
    }));

    res.status(200).json({
      success: true,
      count: problems.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      problems: annotatedProblems
    });
  } catch (error) {
    next(error);
  }
};

export const getProblemBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const problem = await Problem.findOne({ slug, isPublished: true });

    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    let isSolved = false;
    let userBestSubmission = null;

    if (req.user) {
      const best = await Submission.findOne({
        problem: problem._id,
        user: req.user._id
      }).sort({ verdict: 1, createdAt: -1 });

      if (best) {
        userBestSubmission = best;
        isSolved = best.verdict === VERDICTS.ACCEPTED;
      }
    }

    res.status(200).json({
      success: true,
      problem,
      isSolved,
      userBestSubmission
    });
  } catch (error) {
    next(error);
  }
};

export const createProblem = async (req, res, next) => {
  try {
    const {
      title,
      description,
      inputFormat,
      outputFormat,
      constraints,
      difficulty,
      tags,
      timeLimit,
      memoryLimit,
      sampleTestCases,
      starterCode,
      editorial,
      hiddenTestCases
    } = req.body;

    const count = await Problem.countDocuments();
    const problemNumber = count + 1;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const problem = await Problem.create({
      problemNumber,
      title,
      slug,
      description,
      inputFormat,
      outputFormat,
      constraints,
      difficulty,
      tags,
      timeLimit: timeLimit || 2.0,
      memoryLimit: memoryLimit || 256,
      sampleTestCases: sampleTestCases || [],
      starterCode: starterCode || {},
      editorial: editorial || '',
      author: req.user._id
    });

    // Create Test Case records
    const testCasesToInsert = [];

    // Add sample cases
    if (sampleTestCases && sampleTestCases.length > 0) {
      sampleTestCases.forEach((tc, idx) => {
        testCasesToInsert.push({
          problem: problem._id,
          input: tc.input,
          expectedOutput: tc.output,
          isHidden: false,
          isSample: true,
          order: idx,
          explanation: tc.explanation || ''
        });
      });
    }

    // Add hidden cases
    if (hiddenTestCases && hiddenTestCases.length > 0) {
      hiddenTestCases.forEach((tc, idx) => {
        testCasesToInsert.push({
          problem: problem._id,
          input: tc.input,
          expectedOutput: tc.output,
          isHidden: true,
          isSample: false,
          order: (sampleTestCases ? sampleTestCases.length : 0) + idx
        });
      });
    }

    if (testCasesToInsert.length > 0) {
      await TestCase.insertMany(testCasesToInsert);
    }

    res.status(201).json({
      success: true,
      message: 'Problem and test cases created successfully',
      problem
    });
  } catch (error) {
    next(error);
  }
};

export const updateProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const problem = await Problem.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Problem updated successfully',
      problem
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const problem = await Problem.findByIdAndDelete(id);

    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }

    // Remove associated test cases
    await TestCase.deleteMany({ problem: id });

    res.status(200).json({
      success: true,
      message: 'Problem and associated test cases deleted'
    });
  } catch (error) {
    next(error);
  }
};

export const getProblemTestCases = async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const testCases = await TestCase.find({ problem: problemId }).sort({ order: 1 });
    res.status(200).json({
      success: true,
      count: testCases.length,
      testCases
    });
  } catch (error) {
    next(error);
  }
};

export const addTestCase = async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const { input, expectedOutput, isHidden, isSample, explanation } = req.body;

    const count = await TestCase.countDocuments({ problem: problemId });
    const tc = await TestCase.create({
      problem: problemId,
      input,
      expectedOutput,
      isHidden: isHidden !== undefined ? isHidden : true,
      isSample: Boolean(isSample),
      explanation: explanation || '',
      order: count
    });

    res.status(201).json({
      success: true,
      testCase: tc
    });
  } catch (error) {
    next(error);
  }
};
