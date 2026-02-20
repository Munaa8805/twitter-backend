const asyncHandler = require('../utils/asyncHandler');
const Like = require('../models/Like');
const Tweet = require('../models/Tweet');

/**
 * Likes a tweet.
 */
const likeTweet = asyncHandler(async (req, res) => {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
        return res.status(404).json({ success: false, message: 'Tweet not found' });
    }
    const existingLike = await Like.findOne({ userId: req.user._id, tweetId: req.params.id });
    if (existingLike) {
        return res.status(400).json({ success: false, message: 'Already liked' });
    }
    await Like.create({ userId: req.user._id, tweetId: req.params.id });
    await Tweet.findByIdAndUpdate(req.params.id, { $inc: { likeCount: 1 } });
    res.status(201).json({ success: true, message: 'Tweet liked' });
});

/**
 * Unlikes a tweet.
 */
const unlikeTweet = asyncHandler(async (req, res) => {
    const deleted = await Like.findOneAndDelete({ userId: req.user._id, tweetId: req.params.id });
    if (!deleted) {
        return res.status(400).json({ success: false, message: 'Tweet was not liked' });
    }
    await Tweet.findByIdAndUpdate(req.params.id, { $inc: { likeCount: -1 } });
    res.status(200).json({ success: true, message: 'Tweet unliked' });
});

/**
 * Checks if the current user has liked a tweet.
 */
const checkLiked = asyncHandler(async (req, res) => {
    const like = await Like.findOne({ userId: req.user._id, tweetId: req.params.id });
    res.status(200).json({ success: true, liked: !!like });
});

/**
 * Gets users who liked a tweet.
 */
const getLikers = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(50, Math.max(1, parseInt(limit, 10)));
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const likes = await Like.find({ tweetId: req.params.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .populate('userId', 'name displayName profilePicture avatarUrl');
    const total = await Like.countDocuments({ tweetId: req.params.id });
    const users = likes.map((l) => l.userId).filter(Boolean);
    res.status(200).json({ success: true, users, pagination: { page: parseInt(page, 10), limit: perPage, total } });
});

module.exports = { likeTweet, unlikeTweet, checkLiked, getLikers };
