export const ACTIVITY_CATEGORIES = [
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

export const CATEGORY_COLORS = {
  Walking: '#10b981',
  Running: '#059669',
  Yoga: '#14b8a6',
  Cycling: '#0ea5e9',
  'Gym / Weight Training': '#6366f1',
  'Push-ups': '#f59e0b',
  'Team Sports': '#ec4899',
  Stretching: '#8b5cf6',
  'General Exercise': '#64748b',
};

export const CATEGORY_BADGE_STYLES = {
  Walking: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Running: 'bg-teal-50 text-teal-700 border-teal-200',
  Yoga: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  Cycling: 'bg-sky-50 text-sky-700 border-sky-200',
  'Gym / Weight Training': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Push-ups': 'bg-amber-50 text-amber-700 border-amber-200',
  'Team Sports': 'bg-rose-50 text-rose-700 border-rose-200',
  Stretching: 'bg-violet-50 text-violet-700 border-violet-200',
  'General Exercise': 'bg-slate-100 text-slate-700 border-slate-200',
};

export const FITNESS_LEVELS = [
  {
    value: 'Beginner',
    label: 'Beginner',
    desc: 'Just getting started or returning to regular movement.',
  },
  {
    value: 'Intermediate',
    label: 'Intermediate',
    desc: 'Active a few times a week and ready to build momentum.',
  },
  {
    value: 'Advanced',
    label: 'Advanced',
    desc: 'Consistent fitness routine looking for campus challenges.',
  },
];

export const FITNESS_GOALS = [
  { value: 'Stay Active', desc: 'Daily movement & healthy college routine' },
  { value: 'Stamina', desc: 'Improve endurance & cardiovascular energy' },
  { value: 'Strength', desc: 'Build muscular strength & stability' },
  { value: 'Weight Management', desc: 'Balanced habits & steady energy burn' },
];

export const DAILY_TIME_OPTIONS = [10, 20, 30, 60];

export const PREFERRED_ACTIVITIES = [
  'Walking',
  'Running',
  'Yoga',
  'Cycling',
  'Sports',
];

export const WORKOUT_TIMES = ['Morning', 'Afternoon', 'Evening'];

export const AVAILABLE_FACILITIES = [
  'Gym',
  'Ground',
  'Home',
  'No Equipment',
];

export const CHALLENGE_TYPES = [
  { value: 'Solo', desc: 'Personal pace & private milestones' },
  { value: 'Friends', desc: 'Small group accountability with classmates' },
  { value: 'Team', desc: 'Branch, hostel, or campus club challenges' },
];

export const TEAM_CATEGORIES = ['Branch', 'Hostel', 'Club', 'Friends', 'General'];

export const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to specify' },
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Non-binary', label: 'Non-binary' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

export const formatShortDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const getInitials = (name = '') => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'FS';
};
