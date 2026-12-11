const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const Team = require('../models/Team');
const User = require('../models/User');
const { ACTIVITY_MET_VALUES, BADGE_DEFINITIONS } = require('../config/constants');

const DEFAULT_WEIGHT_KG = 65;

/**
 * Estimates calories burned using standard MET formula.
 * Always treated as an estimate, never medical truth.
 */
const estimateCalories = (activityType, durationMinutes, weightKg = null) => {
  const met = ACTIVITY_MET_VALUES[activityType] || 4.5;
  const effectiveWeight =
    typeof weightKg === 'number' && weightKg >= 30 && weightKg <= 200
      ? weightKg
      : DEFAULT_WEIGHT_KG;
  return Math.max(1, Math.round(met * effectiveWeight * (Number(durationMinutes) / 60)));
};

/**
 * Normalizes a Date into YYYY-MM-DD in local time.
 */
const toDateKey = (dateInput) => {
  const d = new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseDateKeyToUtcMs = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

const diffDaysBetweenKeys = (keyA, keyB) => {
  return Math.round((parseDateKeyToUtcMs(keyA) - parseDateKeyToUtcMs(keyB)) / 86400000);
};

/**
 * Returns Monday 00:00:00 to Sunday 23:59:59.999 of the current week.
 */
const getCurrentWeekBounds = (referenceDate = new Date()) => {
  const d = new Date(referenceDate);
  const day = d.getDay(); // 0=Sun, 1=Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const weekStart = new Date(d);
  weekStart.setDate(d.getDate() + diffToMonday);
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  return { weekStart, weekEnd };
};

/**
 * Computes current streak, longest streak, and distinct active dates from real activity records.
 * When examMode is enabled, allows a 1-day rest gap without breaking the streak.
 */
const calculateStreaks = (activities, examMode = false) => {
  if (!activities || activities.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      distinctActiveDays: 0,
      activeDateKeys: [],
    };
  }

  const maxGap = examMode ? 2 : 1;
  const keySet = new Set(activities.map((a) => toDateKey(a.date)));
  const sortedKeys = Array.from(keySet).sort(); // ascending YYYY-MM-DD

  // Longest streak
  let longest = 1;
  let running = 1;
  for (let i = 1; i < sortedKeys.length; i++) {
    const gap = diffDaysBetweenKeys(sortedKeys[i], sortedKeys[i - 1]);
    if (gap <= maxGap) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }

  // Current streak (anchored to today or yesterday, or 2 days ago if examMode)
  const todayKey = toDateKey(new Date());
  const latestKey = sortedKeys[sortedKeys.length - 1];
  const gapFromToday = diffDaysBetweenKeys(todayKey, latestKey);

  let current = 0;
  if (gapFromToday <= maxGap) {
    current = 1;
    for (let i = sortedKeys.length - 1; i > 0; i--) {
      const gap = diffDaysBetweenKeys(sortedKeys[i], sortedKeys[i - 1]);
      if (gap <= maxGap) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak: current,
    longestStreak: longest,
    distinctActiveDays: sortedKeys.length,
    activeDateKeys: sortedKeys,
  };
};

/**
 * Computes live progress for a Goal from actual Activity documents.
 */
const calculateGoalProgress = (goal, userActivities) => {
  const start = new Date(goal.weekStart);
  const end = new Date(goal.weekEnd);
  const matching = userActivities.filter((act) => {
    const actDate = new Date(act.date);
    const inRange = actDate >= start && actDate <= end;
    const matchesType =
      goal.preferredActivity === 'All Activities' ||
      act.activityType === goal.preferredActivity;
    return inRange && matchesType;
  });

  const completedMinutes = matching.reduce((sum, a) => sum + (a.duration || 0), 0);
  const completedSessions = matching.length;
  const durationTarget = Math.max(1, goal.weeklyDurationTarget || 1);
  const sessionsTarget = Math.max(1, goal.weeklySessionsTarget || 1);

  const durationPercent = Math.min(100, Math.round((completedMinutes / durationTarget) * 100));
  const sessionsPercent = Math.min(100, Math.round((completedSessions / sessionsTarget) * 100));
  const isCompleted = completedMinutes >= durationTarget;

  return {
    completedMinutes,
    completedSessions,
    durationPercent,
    sessionsPercent,
    progressPercent: durationPercent,
    isCompleted,
    status: isCompleted ? 'completed' : 'pending',
  };
};

/**
 * Computes progress for a user in a given challenge from actual Activity documents.
 */
const calculateChallengeProgress = (challenge, userActivities) => {
  const start = new Date(challenge.startDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(challenge.endDate);
  end.setHours(23, 59, 59, 999);

  const matching = userActivities.filter((act) => {
    const d = new Date(act.date);
    const inRange = d >= start && d <= end;
    const matchesType =
      challenge.activityType === 'All Activities' ||
      act.activityType === challenge.activityType;
    return inRange && matchesType;
  });

  const minutesCompleted = matching.reduce((sum, a) => sum + (a.duration || 0), 0);
  const sessionsCompleted = matching.length;
  const targetMinutes = Math.max(1, challenge.targetMinutes || 1);
  const targetSessions = challenge.targetSessions || 0;

  const progressPercent = Math.min(100, Math.round((minutesCompleted / targetMinutes) * 100));
  const meetsMinutes = minutesCompleted >= targetMinutes;
  const meetsSessions = targetSessions === 0 || sessionsCompleted >= targetSessions;
  const isCompleted = meetsMinutes && meetsSessions;

  return {
    minutesCompleted,
    sessionsCompleted,
    progressPercent,
    isCompleted,
  };
};

/**
 * Fair consistency-first points calculation.
 * Rewards showing up consistently across days rather than extreme single workouts.
 */
const calculateFairPoints = ({
  activities = [],
  currentStreak = 0,
  completedChallengesCount = 0,
  badgesCount = 0,
}) => {
  const { weekStart, weekEnd } = getCurrentWeekBounds();
  const byDay = new Map();
  let weeklyMinutes = 0;

  for (const act of activities) {
    const key = toDateKey(act.date);
    if (!byDay.has(key)) {
      byDay.set(key, { minutes: 0, count: 0 });
    }
    const dayEntry = byDay.get(key);
    dayEntry.minutes += act.duration || 0;
    dayEntry.count += 1;

    const actDate = new Date(act.date);
    if (actDate >= weekStart && actDate <= weekEnd) {
      weeklyMinutes += act.duration || 0;
    }
  }

  let activeDaysPoints = byDay.size * 25;
  let sessionPoints = 0;
  let durationPoints = 0;

  for (const [, entry] of byDay.entries()) {
    // Cap daily sessions & duration points so beginners & moderate routines stay competitive
    sessionPoints += Math.min(2, entry.count) * 10;
    durationPoints += Math.min(30, Math.floor(entry.minutes / 2));
  }

  const streakPoints = Math.min(150, currentStreak * 5);
  const challengePoints = completedChallengesCount * 100;
  const badgePoints = badgesCount * 20;

  const totalPoints =
    activeDaysPoints +
    sessionPoints +
    durationPoints +
    streakPoints +
    challengePoints +
    badgePoints;

  return {
    totalPoints,
    consistencyPoints: activeDaysPoints + sessionPoints + durationPoints + streakPoints,
    challengePoints,
    badgePoints,
    weeklyMinutes,
    totalMinutes: activities.reduce((s, a) => s + (a.duration || 0), 0),
    completedActivities: activities.length,
    activeDaysCount: byDay.size,
  };
};

/**
 * Synchronizes user streaks, challenge completions, and automatically awards
 * any newly unlocked badges while strictly preventing duplicates.
 */
const syncUserStatsAndBadges = async (userId) => {
  const user = await User.findById(userId);
  if (!user) return { user: null, newlyAwardedBadges: [] };

  const [activities, joinedChallenges, teams] = await Promise.all([
    Activity.find({ user: userId }).sort({ date: -1 }),
    Challenge.find({ 'participants.user': userId }),
    Team.find({ 'members.user': userId }),
  ]);

  const { currentStreak, longestStreak, distinctActiveDays } = calculateStreaks(
    activities,
    Boolean(user.examMode)
  );

  // Evaluate joined challenges and record completion timestamps when met
  let completedChallengesCount = 0;
  for (const challenge of joinedChallenges) {
    const progress = calculateChallengeProgress(challenge, activities);
    const participant = challenge.participants.find(
      (p) => p.user.toString() === userId.toString()
    );
    if (progress.isCompleted) {
      completedChallengesCount += 1;
      if (participant && !participant.completedAt) {
        participant.completedAt = new Date();
        await challenge.save();
      }
    } else if (participant && participant.completedAt) {
      // If user deleted/edited activities and no longer meets target
      participant.completedAt = null;
      await challenge.save();
    }
  }

  // Activity-specific badge metrics
  const walkingActivities = activities.filter((a) => a.activityType === 'Walking');
  const walkingMinutes = walkingActivities.reduce((sum, a) => sum + (a.duration || 0), 0);
  const walkingCount = walkingActivities.length;

  const metrics = {
    totalActivities: activities.length,
    currentStreak,
    longestStreak,
    distinctActiveDays,
    walkingMinutes,
    walkingCount,
    completedChallengesCount,
    teamsCount: teams.length,
  };

  const conditions = {
    first_workout: metrics.totalActivities >= 1,
    streak_7: Math.max(metrics.currentStreak, metrics.longestStreak) >= 7,
    consistency_30:
      metrics.distinctActiveDays >= 30 || metrics.longestStreak >= 30,
    walking_champion: metrics.walkingMinutes >= 150 || metrics.walkingCount >= 10,
    challenge_winner: metrics.completedChallengesCount >= 1,
    team_player: metrics.teamsCount >= 1,
  };

  const existingKeys = new Set((user.badges || []).map((b) => b.badgeKey));
  const newlyAwardedBadges = [];

  for (const def of BADGE_DEFINITIONS) {
    if (conditions[def.key] && !existingKeys.has(def.key)) {
      const badgeDoc = {
        badgeKey: def.key,
        name: def.name,
        description: def.description,
        icon: def.icon,
        earnedAt: new Date(),
      };
      user.badges.push(badgeDoc);
      existingKeys.add(def.key);
      newlyAwardedBadges.push(badgeDoc);
    }
  }

  user.currentStreak = currentStreak;
  user.longestStreak = Math.max(user.longestStreak || 0, longestStreak);
  await user.save();

  return {
    user,
    newlyAwardedBadges,
    metrics,
  };
};

/**
 * Returns full badge progress list (both earned and locked with live progress).
 */
const getUserBadgeProgress = async (userId) => {
  const { user, metrics } = await syncUserStatsAndBadges(userId);
  if (!user) return [];

  const earnedMap = new Map((user.badges || []).map((b) => [b.badgeKey, b]));

  const currentValues = {
    first_workout: metrics.totalActivities,
    streak_7: Math.max(metrics.currentStreak, metrics.longestStreak),
    consistency_30: Math.max(metrics.distinctActiveDays, metrics.longestStreak),
    walking_champion: metrics.walkingMinutes,
    challenge_winner: metrics.completedChallengesCount,
    team_player: metrics.teamsCount,
  };

  return BADGE_DEFINITIONS.map((def) => {
    const earned = earnedMap.get(def.key);
    const currentValue = currentValues[def.key] || 0;
    const progressPercent = earned
      ? 100
      : Math.min(100, Math.round((currentValue / def.targetValue) * 100));

    return {
      ...def,
      earned: Boolean(earned),
      earnedAt: earned ? earned.earnedAt : null,
      currentValue,
      progressPercent,
    };
  });
};

module.exports = {
  estimateCalories,
  toDateKey,
  getCurrentWeekBounds,
  calculateStreaks,
  calculateGoalProgress,
  calculateChallengeProgress,
  calculateFairPoints,
  syncUserStatsAndBadges,
  getUserBadgeProgress,
};
