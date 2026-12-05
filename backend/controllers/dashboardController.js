import mongoose from 'mongoose';
import Application from '../models/Application.js';

/**
 * @desc    Get application count statistics for the authenticated user
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
export const getDashboardStats = async (req, res) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.userId);

    const statusCounts = await Application.aggregate([
      { $match: { user: userObjectId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const stats = {
      totalApplications: 0,
      applied: 0,
      shortlisted: 0,
      interview: 0,
      selected: 0,
      rejected: 0,
    };

    const statusKeyMap = {
      Applied: 'applied',
      Shortlisted: 'shortlisted',
      Interview: 'interview',
      Selected: 'selected',
      Rejected: 'rejected',
    };

    for (const item of statusCounts) {
      const key = statusKeyMap[item._id];
      if (key) {
        stats[key] = item.count;
        stats.totalApplications += item.count;
      }
    }

    return res.status(200).json({ stats });
  } catch (error) {
    console.error('Dashboard stats error:', error.message);
    return res.status(500).json({
      message: 'Server error while loading dashboard statistics.',
    });
  }
};
