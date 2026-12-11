import User from '../models/User.js';
import Submission from '../models/Submission.js';
import Problem from '../models/Problem.js';
import { VERDICTS } from '../config/constants.js';

export const getUserProfile = async (req, res, next) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username }).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Compute rank
    const higherRatedCount = await User.countDocuments({
      role: { $ne: 'admin' },
      rating: { $gt: user.rating }
    });
    const rank = higherRatedCount + 1;

    res.status(200).json({
      success: true,
      user,
      rank
    });
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (req, res, next) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // 1. Total available problem counts per difficulty
    const [totalProblems, totalEasy, totalMedium, totalHard] = await Promise.all([
      Problem.countDocuments({ isPublished: true }),
      Problem.countDocuments({ isPublished: true, difficulty: 'Easy' }),
      Problem.countDocuments({ isPublished: true, difficulty: 'Medium' }),
      Problem.countDocuments({ isPublished: true, difficulty: 'Hard' })
    ]);

    // 2. Fetch distinct problems solved by this user
    const solvedProblemIds = await Submission.find({
      user: user._id,
      verdict: VERDICTS.ACCEPTED
    }).distinct('problem');

    // 3. Activity Heatmap data (submissions in last 180 days)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setDate(sixMonthsAgo.getDate() - 180);

    const activityAgg = await Submission.aggregate([
      {
        $match: {
          user: user._id,
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          acceptedCount: {
            $sum: { $cond: [{ $eq: ['$verdict', VERDICTS.ACCEPTED] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const activityHeatmap = activityAgg.map(item => ({
      date: item._id,
      count: item.count,
      acceptedCount: item.acceptedCount
    }));

    // 4. Recent submissions
    const recentSubmissions = await Submission.find({ user: user._id })
      .populate('problem', 'problemNumber title slug difficulty')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    // 5. Recommended unsolved problems based on user's current level
    const recommendedProblems = await Problem.find({
      _id: { $nin: solvedProblemIds },
      isPublished: true
    })
      .select('problemNumber title slug difficulty tags acceptanceRate')
      .limit(4)
      .lean();

    const stats = {
      solved: {
        total: user.solvedCount,
        allProblemsCount: totalProblems,
        easy: user.difficultyStats.easy || 0,
        totalEasy,
        medium: user.difficultyStats.medium || 0,
        totalMedium,
        hard: user.difficultyStats.hard || 0,
        totalHard
      },
      submissions: {
        total: user.totalSubmissions,
        acceptanceRate: user.totalSubmissions > 0
          ? Math.round((user.solvedCount / user.totalSubmissions) * 100)
          : 0
      },
      streak: user.streak,
      languageStats: user.languageStats,
      topicStats: Object.fromEntries(user.topicStats || new Map()),
      activityHeatmap,
      recentSubmissions,
      recommendedProblems,
      badges: user.badges
    };

    res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    next(error);
  }
};
