const mongoose = require('mongoose');
const { ACTIVITY_CATEGORIES } = require('../config/constants');

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Challenge title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Challenge description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    activityType: {
      type: String,
      enum: ['All Activities', ...ACTIVITY_CATEGORIES],
      default: 'All Activities',
    },
    targetMinutes: {
      type: Number,
      required: [true, 'Target minutes is required'],
      min: [10, 'Target must be at least 10 minutes'],
      max: [10000, 'Target minutes too large'],
    },
    targetSessions: {
      type: Number,
      default: 0,
      min: 0,
    },
    scope: {
      type: String,
      enum: ['Individual', 'Team', 'Campus'],
      default: 'Campus',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isOfficial: {
      type: Boolean,
      default: false,
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
    participatingTeams: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team',
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Challenge', challengeSchema);
