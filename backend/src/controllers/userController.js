const User = require('../models/User');
const Goal = require('../models/Goal');
const {
  getCurrentWeekBounds,
  getUserBadgeProgress,
  syncUserStatsAndBadges,
} = require('../services/fitnessService');

const parseOptionalNumber = (val) => {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
};

// GET /api/users/profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ user: user.toSafeProfile() });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/onboarding
const saveOnboarding = async (req, res, next) => {
  try {
    const {
      name,
      age,
      gender,
      height,
      weight,
      fitnessLevel,
      fitnessGoal,
      dailyAvailableTime,
      preferredActivities,
      activityFrequency,
      preferredWorkoutTime,
      availableFacilities,
      preferredChallengeType,
      notificationPreferences,
      accessibilityNeeds,
      accessibilityOptions,
      branch,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required.' });
    }

    const parsedAge = parseOptionalNumber(age);
    if (parsedAge === null || parsedAge < 14 || parsedAge > 99) {
      return res.status(400).json({ message: 'Please enter a valid age between 14 and 99.' });
    }

    const parsedHeight = parseOptionalNumber(height);
    if (parsedHeight !== null && (parsedHeight < 80 || parsedHeight > 250)) {
      return res.status(400).json({ message: 'Height must be between 80 cm and 250 cm.' });
    }

    const parsedWeight = parseOptionalNumber(weight);
    if (parsedWeight !== null && (parsedWeight < 25 || parsedWeight > 250)) {
      return res.status(400).json({ message: 'Weight must be between 25 kg and 250 kg.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    user.name = name.trim();
    user.age = parsedAge;
    user.gender = gender || '';
    user.height = parsedHeight;
    user.weight = parsedWeight;
    if (branch !== undefined) user.branch = String(branch).trim();
    if (fitnessLevel) user.fitnessLevel = fitnessLevel;
    if (fitnessGoal) user.fitnessGoal = fitnessGoal;
    if (dailyAvailableTime) user.dailyAvailableTime = Number(dailyAvailableTime);
    if (Array.isArray(preferredActivities) && preferredActivities.length > 0) {
      user.preferredActivities = preferredActivities;
    }
    if (activityFrequency) user.activityFrequency = Number(activityFrequency);
    if (preferredWorkoutTime) user.preferredWorkoutTime = preferredWorkoutTime;
    if (Array.isArray(availableFacilities) && availableFacilities.length > 0) {
      user.availableFacilities = availableFacilities;
    }
    if (preferredChallengeType) user.preferredChallengeType = preferredChallengeType;
    if (notificationPreferences && typeof notificationPreferences === 'object') {
      user.notificationPreferences = {
        dailyReminders: Boolean(notificationPreferences.dailyReminders),
        challengeUpdates: Boolean(notificationPreferences.challengeUpdates),
        teamActivity: Boolean(notificationPreferences.teamActivity),
        weeklySummary: Boolean(notificationPreferences.weeklySummary),
      };
    }
    user.accessibilityNeeds = accessibilityNeeds ? String(accessibilityNeeds).trim() : '';
    if (accessibilityOptions && typeof accessibilityOptions === 'object') {
      user.accessibilityOptions = {
        lowImpactOnly: Boolean(accessibilityOptions.lowImpactOnly),
        seatedFriendly: Boolean(accessibilityOptions.seatedFriendly),
        highContrastUI: Boolean(accessibilityOptions.highContrastUI),
        reducedMotion: Boolean(accessibilityOptions.reducedMotion),
      };
    }
    user.onboardingCompleted = true;

    await user.save();

    // Auto-create a personalized starter weekly goal if the student has no goals yet
    const existingGoalsCount = await Goal.countDocuments({ user: user._id });
    if (existingGoalsCount === 0) {
      const { weekStart, weekEnd } = getCurrentWeekBounds();
      const weeklyTarget = Math.max(
        30,
        (user.dailyAvailableTime || 20) * (user.activityFrequency || 4)
      );
      await Goal.create({
        user: user._id,
        title: `Weekly ${user.fitnessGoal} Target`,
        preferredActivity: 'All Activities',
        weeklyDurationTarget: weeklyTarget,
        weeklySessionsTarget: user.activityFrequency || 4,
        weekStart,
        weekEnd,
        notes: `Auto-sized from your onboarding: ${user.dailyAvailableTime} min × ${user.activityFrequency} days/week.`,
      });
    }

    res.json({
      message: 'Onboarding preferences saved! Your campus fitness plan is ready.',
      user: user.toSafeProfile(),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/profile
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const {
      name,
      branch,
      age,
      gender,
      height,
      weight,
      fitnessLevel,
      fitnessGoal,
      dailyAvailableTime,
      preferredActivities,
      activityFrequency,
      preferredWorkoutTime,
      availableFacilities,
      preferredChallengeType,
      notificationPreferences,
      accessibilityNeeds,
      accessibilityOptions,
      examMode,
    } = req.body;

    if (name !== undefined) {
      if (!name.trim() || name.trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      user.name = name.trim();
    }
    if (branch !== undefined) user.branch = String(branch).trim();
    if (age !== undefined) {
      const parsed = parseOptionalNumber(age);
      if (parsed !== null && (parsed < 14 || parsed > 99)) {
        return res.status(400).json({ message: 'Age must be between 14 and 99.' });
      }
      user.age = parsed;
    }
    if (gender !== undefined) user.gender = gender || '';
    if (height !== undefined) {
      const parsed = parseOptionalNumber(height);
      if (parsed !== null && (parsed < 80 || parsed > 250)) {
        return res.status(400).json({ message: 'Height must be between 80 cm and 250 cm.' });
      }
      user.height = parsed;
    }
    if (weight !== undefined) {
      const parsed = parseOptionalNumber(weight);
      if (parsed !== null && (parsed < 25 || parsed > 250)) {
        return res.status(400).json({ message: 'Weight must be between 25 kg and 250 kg.' });
      }
      user.weight = parsed;
    }
    if (fitnessLevel !== undefined) user.fitnessLevel = fitnessLevel;
    if (fitnessGoal !== undefined) user.fitnessGoal = fitnessGoal;
    if (dailyAvailableTime !== undefined) user.dailyAvailableTime = Number(dailyAvailableTime);
    if (Array.isArray(preferredActivities)) user.preferredActivities = preferredActivities;
    if (activityFrequency !== undefined) user.activityFrequency = Number(activityFrequency);
    if (preferredWorkoutTime !== undefined) user.preferredWorkoutTime = preferredWorkoutTime;
    if (Array.isArray(availableFacilities)) user.availableFacilities = availableFacilities;
    if (preferredChallengeType !== undefined) user.preferredChallengeType = preferredChallengeType;
    if (notificationPreferences && typeof notificationPreferences === 'object') {
      user.notificationPreferences = {
        ...user.notificationPreferences.toObject?.(),
        ...notificationPreferences,
      };
    }
    if (accessibilityNeeds !== undefined) {
      user.accessibilityNeeds = String(accessibilityNeeds).trim();
    }
    if (accessibilityOptions && typeof accessibilityOptions === 'object') {
      user.accessibilityOptions = {
        ...user.accessibilityOptions.toObject?.(),
        ...accessibilityOptions,
      };
    }
    const examModeChanged = examMode !== undefined && Boolean(examMode) !== Boolean(user.examMode);
    if (examMode !== undefined) {
      user.examMode = Boolean(examMode);
    }

    await user.save();

    if (examModeChanged) {
      await syncUserStatsAndBadges(user._id);
    }

    const updatedUser = await User.findById(user._id);
    res.json({
      message: 'Profile and preferences updated successfully.',
      user: updatedUser.toSafeProfile(),
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: 'Please enter both your current password and new password.' });
    }
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: 'New password must be at least 6 characters long.' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated securely.' });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/badges
const getBadges = async (req, res, next) => {
  try {
    const badges = await getUserBadgeProgress(req.user._id);
    const user = await User.findById(req.user._id);
    res.json({
      badges,
      earnedCount: badges.filter((b) => b.earned).length,
      totalCount: badges.length,
      currentStreak: user?.currentStreak || 0,
      longestStreak: user?.longestStreak || 0,
      examMode: Boolean(user?.examMode),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  saveOnboarding,
  updateProfile,
  changePassword,
  getBadges,
};
