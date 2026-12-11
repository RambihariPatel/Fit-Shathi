const Challenge = require('../models/Challenge');
const Activity = require('../models/Activity');
const Team = require('../models/Team');
const {
  calculateChallengeProgress,
  syncUserStatsAndBadges,
} = require('../services/fitnessService');

const getChallengeStatus = (startDate, endDate) => {
  const now = new Date();
  if (now < new Date(startDate)) return 'upcoming';
  if (now > new Date(endDate)) return 'completed';
  return 'active';
};

// GET /api/challenges
const getChallenges = async (req, res, next) => {
  try {
    const { status, activityType, joinedOnly } = req.query;
    const challenges = await Challenge.find()
      .populate('createdBy', 'name branch')
      .sort({ isOfficial: -1, startDate: 1 });

    let userActivities = [];
    if (req.user) {
      userActivities = await Activity.find({ user: req.user._id });
    }

    let formatted = challenges.map((ch) => {
      const chStatus = getChallengeStatus(ch.startDate, ch.endDate);
      const isJoined = req.user
        ? ch.participants.some((p) => p.user.toString() === req.user._id.toString())
        : false;
      const myProgress = req.user
        ? calculateChallengeProgress(ch, userActivities)
        : null;

      return {
        _id: ch._id,
        title: ch.title,
        description: ch.description,
        startDate: ch.startDate,
        endDate: ch.endDate,
        activityType: ch.activityType,
        targetMinutes: ch.targetMinutes,
        targetSessions: ch.targetSessions || 0,
        scope: ch.scope,
        isOfficial: ch.isOfficial,
        createdBy: ch.createdBy
          ? { _id: ch.createdBy._id, name: ch.createdBy.name, branch: ch.createdBy.branch || '' }
          : { name: 'FitSaathi Campus' },
        status: chStatus,
        participantsCount: ch.participants.length,
        teamsCount: (ch.participatingTeams || []).length,
        isJoined,
        myProgress,
      };
    });

    if (status && status !== 'all') {
      formatted = formatted.filter((c) => c.status === status);
    }
    if (activityType && activityType !== 'All') {
      formatted = formatted.filter((c) => c.activityType === activityType);
    }
    if (joinedOnly === 'true') {
      formatted = formatted.filter((c) => c.isJoined);
    }

    res.json({ challenges: formatted });
  } catch (error) {
    next(error);
  }
};

