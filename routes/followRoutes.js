const express = require('express');
const router = express.Router();
const followController = require('../controllers/followController');
const { protect } = require('../middlewares/auth');

router.post('/:id', protect, followController.followUser);
router.delete('/:id', protect, followController.unfollowUser);
router.get('/:id/following', followController.getFollowing);
router.get('/:id/followers', followController.getFollowers);
router.get('/:id/check', protect, followController.checkFollowing);

module.exports = router;
