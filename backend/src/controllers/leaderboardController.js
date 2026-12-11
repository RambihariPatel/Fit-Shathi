const User = require('../models/User');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const Team = require('../models/Team');
const {
  calculateStreaks,
  calculateChallengeProgress,
  calculateFairPoints,
} = require('../services/fitnessService');

// GET /api/leaderboard
const getLeaderboard = async (req, res, next) => {
  try {
    const { sortBy = 'points' } = req.query;

    const [users, allActivities, allChallenges, allTeams] = await Promise.all([
      User.find().select('name branch fitnessLevel fitnessGoal currentStreak longestStreak badges examMode'),
      Activity.find(),
      Challenge.find(),
      Team.find(),
    ]);

    const activitiesByUser = new Map();
    for (const act of allActivities) {
      const uid = act.user.toString();
      if (!activitiesByUser.has(uid)) activitiesByUser.set(uid, []);
      activitiesByUser.get(uid).push(act);
    }

    // Count completed challenges per user dynamically from real activities
    const completedChallengesByUser = new Map();
    for (const ch of allChallenges) {
      for (const participant of ch.participants) {
        const uid = participant.user.toString();
        const userActs = activitiesByUser.get(uid) || [];
        const progress = calculateChallengeProgress(ch, userActs);
        if (progress.isCompleted) {
          completedChallengesByUser.set(uid, (completedChallengesByUser.get(uid) || 0) + 1);
        }
      }
    }

    const pointsMap = new Map();

    const studentRows = users.map((u) => {
      const uid = u._id.toString();
      const userActs = activitiesByUser.get(uid) || [];
      const streakData = calculateStreaks(userActs, Boolean(u.examMode));
      const completedChallenges = completedChallengesByUser.get(uid) || 0;
      const badgesCount = Array.isArray(u.badges) ? u.badges.length : 0;

      const score = calculateFairPoints({
        activities: userActs,
        currentStreak: streakData.currentStreak,
        completedChallengesCount: completedChallenges,
        badgesCount,
      });

      pointsMap.set(uid, score);

      return {
        user: {
          _id: u._id,
          name: u.name,
          branch: u.branch || '',
          fitnessLevel: u.fitnessLevel,
          currentStreak: streakData.currentStreak,
          badgesCount,
        },
        totalPoints: score.totalPoints,
        consistencyPoints: score.consistencyPoints,
        challengePoints: score.challengePoints,
        weeklyMinutes: score.weeklyMinutes,
        totalMinutes: score.totalMinutes,
        completedActivities: score.completedActivities,
        activeDaysCount: score.activeDaysCount,
        completedChallenges,
        isCurrentUser: req.user && uid === req.user._id.toString(),
      };
    });

    const sortComparators = {
      points: (a, b) =>
        b.totalPoints - a.totalPoints ||
        b.activeDaysCount - a.activeDaysCount ||
        b.weeklyMinutes - a.weeklyMinutes,
      weeklyMinutes: (a, b) =>
        b.weeklyMinutes - a.weeklyMinutes || b.totalPoints - a.totalPoints,
      activities: (a, b) =>
        b.completedActivities - a.completedActivities || b.totalPoints - a.totalPoints,
      challengePoints: (a, b) =>
        b.challengePoints - a.challengePoints || b.totalPoints - a.totalPoints,
    };

    const comparator = sortComparators[sortBy] || sortComparators.points;
    studentRows.sort(comparator);

    const rankedStudents = studentRows.map((row, idx) => ({
      rank: idx + 1,
      ...row,
    }));

    const currentUserRanking = req.user
      ? rankedStudents.find((r) => r.isCurrentUser) || null
      : null;

    // Team rankings (fair combination of total consistency points & active participation)
    const teamRows = allTeams.map((team) => {
      const memberIds = team.members.map((m) => m.user.toString());
      let teamTotalPoints = 0;
      let teamWeeklyMinutes = 0;
      let teamCompletedActivities = 0;
      let activeMembersCount = 0;

      for (const mid of memberIds) {
        const s = pointsMap.get(mid);
        if (s) {
          teamTotalPoints += s.totalPoints;
          teamWeeklyMinutes += s.weeklyMinutes;
          teamCompletedActivities += s.completedActivities;
          if (s.weeklyMinutes > 0) activeMembersCount += 1;
        }
      }

      const memberCount = Math.max(1, memberIds.length);
      const participationRate = Math.round((activeMembersCount / memberCount) * 100);
      const avgPointsPerMember = Math.round(teamTotalPoints / memberCount);

      return {
        _id: team._id,
        name: team.name,
        category: team.category,
        membersCount: memberIds.length,
        activeMembersCount,
        participationRate,
        totalPoints: teamTotalPoints,
        avgPointsPerMember,
        weeklyMinutes: teamWeeklyMinutes,
        completedActivities: teamCompletedActivities,
        isMyTeam: req.user ? memberIds.includes(req.user._id.toString()) : false,
      };
    });

    teamRows.sort(
      (a, b) =>
        b.totalPoints - a.totalPoints ||
        b.participationRate - a.participationRate ||
        b.weeklyMinutes - a.weeklyMinutes
    );

    const rankedTeams = teamRows.map((row, idx) => ({
      rank: idx + 1,
      ...row,
    }));

    res.json({
      sortBy,
      students: rankedStudents,
      teams: rankedTeams,
      currentUserRanking,
      pointsExplanation: {
        activeDayBonus: '+25 pts per distinct active day (rewards consistency)',
        sessionBonus: '+10 pts per logged activity (capped at 2/day)',
        durationBonus: '+1 pt per 2 minutes (capped at 30 pts/day so beginners stay competitive)',
        streakBonus: '+5 pts per streak day (up to 150 pts)',
        challengeBonus: '+100 pts per completed campus challenge',
        badgeBonus: '+20 pts per achievement badge unlocked',
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaderboard };
