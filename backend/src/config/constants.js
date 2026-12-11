const ACTIVITY_CATEGORIES = [
  'Walking',
  'Running',
  'Yoga',
  'Cycling',
  'Gym / Weight Training',
  'Push-ups',
  'Team Sports',
  'Stretching',
  'General Exercise',
];

const ACTIVITY_MET_VALUES = {
  Walking: 3.5,
  Running: 8.3,
  Yoga: 2.8,
  Cycling: 6.8,
  'Gym / Weight Training': 5.0,
  'Push-ups': 5.5,
  'Team Sports': 6.5,
  Stretching: 2.3,
  'General Exercise': 4.5,
};

const FITNESS_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const FITNESS_GOALS = [
  'Stay Active',
  'Stamina',
  'Strength',
  'Weight Management',
];

const DAILY_TIME_OPTIONS = [10, 20, 30, 60];

const PREFERRED_ACTIVITIES = ['Walking', 'Running', 'Yoga', 'Cycling', 'Sports'];

const WORKOUT_TIMES = ['Morning', 'Afternoon', 'Evening'];

const AVAILABLE_FACILITIES = ['Gym', 'Ground', 'Home', 'No Equipment'];

const CHALLENGE_TYPES = ['Solo', 'Friends', 'Team'];

const TEAM_CATEGORIES = ['Branch', 'Hostel', 'Club', 'Friends', 'General'];

const BADGE_DEFINITIONS = [
  {
    key: 'first_workout',
    name: 'First Workout',
    description: 'Logged your very first physical activity on FitSaathi Campus.',
    icon: 'Flame',
    category: 'Milestone',
    targetLabel: 'Log 1 activity',
    targetValue: 1,
  },
  {
    key: 'streak_7',
    name: '7-Day Streak',
    description: 'Maintained a consistent movement streak for 7 consecutive days.',
    icon: 'Zap',
    category: 'Consistency',
    targetLabel: '7-day streak',
    targetValue: 7,
  },
  {
    key: 'consistency_30',
    name: '30-Day Consistency',
    description: 'Stayed active across 30 days on campus.',
    icon: 'CalendarCheck',
    category: 'Consistency',
    targetLabel: '30 active days',
    targetValue: 30,
  },
  {
    key: 'walking_champion',
    name: 'Walking Champion',
    description: 'Accumulated 150+ minutes or 10+ Walking sessions.',
    icon: 'Footprints',
    category: 'Activity',
    targetLabel: '150 min walking',
    targetValue: 150,
  },
  {
    key: 'challenge_winner',
    name: 'Challenge Winner',
    description: 'Completed a campus fitness challenge target.',
    icon: 'Trophy',
    category: 'Challenges',
    targetLabel: 'Complete 1 challenge',
    targetValue: 1,
  },
  {
    key: 'team_player',
    name: 'Team Player',
    description: 'Joined or created a campus fitness team to move together.',
    icon: 'Users',
    category: 'Community',
    targetLabel: 'Join 1 team',
    targetValue: 1,
  },
];

module.exports = {
  ACTIVITY_CATEGORIES,
  ACTIVITY_MET_VALUES,
  FITNESS_LEVELS,
  FITNESS_GOALS,
  DAILY_TIME_OPTIONS,
  PREFERRED_ACTIVITIES,
  WORKOUT_TIMES,
  AVAILABLE_FACILITIES,
  CHALLENGE_TYPES,
  TEAM_CATEGORIES,
  BADGE_DEFINITIONS,
};
