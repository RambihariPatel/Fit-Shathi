const Activity = require('../models/Activity');
const Goal = require('../models/Goal');
const Challenge = require('../models/Challenge');
const {
  toDateKey,
  getCurrentWeekBounds,
  calculateGoalProgress,
  calculateChallengeProgress,
  syncUserStatsAndBadges,
} = require('../services/fitnessService');

// GET /api/dashboard
const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { user } = await syncUserStatsAndBadges(userId);

    const [activities, goals, challenges] = await Promise.all([
      Activity.find({ user: userId }).sort({ date: -1, createdAt: -1 }),
      Goal.find({ user: userId }).sort({ createdAt: -1 }),
      Challenge.find({ endDate: { $gte: new Date() } }).sort({ startDate: 1 }),
    ]);

    const now = new Date();
    const { weekStart, weekEnd } = getCurrentWeekBounds(now);

    const totalMinutes = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
    const totalEstimatedCalories = activities.reduce(
      (sum, a) => sum + (a.estimatedCalories || 0),
      0
    );

    const weeklyActivities = activities.filter((a) => {
      const d = new Date(a.date);
      return d >= weekStart && d <= weekEnd;
    });
    const weeklyMinutes = weeklyActivities.reduce((sum, a) => sum + (a.duration || 0), 0);

    // Weekly goal progress (either primary active goal or onboarding target fallback)
    const enrichedGoals = goals.map((g) => ({
      ...g.toObject(),
      ...calculateGoalProgress(g, activities),
    }));

    const primaryGoal = enrichedGoals[0] || null;
    const onboardingTargetMinutes = Math.max(
      30,
      (user.dailyAvailableTime || 20) * (user.activityFrequency || 4)
    );
    const baseTarget = primaryGoal?.weeklyDurationTarget || onboardingTargetMinutes;
    const examAdjustedTarget = user.examMode
      ? Math.max(15, Math.round(baseTarget * 0.6))
      : baseTarget;
    const isReducedByExamMode = Boolean(user.examMode) && examAdjustedTarget < baseTarget;

    const weeklyGoalProgress = primaryGoal
      ? {
          goalId: primaryGoal._id,
          title: primaryGoal.title,
          completedMinutes: primaryGoal.completedMinutes,
          targetMinutes: examAdjustedTarget,
          completedSessions: primaryGoal.completedSessions,
          targetSessions: primaryGoal.weeklySessionsTarget,
          progressPercent: Math.min(
            100,
            Math.round((primaryGoal.completedMinutes / Math.max(1, examAdjustedTarget)) * 100)
          ),
          isCompleted: primaryGoal.completedMinutes >= examAdjustedTarget,
          examModeAdjusted: isReducedByExamMode,
        }
      : {
          goalId: null,
          title: 'Weekly Activity Target',
          completedMinutes: weeklyMinutes,
          targetMinutes: examAdjustedTarget,
          completedSessions: weeklyActivities.length,
          targetSessions: user.activityFrequency || 4,
          progressPercent: Math.min(
            100,
            Math.round((weeklyMinutes / Math.max(1, examAdjustedTarget)) * 100)
          ),
          isCompleted: weeklyMinutes >= examAdjustedTarget,
          examModeAdjusted: isReducedByExamMode,
        };

    // Last 7 days bar chart data
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const minutesByDate = new Map();
    const sessionsByDate = new Map();
    for (const act of activities) {
      const key = toDateKey(act.date);
      minutesByDate.set(key, (minutesByDate.get(key) || 0) + (act.duration || 0));
      sessionsByDate.set(key, (sessionsByDate.get(key) || 0) + 1);
    }

    const weeklyChart = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = toDateKey(d);
      weeklyChart.push({
        date: key,
        day: dayNames[d.getDay()],
        minutes: minutesByDate.get(key) || 0,
        sessions: sessionsByDate.get(key) || 0,
      });
    }

    // Active / Upcoming challenges (prioritize user's joined challenges)
    const formattedChallenges = challenges.slice(0, 6).map((ch) => {
      const isJoined = ch.participants.some((p) => p.user.toString() === userId.toString());
      const progress = calculateChallengeProgress(ch, activities);
      return {
        _id: ch._id,
        title: ch.title,
        activityType: ch.activityType,
        startDate: ch.startDate,
        endDate: ch.endDate,
        targetMinutes: ch.targetMinutes,
        scope: ch.scope,
        participantsCount: ch.participants.length,
        isJoined,
        progress,
      };
    });

    formattedChallenges.sort((a, b) => Number(b.isJoined) - Number(a.isJoined));

    res.json({
      user: user.toSafeProfile(),
      stats: {
        totalWorkoutMinutes: totalMinutes,
        weeklyWorkoutMinutes: weeklyMinutes,
        activitiesCompleted: activities.length,
        weeklyActivitiesCount: weeklyActivities.length,
        currentStreak: user.currentStreak || 0,
        longestStreak: user.longestStreak || 0,
        estimatedCaloriesBurned: totalEstimatedCalories,
        caloriesIsEstimate: true,
        caloriesDisclaimer: 'Estimated using MET values from your logged activities.',
        examMode: Boolean(user.examMode),
      },
      weeklyGoalProgress,
      weeklyChart,
      recentActivities: activities.slice(0, 5),
      upcomingChallenges: formattedChallenges.slice(0, 4),
      achievements: (user.badges || []).slice().sort((a, b) => new Date(b.earnedAt) - new Date(a.earnedAt)),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary };
