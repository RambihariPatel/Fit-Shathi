const Activity = require('../models/Activity');
const { ACTIVITY_CATEGORIES } = require('../config/constants');
const {
  estimateCalories,
  getCurrentWeekBounds,
  syncUserStatsAndBadges,
} = require('../services/fitnessService');

// POST /api/activities
const createActivity = async (req, res, next) => {
  try {
    const { activityType, duration, date, distance, notes } = req.body;

    if (!activityType || !ACTIVITY_CATEGORIES.includes(activityType)) {
      return res.status(400).json({ message: 'Please choose a valid activity category.' });
    }
    const parsedDuration = Number(duration);
    if (!Number.isFinite(parsedDuration) || parsedDuration < 1 || parsedDuration > 600) {
      return res.status(400).json({ message: 'Duration must be between 1 and 600 minutes.' });
    }

    let parsedDistance = null;
    if (distance !== '' && distance !== null && distance !== undefined) {
      parsedDistance = Number(distance);
      if (!Number.isFinite(parsedDistance) || parsedDistance < 0) {
        return res.status(400).json({ message: 'Distance must be a valid non-negative number.' });
      }
    }

    const parsedDate = date ? new Date(date) : new Date();
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid activity date.' });
    }

    const estimatedCalories = estimateCalories(activityType, parsedDuration, req.user.weight);

    const activity = await Activity.create({
      user: req.user._id,
      activityType,
      duration: parsedDuration,
      date: parsedDate,
      distance: parsedDistance,
      notes: notes ? String(notes).trim() : '',
      estimatedCalories,
      verificationStatus: 'self-reported',
    });

    const { newlyAwardedBadges, user } = await syncUserStatsAndBadges(req.user._id);

    res.status(201).json({
      message: 'Activity logged successfully (self-reported).',
      activity,
      newlyAwardedBadges,
      currentStreak: user?.currentStreak || 0,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/activities
const getActivities = async (req, res, next) => {
  try {
    const { category, range, startDate, endDate, search } = req.query;

    const query = { user: req.user._id };

    if (category && category !== 'All') {
      query.activityType = category;
    }

    const now = new Date();
    if (range === 'week') {
      const { weekStart, weekEnd } = getCurrentWeekBounds(now);
      query.date = { $gte: weekStart, $lte: weekEnd };
    } else if (range === 'month') {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      query.date = { $gte: monthStart, $lte: monthEnd };
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const s = new Date(startDate);
        s.setHours(0, 0, 0, 0);
        query.date.$gte = s;
      }
      if (endDate) {
        const e = new Date(endDate);
        e.setHours(23, 59, 59, 999);
        query.date.$lte = e;
      }
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ notes: regex }, { activityType: regex }];
    }

    const [filteredActivities, allUserActivities] = await Promise.all([
      Activity.find(query).sort({ date: -1, createdAt: -1 }),
      Activity.find({ user: req.user._id }),
    ]);

    const { weekStart, weekEnd } = getCurrentWeekBounds(now);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

    const weeklyActs = allUserActivities.filter((a) => {
      const d = new Date(a.date);
      return d >= weekStart && d <= weekEnd;
    });
    const monthlyActs = allUserActivities.filter((a) => new Date(a.date) >= monthStart);

    const summary = {
      filteredCount: filteredActivities.length,
      filteredDuration: filteredActivities.reduce((s, a) => s + (a.duration || 0), 0),
      totalDuration: allUserActivities.reduce((s, a) => s + (a.duration || 0), 0),
      totalActivities: allUserActivities.length,
      weeklyDuration: weeklyActs.reduce((s, a) => s + (a.duration || 0), 0),
      weeklyCount: weeklyActs.length,
      monthlyDuration: monthlyActs.reduce((s, a) => s + (a.duration || 0), 0),
      monthlyCount: monthlyActs.length,
      totalEstimatedCalories: allUserActivities.reduce(
        (s, a) => s + (a.estimatedCalories || 0),
        0
      ),
      caloriesNote: 'Calorie figures are MET-based estimates.',
    };

    res.json({
      activities: filteredActivities,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/activities/:id
const getActivityById = async (req, res, next) => {
  try {
    const activity = await Activity.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }
    res.json({ activity });
  } catch (error) {
    next(error);
  }
};

// PUT /api/activities/:id
const updateActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }

    const { activityType, duration, date, distance, notes } = req.body;

    if (activityType !== undefined) {
      if (!ACTIVITY_CATEGORIES.includes(activityType)) {
        return res.status(400).json({ message: 'Invalid activity category.' });
      }
      activity.activityType = activityType;
    }
    if (duration !== undefined) {
      const parsed = Number(duration);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 600) {
        return res.status(400).json({ message: 'Duration must be between 1 and 600 minutes.' });
      }
      activity.duration = parsed;
    }
    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: 'Invalid date.' });
      }
      activity.date = parsedDate;
    }
    if (distance !== undefined) {
      if (distance === '' || distance === null) {
        activity.distance = null;
      } else {
        const parsedDist = Number(distance);
        if (!Number.isFinite(parsedDist) || parsedDist < 0) {
          return res.status(400).json({ message: 'Distance must be a non-negative number.' });
        }
        activity.distance = parsedDist;
      }
    }
    if (notes !== undefined) {
      activity.notes = String(notes).trim();
    }

    activity.estimatedCalories = estimateCalories(
      activity.activityType,
      activity.duration,
      req.user.weight
    );

    await activity.save();
    const { newlyAwardedBadges } = await syncUserStatsAndBadges(req.user._id);

    res.json({
      message: 'Activity updated successfully.',
      activity,
      newlyAwardedBadges,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/activities/:id
const deleteActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found.' });
    }

    await syncUserStatsAndBadges(req.user._id);

    res.json({ message: 'Activity deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createActivity,
  getActivities,
  getActivityById,
  updateActivity,
  deleteActivity,
};
