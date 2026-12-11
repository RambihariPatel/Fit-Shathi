const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const {
  FITNESS_LEVELS,
  FITNESS_GOALS,
  DAILY_TIME_OPTIONS,
  PREFERRED_ACTIVITIES,
  WORKOUT_TIMES,
  AVAILABLE_FACILITIES,
  CHALLENGE_TYPES,
} = require('../config/constants');

const earnedBadgeSchema = new mongoose.Schema(
  {
    badgeKey: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'Award' },
    earnedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    branch: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    // Onboarding & Profile fields (15 fields + examMode)
    age: {
      type: Number,
      min: 14,
      max: 99,
      default: null,
    },
    gender: {
      type: String,
      enum: ['', 'Male', 'Female', 'Non-binary', 'Prefer not to say'],
      default: '',
    },
    height: {
      type: Number, // cm (optional)
      min: 80,
      max: 250,
      default: null,
    },
    weight: {
      type: Number, // kg (optional)
      min: 25,
      max: 250,
      default: null,
    },
    fitnessLevel: {
      type: String,
      enum: FITNESS_LEVELS,
      default: 'Beginner',
    },
    fitnessGoal: {
      type: String,
      enum: FITNESS_GOALS,
      default: 'Stay Active',
    },
    dailyAvailableTime: {
      type: Number,
      enum: DAILY_TIME_OPTIONS,
      default: 20,
    },
    preferredActivities: {
      type: [String],
      enum: PREFERRED_ACTIVITIES,
      default: ['Walking'],
    },
    activityFrequency: {
      type: Number, // days per week
      min: 1,
      max: 7,
      default: 4,
    },
    preferredWorkoutTime: {
      type: String,
      enum: WORKOUT_TIMES,
      default: 'Morning',
    },
    availableFacilities: {
      type: [String],
      enum: AVAILABLE_FACILITIES,
      default: ['No Equipment'],
    },
    preferredChallengeType: {
      type: String,
      enum: CHALLENGE_TYPES,
      default: 'Solo',
    },
    notificationPreferences: {
      dailyReminders: { type: Boolean, default: true },
      challengeUpdates: { type: Boolean, default: true },
      teamActivity: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: true },
    },
    accessibilityNeeds: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    accessibilityOptions: {
      lowImpactOnly: { type: Boolean, default: false },
      seatedFriendly: { type: Boolean, default: false },
      highContrastUI: { type: Boolean, default: false },
      reducedMotion: { type: Boolean, default: false },
    },
    examMode: {
      type: Boolean,
      default: false,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    // Cached streak & badge fields updated from actual DB activity records
    currentStreak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    badges: {
      type: [earnedBadgeSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeProfile = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

userSchema.methods.toPublicProfile = function () {
  return {
    _id: this._id,
    name: this.name,
    branch: this.branch || '',
    fitnessLevel: this.fitnessLevel,
    fitnessGoal: this.fitnessGoal,
    currentStreak: this.currentStreak || 0,
    longestStreak: this.longestStreak || 0,
    badgesCount: Array.isArray(this.badges) ? this.badges.length : 0,
  };
};

module.exports = mongoose.model('User', userSchema);
