const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const {
  toDateKey,
  calculateStreaks,
  calculateGoalProgress,
} = require('../services/fitnessService');

// GET /api/analytics
const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [activities, goals] = await Promise.all([
      Activity.find({ user: userId }).sort({ date: -1, createdAt: -1 }),
      Goal.find({ user: userId }),
    ]);

    const now = new Date();

    // Index activities by dateKey
    const byDateKey = new Map();
    for (const act of activities) {
      const key = toDateKey(act.date);
      if (!byDateKey.has(key)) {
        byDateKey.set(key, { minutes: 0, sessions: 0, calories: 0 });
      }
      const entry = byDateKey.get(key);
      entry.minutes += act.duration || 0;
      entry.sessions += 1;
      entry.calories += act.estimatedCalories || 0;
    }

    // 1. Daily activity chart (last 14 days)
    const dailyChart = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toDateKey(d);
      const data = byDateKey.get(key) || { minutes: 0, sessions: 0, calories: 0 };
      const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      dailyChart.push({
        date: key,
        label,
        minutes: data.minutes,
        sessions: data.sessions,
        estimatedCalories: data.calories,
      });
    }

    // 2. Weekly activity chart (last 8 weeks)
    const weeklyChart = [];
    for (let w = 7; w >= 0; w--) {
      const endOfW = new Date(now);
      endOfW.setDate(now.getDate() - w * 7);
      endOfW.setHours(23, 59, 59, 999);

      const startOfW = new Date(endOfW);
      startOfW.setDate(endOfW.getDate() - 6);
      startOfW.setHours(0, 0, 0, 0);

      const weekActs = activities.filter((a) => {
        const d = new Date(a.date);
        return d >= startOfW && d <= endOfW;
      });

      const weekLabel = startOfW.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      });

      weeklyChart.push({
        week: `Wk ${weekLabel}`,
        minutes: weekActs.reduce((s, a) => s + (a.duration || 0), 0),
        sessions: weekActs.length,
        estimatedCalories: weekActs.reduce((s, a) => s + (a.estimatedCalories || 0), 0),
      });
    }

    // 3. Monthly activity chart (last 6 months)
    const monthlyChart = [];
    for (let m = 5; m >= 0; m--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const year = monthDate.getFullYear();
      const monthIdx = monthDate.getMonth();
      const monthLabel = monthDate.toLocaleDateString('en-IN', {
        month: 'short',
        year: '2-digit',
      });

      const monthActs = activities.filter((a) => {
        const d = new Date(a.date);
        return d.getFullYear() === year && d.getMonth() === monthIdx;
      });

      monthlyChart.push({
        month: monthLabel,
        minutes: monthActs.reduce((s, a) => s + (a.duration || 0), 0),
        sessions: monthActs.length,
        estimatedCalories: monthActs.reduce((s, a) => s + (a.estimatedCalories || 0), 0),
      });
    }

    // 4. Activity distribution by category
    const distMap = new Map();
    for (const act of activities) {
      const cat = act.activityType;
      if (!distMap.has(cat)) {
        distMap.set(cat, { name: cat, minutes: 0, sessions: 0 });
      }
      const entry = distMap.get(cat);
      entry.minutes += act.duration || 0;
      entry.sessions += 1;
    }
    const totalMinutesAll = activities.reduce((s, a) => s + (a.duration || 0), 0);
    const activityDistribution = Array.from(distMap.values())
      .map((item) => ({
        ...item,
        percentage:
          totalMinutesAll > 0 ? Math.round((item.minutes / totalMinutesAll) * 100) : 0,
      }))
      .sort((a, b) => b.minutes - a.minutes);

    // 5. Goal completion percentage
    const enrichedGoals = goals.map((g) => ({
      _id: g._id,
      title: g.title,
      preferredActivity: g.preferredActivity,
      weeklyDurationTarget: g.weeklyDurationTarget,
      ...calculateGoalProgress(g, activities),
    }));
    const completedGoalsCount = enrichedGoals.filter((g) => g.isCompleted).length;
    const avgGoalProgress =
      enrichedGoals.length > 0
        ? Math.round(
            enrichedGoals.reduce((s, g) => s + g.progressPercent, 0) / enrichedGoals.length
          )
        : 0;

    // 6. Streak history (30-day calendar consistency grid)
    const streakStats = calculateStreaks(activities, Boolean(req.user.examMode));
    const streakCalendar = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toDateKey(d);
      const entry = byDateKey.get(key) || { minutes: 0, sessions: 0 };
      streakCalendar.push({
        date: key,
        dayNum: d.getDate(),
        weekday: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        active: entry.minutes > 0,
        minutes: entry.minutes,
        sessions: entry.sessions,
      });
    }

    res.json({
      overview: {
        totalMinutes: totalMinutesAll,
        totalSessions: activities.length,
        avgDuration:
          activities.length > 0 ? Math.round(totalMinutesAll / activities.length) : 0,
        distinctActiveDays: streakStats.distinctActiveDays,
        currentStreak: streakStats.currentStreak,
        longestStreak: streakStats.longestStreak,
        totalEstimatedCalories: activities.reduce(
          (s, a) => s + (a.estimatedCalories || 0),
          0
        ),
        caloriesIsEstimate: true,
      },
      dailyChart,
      weeklyChart,
      monthlyChart,
      activityDistribution,
      goalCompletion: {
        totalGoals: enrichedGoals.length,
        completedGoals: completedGoalsCount,
        pendingGoals: enrichedGoals.length - completedGoalsCount,
        completionPercentage:
          enrichedGoals.length > 0
            ? Math.round((completedGoalsCount / enrichedGoals.length) * 100)
            : 0,
        averageProgressPercentage: avgGoalProgress,
        goals: enrichedGoals,
      },
      streakHistory: {
        currentStreak: streakStats.currentStreak,
        longestStreak: streakStats.longestStreak,
        examMode: Boolean(req.user.examMode),
        last30Days: streakCalendar,
        activeDaysLast30: streakCalendar.filter((d) => d.active).length,
      },
      workoutHistory: activities.slice(0, 25),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAnalytics };
