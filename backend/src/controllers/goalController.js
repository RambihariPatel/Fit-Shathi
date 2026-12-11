const Goal = require('../models/Goal');
const Activity = require('../models/Activity');
const {
  getCurrentWeekBounds,
  calculateGoalProgress,
} = require('../services/fitnessService');

// POST /api/goals
const createGoal = async (req, res, next) => {
  try {
    const {
      title,
      preferredActivity,
      weeklyDurationTarget,
      weeklySessionsTarget,
      weekStart,
      weekEnd,
      notes,
    } = req.body;

    const targetMins = Number(weeklyDurationTarget);
    if (!Number.isFinite(targetMins) || targetMins < 10 || targetMins > 2000) {
      return res
        .status(400)
        .json({ message: 'Weekly duration target must be between 10 and 2000 minutes.' });
    }

    const sessionsTarget = Number(weeklySessionsTarget || 3);
    if (!Number.isFinite(sessionsTarget) || sessionsTarget < 1 || sessionsTarget > 21) {
      return res
        .status(400)
        .json({ message: 'Weekly sessions target must be between 1 and 21.' });
    }

    const defaultBounds = getCurrentWeekBounds();
    const start = weekStart ? new Date(weekStart) : defaultBounds.weekStart;
    start.setHours(0, 0, 0, 0);
    const end = weekEnd ? new Date(weekEnd) : defaultBounds.weekEnd;
    end.setHours(23, 59, 59, 999);

    if (end < start) {
      return res.status(400).json({ message: 'End date must be on or after start date.' });
    }

    const resolvedActivity = preferredActivity || 'All Activities';
    const resolvedTitle =
      title && title.trim()
        ? title.trim()
        : `${resolvedActivity} — ${targetMins} min/week`;

    const goal = await Goal.create({
      user: req.user._id,
      title: resolvedTitle,
      preferredActivity: resolvedActivity,
      weeklyDurationTarget: targetMins,
      weeklySessionsTarget: sessionsTarget,
      weekStart: start,
      weekEnd: end,
      notes: notes ? String(notes).trim() : '',
    });

    const userActivities = await Activity.find({ user: req.user._id });
    const progress = calculateGoalProgress(goal, userActivities);

    res.status(201).json({
      message: 'Fitness goal created successfully!',
      goal: { ...goal.toObject(), ...progress },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/goals
const getGoals = async (req, res, next) => {
  try {
    const [goals, userActivities] = await Promise.all([
      Goal.find({ user: req.user._id }).sort({ createdAt: -1 }),
      Activity.find({ user: req.user._id }),
    ]);

    const enriched = goals.map((goal) => {
      const progress = calculateGoalProgress(goal, userActivities);
      return {
        ...goal.toObject(),
        ...progress,
      };
    });

    const completedGoals = enriched.filter((g) => g.isCompleted);
    const pendingGoals = enriched.filter((g) => !g.isCompleted);

    res.json({
      goals: enriched,
      summary: {
        total: enriched.length,
        completed: completedGoals.length,
        pending: pendingGoals.length,
        completionRate:
          enriched.length > 0
            ? Math.round((completedGoals.length / enriched.length) * 100)
            : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/goals/:id
const updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found.' });
    }

    const {
      title,
      preferredActivity,
      weeklyDurationTarget,
      weeklySessionsTarget,
      weekStart,
      weekEnd,
      notes,
      isActive,
    } = req.body;

    if (title !== undefined && title.trim()) goal.title = title.trim();
    if (preferredActivity !== undefined) goal.preferredActivity = preferredActivity;
    if (weeklyDurationTarget !== undefined) {
      const parsed = Number(weeklyDurationTarget);
      if (!Number.isFinite(parsed) || parsed < 10 || parsed > 2000) {
        return res
          .status(400)
          .json({ message: 'Weekly duration target must be between 10 and 2000 minutes.' });
      }
      goal.weeklyDurationTarget = parsed;
    }
    if (weeklySessionsTarget !== undefined) {
      const parsed = Number(weeklySessionsTarget);
      if (!Number.isFinite(parsed) || parsed < 1 || parsed > 21) {
        return res.status(400).json({ message: 'Weekly sessions target must be 1–21.' });
      }
      goal.weeklySessionsTarget = parsed;
    }
    if (weekStart !== undefined) {
      const s = new Date(weekStart);
      s.setHours(0, 0, 0, 0);
      goal.weekStart = s;
    }
    if (weekEnd !== undefined) {
      const e = new Date(weekEnd);
      e.setHours(23, 59, 59, 999);
      goal.weekEnd = e;
    }
    if (notes !== undefined) goal.notes = String(notes).trim();
    if (isActive !== undefined) goal.isActive = Boolean(isActive);

    await goal.save();

    const userActivities = await Activity.find({ user: req.user._id });
    const progress = calculateGoalProgress(goal, userActivities);

    res.json({
      message: 'Goal updated successfully.',
      goal: { ...goal.toObject(), ...progress },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/goals/:id
const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found.' });
    }
    res.json({ message: 'Goal deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal,
};
