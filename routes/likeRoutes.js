const express = require('express');
const router = express.Router();
const likeController = require('../controllers/likeControllers');
const { protect } = require('../middlewares/auth');

router.post('/:id', protect, likeController.likeTweet);
router.delete('/:id', protect, likeController.unlikeTweet);
router.get('/:id/check', protect, likeController.checkLiked);
router.get('/:id/users', likeController.getLikers);

module.exports = router;
