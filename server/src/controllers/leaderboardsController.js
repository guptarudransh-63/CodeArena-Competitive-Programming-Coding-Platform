import User from '../models/User.js';

export const getGlobalLeaderboard = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find({ role: { $ne: 'admin' } })
        .select('username avatar rating maxRating solvedCount totalSubmissions streak badges createdAt')
        .sort({ rating: -1, solvedCount: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments({ role: { $ne: 'admin' } })
    ]);

    const rankedUsers = users.map((u, index) => ({
      rank: skip + index + 1,
      ...u,
      acceptanceRate: u.totalSubmissions > 0
        ? Math.round((u.solvedCount / u.totalSubmissions) * 100)
        : 0
    }));

    res.status(200).json({
      success: true,
      count: rankedUsers.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      leaderboard: rankedUsers
    });
  } catch (error) {
    next(error);
  }
};