// GET /api/challenges/:id
const getChallengeById = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id)
      .populate('createdBy', 'name branch')
      .populate('participants.user', 'name branch fitnessLevel currentStreak')
      .populate('participatingTeams', 'name category members');

    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found.' });
    }

    const participantIds = challenge.participants
      .filter((p) => p.user)
      .map((p) => p.user._id);

    const start = new Date(challenge.startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(challenge.endDate);
    end.setHours(23, 59, 59, 999);

    const actQuery = {
      user: { $in: participantIds },
      date: { $gte: start, $lte: end },
    };
    if (challenge.activityType !== 'All Activities') {
      actQuery.activityType = challenge.activityType;
    }

    const relevantActivities = await Activity.find(actQuery);

    const activitiesByUser = new Map();
    for (const act of relevantActivities) {
      const uid = act.user.toString();
      if (!activitiesByUser.has(uid)) activitiesByUser.set(uid, []);
      activitiesByUser.get(uid).push(act);
    }

    const leaderboard = challenge.participants
      .filter((p) => p.user)
      .map((p) => {
        const uid = p.user._id.toString();
        const userActs = activitiesByUser.get(uid) || [];
        const progress = calculateChallengeProgress(challenge, userActs);
        return {
          user: {
            _id: p.user._id,
            name: p.user.name,
            branch: p.user.branch || '',
            fitnessLevel: p.user.fitnessLevel,
            currentStreak: p.user.currentStreak || 0,
          },
          joinedAt: p.joinedAt,
          completedAt: p.completedAt,
          ...progress,
        };
      })
      .sort((a, b) => {
        if (b.progressPercent !== a.progressPercent) {
          return b.progressPercent - a.progressPercent;
        }
        return b.minutesCompleted - a.minutesCompleted;
      })
      .map((entry, idx) => ({ rank: idx + 1, ...entry }));

    const isJoined = req.user
      ? challenge.participants.some(
          (p) => p.user && p.user._id.toString() === req.user._id.toString()
        )
      : false;

    const myEntry = req.user
      ? leaderboard.find((l) => l.user._id.toString() === req.user._id.toString()) || null
      : null;

    res.json({
      challenge: {
        _id: challenge._id,
        title: challenge.title,
        description: challenge.description,
        startDate: challenge.startDate,
        endDate: challenge.endDate,
        activityType: challenge.activityType,
        targetMinutes: challenge.targetMinutes,
        targetSessions: challenge.targetSessions || 0,
        scope: challenge.scope,
        isOfficial: challenge.isOfficial,
        status: getChallengeStatus(challenge.startDate, challenge.endDate),
        createdBy: challenge.createdBy
          ? { _id: challenge.createdBy._id, name: challenge.createdBy.name }
          : { name: 'FitSaathi Campus' },
        participantsCount: leaderboard.length,
        participatingTeams: challenge.participatingTeams || [],
        isJoined,
        myProgress: myEntry
          ? {
              minutesCompleted: myEntry.minutesCompleted,
              sessionsCompleted: myEntry.sessionsCompleted,
              progressPercent: myEntry.progressPercent,
              isCompleted: myEntry.isCompleted,
              rank: myEntry.rank,
            }
          : null,
        leaderboard,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/challenges
const createChallenge = async (req, res, next) => {
  try {
    const {
      title,
      description,
      startDate,
      endDate,
      activityType,
      targetMinutes,
      targetSessions,
      scope,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Challenge title is required.' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Challenge description is required.' });
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return res.status(400).json({ message: 'Please provide valid start and end dates.' });
    }

    const parsedTarget = Number(targetMinutes);
    if (!Number.isFinite(parsedTarget) || parsedTarget < 10) {
      return res.status(400).json({ message: 'Target minutes must be at least 10.' });
    }

    const challenge = await Challenge.create({
      title: title.trim(),
      description: description.trim(),
      startDate: start,
      endDate: end,
      activityType: activityType || 'All Activities',
      targetMinutes: parsedTarget,
      targetSessions: Number(targetSessions || 0),
      scope: scope || 'Campus',
      createdBy: req.user._id,
      isOfficial: false,
      participants: [{ user: req.user._id, joinedAt: new Date() }],
    });

    await syncUserStatsAndBadges(req.user._id);

    res.status(201).json({
      message: 'Challenge created and joined successfully!',
      challenge,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/challenges/:id/join
const joinChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found.' });
    }

    const alreadyJoined = challenge.participants.some(
      (p) => p.user.toString() === req.user._id.toString()
    );
    if (alreadyJoined) {
      return res.status(400).json({ message: 'You have already joined this challenge.' });
    }

    challenge.participants.push({ user: req.user._id, joinedAt: new Date() });
    await challenge.save();

    const { newlyAwardedBadges } = await syncUserStatsAndBadges(req.user._id);

    res.json({
      message: `You joined "${challenge.title}"!`,
      newlyAwardedBadges,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/challenges/:id/leave
const leaveChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found.' });
    }

    const beforeCount = challenge.participants.length;
    challenge.participants = challenge.participants.filter(
      (p) => p.user.toString() !== req.user._id.toString()
    );

    if (challenge.participants.length === beforeCount) {
      return res.status(400).json({ message: 'You are not a participant in this challenge.' });
    }

    await challenge.save();
    res.json({ message: `You left "${challenge.title}".` });
  } catch (error) {
    next(error);
  }
};

// POST /api/challenges/:id/enroll-team
const enrollTeamInChallenge = async (req, res, next) => {
  try {
    const { teamId } = req.body;
    const [challenge, team] = await Promise.all([
      Challenge.findById(req.params.id),
      Team.findById(teamId),
    ]);

    if (!challenge) return res.status(404).json({ message: 'Challenge not found.' });
    if (!team) return res.status(404).json({ message: 'Team not found.' });

    if (team.creator.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: 'Only the team captain can enroll the team in a challenge.' });
    }

    const alreadyEnrolled = challenge.participatingTeams.some(
      (t) => t.toString() === team._id.toString()
    );
    if (!alreadyEnrolled) {
      challenge.participatingTeams.push(team._id);
    }

    // Also ensure enrolling members join individually if not already joined
    for (const member of team.members) {
      const uid = member.user.toString();
      if (!challenge.participants.some((p) => p.user.toString() === uid)) {
        challenge.participants.push({ user: member.user, joinedAt: new Date() });
      }
    }

    await challenge.save();
    res.json({ message: `Team "${team.name}" enrolled in "${challenge.title}"!` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getChallenges,
  getChallengeById,
  createChallenge,
  joinChallenge,
  leaveChallenge,
  enrollTeamInChallenge,
};
