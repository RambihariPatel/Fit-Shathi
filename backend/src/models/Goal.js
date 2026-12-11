const mongoose = require('mongoose');
const { ACTIVITY_CATEGORIES } = require('../config/constants');

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: [100, 'Goal title cannot exceed 100 characters'],
    },
    preferredActivity: {
      type: String,
      enum: ['All Activities', ...ACTIVITY_CATEGORIES],
      default: 'All Activities',
    },
    weeklyDurationTarget: {
      type: Number, // minutes per week
      required: [true, 'Weekly duration target is required'],
      min: [10, 'Target must be at least 10 minutes'],
      max: [2000, 'Target cannot exceed 2000 minutes'],
    },
    weeklySessionsTarget: {
      type: Number, // sessions per week
      min: [1, 'Sessions target must be at least 1'],
      max: [21, 'Sessions target cannot exceed 21'],
      default: 3,
    },
    weekStart: {
      type: Date,
      required: true,
    },
    weekEnd: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Goal', goalSchema);
