require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { seedOfficialChallenges } = require('./utils/seedData');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedOfficialChallenges();
    app.listen(PORT, () => {
      console.log(`FitSaathi Campus API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start FitSaathi Campus backend:', error.message);
    process.exit(1);
  }
};

startServer();
