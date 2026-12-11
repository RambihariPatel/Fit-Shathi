const mongoose = require('mongoose');
const { ACTIVITY_CATEGORIES } = require('../config/constants');

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    activityType: {
      type: String,
      required: [true, 'Activity type is required'],
      enum: {
        values: ACTIVITY_CATEGORIES,
        message: 'Invalid activity category',
      },
    },
    duration: {
      type: Number, // in minutes
      required: [true, 'Duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [600, 'Duration cannot exceed 600 minutes'],
    },
    date: {
      type: Date,
      required: [true, 'Activity date is required'],
      default: Date.now,
      index: true,
    },
    distance: {
      type: Number, // optional, in km
      min: [0, 'Distance cannot be negative'],
      max: [300, 'Distance value is too large'],
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    estimatedCalories: {
      type: Number,
      default: 0,
    },
    verificationStatus: {
      type: String,
      enum: ['self-reported'],
      default: 'self-reported',
      immutable: true,
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Activity', activitySchema);
