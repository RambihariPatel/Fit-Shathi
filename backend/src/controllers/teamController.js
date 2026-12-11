const crypto = require('crypto');
const Team = require('../models/Team');
const Activity = require('../models/Activity');
const Challenge = require('../models/Challenge');
const {
  getCurrentWeekBounds,
  calculateChallengeProgress,
  syncUserStatsAndBadges,
} = require('../services/fitnessService');

const generateInviteCode = () => {
  return 'FS-' + crypto.randomBytes(3).toString('hex').toUpperCase();
};

// POST /api/teams
const createTeam = async (req, res, next) => {
  try {
    const { name, description, category } = req.body;

    if (!name || !name.trim() || name.trim().length < 2) {
      return res.status(400).json({ message: 'Team name must be at least 2 characters.' });
    }

    const inviteCode = generateInviteCode();
    const team = await Team.create({
      name: name.trim(),
      description: description ? String(description).trim() : '',
      category: category || 'General',
      inviteCode,
      creator: req.user._id,
      members: [
        {
          user: req.user._id,
          role: 'captain',
          joinedAt: new Date(),
        },
      ],
    });

    const { newlyAwardedBadges } = await syncUserStatsAndBadges(req.user._id);

    res.status(201).json({
      message: `Team "${team.name}" created! Share invite code ${team.inviteCode} with your classmates.`,
      team,
      newlyAwardedBadges,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/teams
const getTeams = async (req, res, next) => {
  try {
    const { category, search, mine } = req.query;
    const query = {};
    if (category && category !== 'All') query.category = category;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { description: regex }, { inviteCode: regex }];
    }
    if (mine === 'true') {
      query['members.user'] = req.user._id;
    }

    const teams = await Team.find(query)
      .populate('creator', 'name branch')
      .sort({ createdAt: -1 });

    const { weekStart, weekEnd } = getCurrentWeekBounds();
    const allMemberIds = Array.from(
      new Set(teams.flatMap((t) => t.members.map((m) => m.user.toString())))
    );

    const recentActivities = await Activity.find({
      user: { $in: allMemberIds },
      date: { $gte: weekStart, $lte: weekEnd },
    });

    const weeklyMinsByUser = new Map();
    const weeklyCountByUser = new Map();
    for (const act of recentActivities) {
      const uid = act.user.toString();
      weeklyMinsByUser.set(uid, (weeklyMinsByUser.get(uid) || 0) + (act.duration || 0));
      weeklyCountByUser.set(uid, (weeklyCountByUser.get(uid) || 0) + 1);
    }

    const formatted = teams.map((team) => {
      const memberIds = team.members.map((m) => m.user.toString());
      const weeklyMinutes = memberIds.reduce(
        (sum, id) => sum + (weeklyMinsByUser.get(id) || 0),
        0
      );
      const weeklySessions = memberIds.reduce(
        (sum, id) => sum + (weeklyCountByUser.get(id) || 0),
        0
      );
      const activeMembersThisWeek = memberIds.filter(
        (id) => (weeklyCountByUser.get(id) || 0) > 0
      ).length;

      const isMember = memberIds.includes(req.user._id.toString());
      const isCaptain = team.creator && team.creator._id.toString() === req.user._id.toString();

      return {
        _id: team._id,
        name: team.name,
        description: team.description,
        category: team.category,
        inviteCode: team.inviteCode,
        creator: team.creator
          ? { _id: team.creator._id, name: team.creator.name, branch: team.creator.branch || '' }
          : null,
        membersCount: team.members.length,
        weeklyMinutes,
        weeklySessions,
        activeMembersThisWeek,
        isMember,
        isCaptain,
        createdAt: team.createdAt,
      };
    });

    res.json({ teams: formatted });
  } catch (error) {
    next(error);
  }
};

// GET /api/teams/:id
const getTeamById = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('creator', 'name branch fitnessLevel')
      .populate('members.user', 'name branch fitnessLevel currentStreak badges');

    if (!team) {
      return res.status(404).json({ message: 'Team not found.' });
    }

    const memberIds = team.members.filter((m) => m.user).map((m) => m.user._id);
    const { weekStart, weekEnd } = getCurrentWeekBounds();

    const [allMemberActivities, teamChallenges] = await Promise.all([
      Activity.find({ user: { $in: memberIds } }),
      Challenge.find({
        $or: [{ participatingTeams: team._id }, { scope: 'Team' }],
      }).sort({ endDate: -1 }),
    ]);

    const activitiesByUser = new Map();
    for (const act of allMemberActivities) {
      const uid = act.user.toString();
      if (!activitiesByUser.has(uid)) activitiesByUser.set(uid, []);
      activitiesByUser.get(uid).push(act);
    }

    const membersWithStats = team.members
      .filter((m) => m.user)
      .map((m) => {
        const uid = m.user._id.toString();
        const acts = activitiesByUser.get(uid) || [];
        const weeklyActs = acts.filter((a) => {
          const d = new Date(a.date);
          return d >= weekStart && d <= weekEnd;
        });

        return {
          user: {
            _id: m.user._id,
            name: m.user.name,
            branch: m.user.branch || '',
            fitnessLevel: m.user.fitnessLevel,
            currentStreak: m.user.currentStreak || 0,
            badgesCount: Array.isArray(m.user.badges) ? m.user.badges.length : 0,
          },
          role: m.role,
          joinedAt: m.joinedAt,
          totalMinutes: acts.reduce((s, a) => s + (a.duration || 0), 0),
          weeklyMinutes: weeklyActs.reduce((s, a) => s + (a.duration || 0), 0),
          totalActivities: acts.length,
          weeklyActivities: weeklyActs.length,
        };
      })
      .sort((a, b) => b.weeklyMinutes - a.weeklyMinutes);

    const totalTeamMinutes = membersWithStats.reduce((s, m) => s + m.totalMinutes, 0);
    const weeklyTeamMinutes = membersWithStats.reduce((s, m) => s + m.weeklyMinutes, 0);
    const totalTeamActivities = membersWithStats.reduce((s, m) => s + m.totalActivities, 0);
    const activeMembersThisWeek = membersWithStats.filter((m) => m.weeklyActivities > 0).length;

    // Team challenges progress (combined minutes across team members vs target * memberCount or target)
    const formattedChallenges = teamChallenges.map((ch) => {
      const isEnrolled = ch.participatingTeams.some(
        (tId) => tId.toString() === team._id.toString()
      );
      const teamMinutesInChallenge = allMemberActivities
        .filter((a) => {
          const d = new Date(a.date);
          const inRange = d >= new Date(ch.startDate) && d <= new Date(ch.endDate);
          const matchesType =
            ch.activityType === 'All Activities' || a.activityType === ch.activityType;
          return inRange && matchesType;
        })
        .reduce((s, a) => s + (a.duration || 0), 0);

      const teamTarget = ch.targetMinutes * Math.max(1, membersWithStats.length);
      const progressPercent = Math.min(
        100,
        Math.round((teamMinutesInChallenge / Math.max(1, teamTarget)) * 100)
      );

      const myProgress = calculateChallengeProgress(
        ch,
        activitiesByUser.get(req.user._id.toString()) || []
      );

      return {
        _id: ch._id,
        title: ch.title,
        activityType: ch.activityType,
        startDate: ch.startDate,
        endDate: ch.endDate,
        targetMinutes: ch.targetMinutes,
        teamTargetMinutes: teamTarget,
        teamMinutesCompleted: teamMinutesInChallenge,
        progressPercent,
        isEnrolled,
        myProgress,
      };
    });

    const isMember = membersWithStats.some(
      (m) => m.user._id.toString() === req.user._id.toString()
    );
    const isCaptain = team.creator._id.toString() === req.user._id.toString();

    res.json({
      team: {
        _id: team._id,
        name: team.name,
        description: team.description,
        category: team.category,
        inviteCode: team.inviteCode,
        creator: {
          _id: team.creator._id,
          name: team.creator.name,
          branch: team.creator.branch || '',
        },
        isMember,
        isCaptain,
        members: membersWithStats,
        stats: {
          membersCount: membersWithStats.length,
          totalMinutes: totalTeamMinutes,
          weeklyMinutes: weeklyTeamMinutes,
          totalActivities: totalTeamActivities,
          activeMembersThisWeek,
          avgWeeklyMinutesPerMember:
            membersWithStats.length > 0
              ? Math.round(weeklyTeamMinutes / membersWithStats.length)
              : 0,
        },
        challenges: formattedChallenges,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/teams/:id/join
const joinTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found.' });

    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ message: 'You are already a member of this team.' });
    }

    team.members.push({ user: req.user._id, role: 'member', joinedAt: new Date() });
    await team.save();

    const { newlyAwardedBadges } = await syncUserStatsAndBadges(req.user._id);

    res.json({
      message: `Joined team "${team.name}"!`,
      newlyAwardedBadges,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/teams/join-by-code
const joinTeamByCode = async (req, res, next) => {
  try {
    const { inviteCode } = req.body;
    if (!inviteCode || !inviteCode.trim()) {
      return res.status(400).json({ message: 'Please enter a team invite code.' });
    }

    const team = await Team.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
    if (!team) {
      return res.status(404).json({ message: 'No team found with that invite code.' });
    }

    const alreadyMember = team.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    if (alreadyMember) {
      return res.status(400).json({ message: `You are already a member of "${team.name}".` });
    }

    team.members.push({ user: req.user._id, role: 'member', joinedAt: new Date() });
    await team.save();

    const { newlyAwardedBadges } = await syncUserStatsAndBadges(req.user._id);

    res.json({
      message: `Welcome to "${team.name}"!`,
      teamId: team._id,
      newlyAwardedBadges,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/teams/:id/leave
const leaveTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found.' });

    if (team.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'As team captain, you cannot leave without deleting the team.',
      });
    }

    const before = team.members.length;
    team.members = team.members.filter(
      (m) => m.user.toString() !== req.user._id.toString()
    );

    if (team.members.length === before) {
      return res.status(400).json({ message: 'You are not a member of this team.' });
    }

    await team.save();
    res.json({ message: `You left team "${team.name}".` });
  } catch (error) {
    next(error);
  }
};

// PUT /api/teams/:id (Captain only)
const updateTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found.' });

    if (team.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team captain can update team details.' });
    }

    const { name, description, category } = req.body;
    if (name !== undefined && name.trim().length >= 2) team.name = name.trim();
    if (description !== undefined) team.description = String(description).trim();
    if (category !== undefined) team.category = category;

    await team.save();
    res.json({ message: 'Team updated successfully.', team });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/teams/:id/members/:memberId (Captain only)
const removeMember = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found.' });

    if (team.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team captain can remove members.' });
    }

    if (req.params.memberId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Captain cannot be removed from the team.' });
    }

    team.members = team.members.filter(
      (m) => m.user.toString() !== req.params.memberId
    );
    await team.save();
    res.json({ message: 'Member removed from team.' });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/teams/:id (Captain only)
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found.' });

    if (team.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team captain can delete this team.' });
    }

    await Team.findByIdAndDelete(team._id);
    res.json({ message: `Team "${team.name}" has been deleted.` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTeam,
  getTeams,
  getTeamById,
  joinTeam,
  joinTeamByCode,
  leaveTeam,
  updateTeam,
  removeMember,
  deleteTeam,
};
