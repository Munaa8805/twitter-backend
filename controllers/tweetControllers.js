const asyncHandler = require('../utils/asyncHandler');
const Tweet = require('../models/Tweet');
const User = require('../models/User');
const Follow = require('../models/Follow');

/**
 * Creates a new tweet.
 */
const createTweet = asyncHandler(async (req, res) => {
    const { content, media, parentTweetId, quoteOf, hashtags, mentions } = req.body;
    if (!content || !content.trim()) {
        return res.status(400).json({ success: false, message: 'Content is required' });
    }
    const newTweet = await Tweet.create({
        content: content.trim(),
        media: media || [],
        parentTweetId: parentTweetId || null,
        quoteOf: quoteOf || null,
        hashtags: hashtags || [],
        mentions: mentions || [],
        user: req.user._id,
    });
    await User.findByIdAndUpdate(req.user._id, { $inc: { tweetsCount: 1 } });
    const populated = await Tweet.findById(newTweet._id).populate('user', 'name displayName profilePicture avatarUrl');
    res.status(201).json({ success: true, tweet: populated });
});

/**
 * Gets a single tweet by ID.
 */
const getTweet = asyncHandler(async (req, res) => {
    const tweet = await Tweet.findById(req.params.id)
        .populate('user', 'name displayName profilePicture avatarUrl bio')
        .populate('parentTweetId')
        .populate('quoteOf')
        .populate('retweetOf');
    if (!tweet) {
        return res.status(404).json({ success: false, message: 'Tweet not found' });
    }
    res.status(200).json({ success: true, tweet });
});

const getTweetAll = asyncHandler(async (req, res) => {
    const tweets = await Tweet.find().populate('user', 'name displayName profilePicture avatarUrl bio').sort({ createdAt: -1 });
    res.status(200).json({ success: true, tweets });
})

/**
 * Updates a tweet. Only the author can update.
 */
const updateTweet = asyncHandler(async (req, res) => {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
        return res.status(404).json({ success: false, message: 'Tweet not found' });
    }
    if (tweet.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const { content, media, hashtags } = req.body;
    if (content !== undefined) tweet.content = content.trim();
    if (media !== undefined) tweet.media = media;
    if (hashtags !== undefined) tweet.hashtags = hashtags;
    await tweet.save();
    const populated = await Tweet.findById(tweet._id).populate('user', 'name displayName profilePicture avatarUrl');
    res.status(200).json({ success: true, tweet: populated });
});

/**
 * Deletes a tweet. Only the author can delete.
 */
const deleteTweet = asyncHandler(async (req, res) => {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) {
        return res.status(404).json({ success: false, message: 'Tweet not found' });
    }
    if (tweet.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await Tweet.findByIdAndDelete(req.params.id);
    await User.findByIdAndUpdate(req.user._id, { $inc: { tweetsCount: -1 } });
    res.status(200).json({ success: true, message: 'Tweet deleted successfully' });
});

/**
 * Gets tweets by user ID (paginated).
 */
const getTweetsByUserId = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(50, Math.max(1, parseInt(limit, 10)));
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const tweets = await Tweet.find({ user: req.params.userId, parentTweetId: null })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .populate('user', 'name displayName profilePicture avatarUrl');
    const total = await Tweet.countDocuments({ user: req.params.userId, parentTweetId: null });
    res.status(200).json({ success: true, tweets, pagination: { page: parseInt(page, 10), limit: perPage, total } });
});

/**
 * Gets replies to a tweet.
 */
const getReplies = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(50, Math.max(1, parseInt(limit, 10)));
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const replies = await Tweet.find({ parentTweetId: req.params.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .populate('user', 'name displayName profilePicture avatarUrl');
    const total = await Tweet.countDocuments({ parentTweetId: req.params.id });
    res.status(200).json({ success: true, replies, pagination: { page: parseInt(page, 10), limit: perPage, total } });
});

/**
 * Retweets a tweet.
 */
const retweet = asyncHandler(async (req, res) => {
    const originalTweet = await Tweet.findById(req.params.id);
    if (!originalTweet) {
        return res.status(404).json({ success: false, message: 'Tweet not found' });
    }
    const existingRetweet = await Tweet.findOne({ user: req.user._id, retweetOf: req.params.id });
    if (existingRetweet) {
        return res.status(400).json({ success: false, message: 'Already retweeted' });
    }
    const retweetDoc = await Tweet.create({ content: '', user: req.user._id, retweetOf: req.params.id });
    await Tweet.findByIdAndUpdate(req.params.id, { $inc: { retweetCount: 1 } });
    await User.findByIdAndUpdate(req.user._id, { $inc: { tweetsCount: 1 } });
    const populated = await Tweet.findById(retweetDoc._id)
        .populate('user', 'name displayName profilePicture avatarUrl')
        .populate('retweetOf');
    res.status(201).json({ success: true, tweet: populated });
});

/**
 * Creates a quote tweet.
 */
const quoteTweet = asyncHandler(async (req, res) => {
    const { content } = req.body;
    if (!content || !content.trim()) {
        return res.status(400).json({ success: false, message: 'Content is required for quote tweet' });
    }
    const originalTweet = await Tweet.findById(req.params.id);
    if (!originalTweet) {
        return res.status(404).json({ success: false, message: 'Tweet not found' });
    }
    const quoteDoc = await Tweet.create({ content: content.trim(), user: req.user._id, quoteOf: req.params.id });
    await Tweet.findByIdAndUpdate(req.params.id, { $inc: { retweetCount: 1 } });
    await User.findByIdAndUpdate(req.user._id, { $inc: { tweetsCount: 1 } });
    const populated = await Tweet.findById(quoteDoc._id)
        .populate('user', 'name displayName profilePicture avatarUrl')
        .populate('quoteOf');
    res.status(201).json({ success: true, tweet: populated });
});

/**
 * Gets timeline (tweets from followed users + own tweets).
 */
const getTimeline = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(50, Math.max(1, parseInt(limit, 10)));
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const follows = await Follow.find({ followingId: req.user._id }).select('followedUserId');
    const followedIds = follows.map((f) => f.followedUserId);
    followedIds.push(req.user._id);
    const tweets = await Tweet.find({
        user: { $in: followedIds },
        parentTweetId: null,
        $or: [{ retweetOf: { $exists: false } }, { retweetOf: null }],
    })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .populate('user', 'name displayName profilePicture avatarUrl')
        .populate('retweetOf')
        .populate('quoteOf');
    const total = await Tweet.countDocuments({
        user: { $in: followedIds },
        parentTweetId: null,
        $or: [{ retweetOf: { $exists: false } }, { retweetOf: null }],
    });
    res.status(200).json({ success: true, tweets, pagination: { page: parseInt(page, 10), limit: perPage, total } });
});

/**
 * Gets explore/global feed.
 */
const getExploreFeed = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(50, Math.max(1, parseInt(limit, 10)));
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const tweets = await Tweet.find({ parentTweetId: null })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .populate('user', 'name displayName profilePicture avatarUrl')
        .populate('retweetOf')
        .populate('quoteOf');
    const total = await Tweet.countDocuments({ parentTweetId: null });
    res.status(200).json({ success: true, tweets, pagination: { page: parseInt(page, 10), limit: perPage, total } });
});

module.exports = {
    createTweet,
    getTweet,
    updateTweet,
    deleteTweet,
    getTweetsByUserId,
    getReplies,
    retweet,
    quoteTweet,
    getTimeline,
    getExploreFeed,
    getTweetAll,
};
