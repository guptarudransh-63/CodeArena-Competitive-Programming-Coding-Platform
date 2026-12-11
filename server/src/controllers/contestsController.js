import Contest from '../models/Contest.js';
import Problem from '../models/Problem.js';
import Submission from '../models/Submission.js';
import User from '../models/User.js';
import { VERDICTS } from '../config/constants.js';
import { emitToContest } from '../sockets/socketManager.js';

export const getContests = async (req, res, next) => {
  try {
    const contests = await Contest.find({ isPublished: true })
      .populate('problems.problem', 'title difficulty')
      .sort({ startTime: -1 })
      .lean();

    const now = new Date();
    const formattedContests = contests.map(c => {
      let status = 'upcoming';
      if (now >= new Date(c.startTime) && now <= new Date(c.endTime)) {
        status = 'running';
      } else if (now > new Date(c.endTime)) {
        status = 'ended';
      }

      const isRegistered = req.user
        ? c.registeredUsers.some(uid => uid.toString() === req.user._id.toString())
        : false;

      return {
        ...c,
        status,
        registeredCount: c.registeredUsers.length,
        isRegistered
      };
    });

    res.status(200).json({
      success: true,
      contests: formattedContests
    });
  } catch (error) {
    next(error);
  }
};

export const getContestBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const contest = await Contest.findOne({ slug, isPublished: true })
      .populate('problems.problem', 'problemNumber title slug difficulty tags acceptanceRate')
      .populate('registeredUsers', 'username avatar rating');

    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    const now = new Date();
    let status = 'upcoming';
    if (now >= contest.startTime && now <= contest.endTime) {
      status = 'running';
    } else if (now > contest.endTime) {
      status = 'ended';
    }

    const isRegistered = req.user
      ? contest.registeredUsers.some(u => u._id.toString() === req.user._id.toString())
      : false;

    // If contest hasn't started and user is not admin, hide problems list to prevent leaks
    const isAdmin = req.user && req.user.role === 'admin';
    const canViewProblems = status !== 'upcoming' || isAdmin;

    const contestObj = contest.toObject();
    if (!canViewProblems) {
      contestObj.problems = contestObj.problems.map(p => ({
        points: p.points,
        order: p.order
        // problem details hidden until contest begins
      }));
    }

    res.status(200).json({
      success: true,
      contest: {
        ...contestObj,
        status,
        isRegistered,
        registeredCount: contest.registeredUsers.length
      }
    });
  } catch (error) {
    next(error);
  }
};

export const registerForContest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const contest = await Contest.findById(id);

    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    const userId = req.user._id;
    const alreadyRegistered = contest.registeredUsers.some(uid => uid.toString() === userId.toString());

    if (alreadyRegistered) {
      return res.status(400).json({ success: false, message: 'Already registered for this contest' });
    }

    contest.registeredUsers.push(userId);
    await contest.save();

    res.status(200).json({
      success: true,
      message: 'Successfully registered for contest',
      registeredCount: contest.registeredUsers.length
    });
  } catch (error) {
    next(error);
  }
};

export const unregisterForContest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const contest = await Contest.findById(id);

    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    const now = new Date();
    if (now >= contest.startTime) {
      return res.status(400).json({ success: false, message: 'Cannot unregister after contest has started' });
    }

    contest.registeredUsers = contest.registeredUsers.filter(
      uid => uid.toString() !== req.user._id.toString()
    );
    await contest.save();

    res.status(200).json({
      success: true,
      message: 'Successfully unregistered from contest',
      registeredCount: contest.registeredUsers.length
    });
  } catch (error) {
    next(error);
  }
};

