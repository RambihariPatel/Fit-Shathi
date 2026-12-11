const express = require('express');
const {
  createTeam,
  getTeams,
  getTeamById,
  joinTeam,
  joinTeamByCode,
  leaveTeam,
  updateTeam,
  removeMember,
  deleteTeam,
} = require('../controllers/teamController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.route('/').get(getTeams).post(createTeam);
router.post('/join-by-code', joinTeamByCode);
router.route('/:id').get(getTeamById).put(updateTeam).delete(deleteTeam);
router.post('/:id/join', joinTeam);
router.post('/:id/leave', leaveTeam);
router.delete('/:id/members/:memberId', removeMember);

module.exports = router;
