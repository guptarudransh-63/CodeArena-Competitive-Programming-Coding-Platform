import User from '../models/User.js';
import Problem from '../models/Problem.js';
import Submission from '../models/Submission.js';
import Contest from '../models/Contest.js';
import { judge0Client } from '../judge/judge0Client.js';
import { pistonClient } from '../judge/pistonClient.js';
import { isolatedLocalRunner } from '../judge/isolatedLocalRunner.js';

export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalProblems,
      totalSubmissions,
      totalContests,
      verdictCounts,
      recentUsers
    ] = await Promise.all([
      User.countDocuments(),
      Problem.countDocuments(),
      Submission.countDocuments(),
      Contest.countDocuments(),
      Submission.aggregate([
        { $group: { _id: '$verdict', count: { $sum: 1 } } }
      ]),
      User.find().sort({ createdAt: -1 }).limit(5).select('username email role rating createdAt')
    ]);

    const verdictStats = {};
    verdictCounts.forEach(item => {
      verdictStats[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalProblems,
        totalSubmissions,
        totalContests,
        verdictStats,
        recentUsers
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getSandboxHealth = async (req, res, next) => {
  try {
    const judgeEngineType = process.env.JUDGE_ENGINE || 'local';
    const isJudge0Configured = judge0Client.isConfigured();

    // Quick health probe test with simple code
    const testCode = 'print("CodeArena OK")';
    const startTime = Date.now();
    let runnerStatus = 'operational';
    let latency = 0;
    let message = 'Sandbox is active and executing code';

    try {
      const probeRes = await isolatedLocalRunner.executeTestCase({
        code: testCode,
        language: 'python',
        stdin: '',
        timeLimit: 2.0
      });
      latency = Date.now() - startTime;
      if (probeRes.verdict !== 'Accepted') {
        runnerStatus = 'warning';
        message = probeRes.stderr || 'Probe returned non-zero';
      }
    } catch (err) {
      runnerStatus = 'degraded';
      message = err.message;
    }

    res.status(200).json({
      success: true,
      health: {
        engine: judgeEngineType,
        status: runnerStatus,
        latencyMs: latency,
        judge0Configured: isJudge0Configured,
        message
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      users
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: `User ${user.username} role updated to ${role}`,
      user
    });
  } catch (error) {
    next(error);
  }
};