export const getContestLeaderboard = async (req, res, next) => {
  try {
    const { id } = req.params;
    const contest = await Contest.findById(id).populate('problems.problem', 'title problemNumber');

    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    // Get all submissions for this contest
    const submissions = await Submission.find({ contest: contest._id })
      .populate('user', 'username avatar rating')
      .sort({ createdAt: 1 })
      .lean();

    // ICPC-style scoring:
    // User -> score (points), penalty (minutes from start + 20 mins per wrong attempt before AC)
    const userMap = new Map();

    // Initialize registered participants
    contest.registeredUsers.forEach(userId => {
      userMap.set(userId.toString(), {
        userId: userId.toString(),
        username: 'Participant',
        avatar: '',
        rating: 1200,
        score: 0,
        penalty: 0,
        solvedCount: 0,
        problems: {} // problemId -> { solved: bool, attempts: number, time: number, points: number }
      });
    });

    const contestStartMs = new Date(contest.startTime).getTime();

    // Process submissions in chronological order
    submissions.forEach(sub => {
      const uid = sub.user._id.toString();
      if (!userMap.has(uid)) {
        userMap.set(uid, {
          userId: uid,
          username: sub.user.username,
          avatar: sub.user.avatar,
          rating: sub.user.rating || 1200,
          score: 0,
          penalty: 0,
          solvedCount: 0,
          problems: {}
        });
      }

      const participant = userMap.get(uid);
      participant.username = sub.user.username;
      participant.avatar = sub.user.avatar;
      participant.rating = sub.user.rating;

      const pid = sub.problem.toString();
      if (!participant.problems[pid]) {
        participant.problems[pid] = {
          solved: false,
          attempts: 0,
          time: 0,
          points: 0
        };
      }

      const probData = participant.problems[pid];

      // If already solved, ignore further submissions for ranking
      if (probData.solved) return;

      if (sub.verdict === VERDICTS.ACCEPTED) {
        probData.solved = true;
        probData.attempts += 1;
        const subTimeMinutes = Math.max(0, Math.floor((new Date(sub.createdAt).getTime() - contestStartMs) / 60000));
        probData.time = subTimeMinutes;

        // Find configured points for this problem
        const matchedProblem = contest.problems.find(p => p.problem._id.toString() === pid);
        const points = matchedProblem ? matchedProblem.points : 500;
        probData.points = points;

        participant.score += points;
        participant.solvedCount += 1;
        // ICPC Penalty: time of solve + 20 minutes for each previous wrong attempt
        const penaltyAddition = subTimeMinutes + (probData.attempts - 1) * 20;
        participant.penalty += penaltyAddition;
      } else {
        probData.attempts += 1;
      }
    });

    const leaderboard = Array.from(userMap.values())
      .filter(p => p.score > 0 || Object.keys(p.problems).length > 0)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.penalty - b.penalty;
      })
      .map((entry, index) => ({
        rank: index + 1,
        ...entry
      }));

    res.status(200).json({
      success: true,
      contestId: contest._id,
      title: contest.title,
      problems: contest.problems,
      leaderboard
    });
  } catch (error) {
    next(error);
  }
};

export const createContest = async (req, res, next) => {
  try {
    const { title, description, startTime, endTime, problems, rules } = req.body;

    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMinutes = Math.round((end - start) / (1000 * 60));

    if (durationMinutes <= 0) {
      return res.status(400).json({ success: false, message: 'End time must be after start time' });
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const contest = await Contest.create({
      title,
      slug,
      description,
      startTime: start,
      endTime: end,
      durationMinutes,
      problems: problems || [],
      rules: rules || undefined,
      author: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Contest created successfully',
      contest
    });
  } catch (error) {
    next(error);
  }
};

export const addContestAnnouncement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, message } = req.body;

    const contest = await Contest.findById(id);
    if (!contest) {
      return res.status(404).json({ success: false, message: 'Contest not found' });
    }

    contest.announcements.push({ title, message, createdAt: new Date() });
    await contest.save();

    emitToContest(contest._id.toString(), 'contest:announcement', {
      title,
      message,
      createdAt: new Date()
    });

    res.status(201).json({
      success: true,
      announcements: contest.announcements
    });
  } catch (error) {
    next(error);
  }
};
