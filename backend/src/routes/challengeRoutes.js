const express = require('express');
const {
  getChallenges,
  getChallengeById,
  createChallenge,
  joinChallenge,
  leaveChallenge,
  enrollTeamInChallenge,
} = require('../controllers/challengeController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getChallenges);
router.post('/', protect, createChallenge);
router.get('/:id', optionalAuth, getChallengeById);
router.post('/:id/join', protect, joinChallenge);
router.post('/:id/leave', protect, leaveChallenge);
router.post('/:id/enroll-team', protect, enrollTeamInChallenge);

module.exports = router;
