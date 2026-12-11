const Challenge = require('../models/Challenge');

const getDefaultChallenges = () => {
  const now = new Date();
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);

  const addDays = (base, days) => {
    const d = new Date(base);
    d.setDate(d.getDate() + days);
    d.setHours(23, 59, 59, 999);
    return d;
  };

  const minusDays = (base, days) => {
    const d = new Date(base);
    d.setDate(d.getDate() - days);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  return [
    {
      title: '7-Day Walking Challenge',
      description:
        'Build a simple daily campus walking habit. Walk between lectures, hostels, or around the campus ground to reach 140 minutes in 7 days.',
      startDate: minusDays(startToday, 1),
      endDate: addDays(startToday, 6),
      activityType: 'Walking',
      targetMinutes: 140,
      targetSessions: 5,
      scope: 'Campus',
      isOfficial: true,
    },
    {
      title: '30-Day Fitness Challenge',
      description:
        'A full month of inclusive, steady movement. Mix walking, yoga, cycling, gym sessions, or campus sports to accumulate 600 active minutes.',
      startDate: minusDays(startToday, 2),
      endDate: addDays(startToday, 28),
      activityType: 'All Activities',
      targetMinutes: 600,
      targetSessions: 15,
      scope: 'Campus',
      isOfficial: true,
    },
    {
      title: 'Daily 20-Minute Workout',
      description:
        'Designed for busy academic schedules. Commit to 20 minutes of movement most days over two weeks — no gym or equipment required.',
      startDate: startToday,
      endDate: addDays(startToday, 14),
      activityType: 'All Activities',
      targetMinutes: 200,
      targetSessions: 10,
      scope: 'Individual',
      isOfficial: true,
    },
    {
      title: 'Weekly Running Challenge',
      description:
        'Hit the campus track or morning road for 120 minutes of running this week. Beginners can alternate brisk jogging and light intervals.',
      startDate: minusDays(startToday, 1),
      endDate: addDays(startToday, 6),
      activityType: 'Running',
      targetMinutes: 120,
      targetSessions: 4,
      scope: 'Campus',
      isOfficial: true,
    },
    {
      title: 'Active Campus Challenge',
      description:
        'Unite with your branch, hostel, or friends! Log any physical activity to boost campus-wide movement and earn team consistency points.',
      startDate: minusDays(startToday, 3),
      endDate: addDays(startToday, 27),
      activityType: 'All Activities',
      targetMinutes: 450,
      targetSessions: 12,
      scope: 'Team',
      isOfficial: true,
    },
  ];
};

const seedOfficialChallenges = async () => {
  const defaults = getDefaultChallenges();
  let created = 0;

  for (const item of defaults) {
    const exists = await Challenge.findOne({ title: item.title, isOfficial: true });
    if (!exists) {
      await Challenge.create(item);
      created += 1;
    }
  }

  if (created > 0) {
    console.log(`Seeded ${created} official FitSaathi Campus challenges.`);
  }
};

// Allow standalone execution via `npm run seed`
if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  connectDB()
    .then(async () => {
      await seedOfficialChallenges();
      console.log('Seeding complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedOfficialChallenges };
