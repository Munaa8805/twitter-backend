const asyncHandler = require('../utils/asyncHandler');
const Follow = require('../models/Follow');
const User = require('../models/User');

/**
 * Follows a user.
 */
const followUser = asyncHandler(async (req, res) => {
    const targetUserId = req.params.id;
    if (targetUserId === req.user._id.toString()) {
        return res.status(400).json({ success: false, message: 'Cannot follow yourself' });
    }
    const targetUser = await User.findById(targetUserId);
    if (!targetUser) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    const existing = await Follow.findOne({ followedUserId: targetUserId, followingId: req.user._id });
    if (existing) {
        return res.status(400).json({ success: false, message: 'Already following' });
    }
    await Follow.create({ followedUserId: targetUserId, followingId: req.user._id });
    await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: 1 } });
    await User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: 1 } });
    res.status(201).json({ success: true, message: 'User followed' });
});

/**
 * Unfollows a user.
 */
const unfollowUser = asyncHandler(async (req, res) => {
    const targetUserId = req.params.id;
    const deleted = await Follow.findOneAndDelete({
        followedUserId: targetUserId,
        followingId: req.user._id,
    });
    if (!deleted) {
        return res.status(400).json({ success: false, message: 'Not following this user' });
    }
    await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: -1 } });
    await User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: -1 } });
    res.status(200).json({ success: true, message: 'User unfollowed' });
});

/**
 * Gets list of users that the given user follows.
 */
const getFollowing = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(50, Math.max(1, parseInt(limit, 10)));
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const follows = await Follow.find({ followingId: req.params.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .populate('followedUserId', 'name displayName profilePicture avatarUrl bio');
    const total = await Follow.countDocuments({ followingId: req.params.id });
    const users = follows.map((f) => f.followedUserId).filter(Boolean);
    res.status(200).json({ success: true, users, pagination: { page: parseInt(page, 10), limit: perPage, total } });
});

/**
 * Gets list of followers for the given user.
 */
const getFollowers = asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.min(50, Math.max(1, parseInt(limit, 10)));
    const perPage = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const follows = await Follow.find({ followedUserId: req.params.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .populate('followingId', 'name displayName profilePicture avatarUrl bio');
    const total = await Follow.countDocuments({ followedUserId: req.params.id });
    const users = follows.map((f) => f.followingId).filter(Boolean);
    res.status(200).json({ success: true, users, pagination: { page: parseInt(page, 10), limit: perPage, total } });
});

/**
 * Checks if current user follows the target user.
 */
const checkFollowing = asyncHandler(async (req, res) => {
    const follow = await Follow.findOne({
        followedUserId: req.params.id,
        followingId: req.user._id,
    });
    res.status(200).json({ success: true, following: !!follow });
});

module.exports = { followUser, unfollowUser, getFollowing, getFollowers, checkFollowing };
