const express = require('express');
const {
  getProfile,
  saveOnboarding,
  updateProfile,
  changePassword,
  getBadges,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/onboarding', saveOnboarding);
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.get('/badges', getBadges);

module.exports = router;
