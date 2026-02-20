const express = require('express');
const router = express.Router();
const tweetController = require('../controllers/tweetControllers');
const { protect } = require('../middlewares/auth');

router.get('/explore', tweetController.getExploreFeed);
router.get('/all', tweetController.getTweetAll);
router.get('/user/:userId', tweetController.getTweetsByUserId);
router.post('/', protect, tweetController.createTweet);
router.get('/timeline/feed', protect, tweetController.getTimeline);
router.get('/:id', tweetController.getTweet);
router.get('/:id/replies', tweetController.getReplies);
router.put('/:id', protect, tweetController.updateTweet);
router.delete('/:id', protect, tweetController.deleteTweet);
router.post('/:id/retweet', protect, tweetController.retweet);
router.post('/:id/quote', protect, tweetController.quoteTweet);

module.exports = router;
