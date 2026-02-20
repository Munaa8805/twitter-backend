const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');

/**
 * Gets user by username (name field).
 */
const getUserByName = asyncHandler(async (req, res) => {
    const user = await User.findOne({ name: req.params.username });
    if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, user });
});

/**
 * Gets user by ID.
 */
const getUserById = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, user });
});

/**
 * Updates user profile. Only the owner can update.
 */
const updateUserProfile = asyncHandler(async (req, res) => {
    if (req.user._id.toString() !== req.params.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const allowed = ['name', 'displayName', 'bio', 'profilePicture', 'avatarUrl', 'bannerUrl'];
    const updates = {};
    Object.keys(req.body).forEach((key) => {
        if (allowed.includes(key)) updates[key] = req.body[key];
    });
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, user });
});

/**
 * Deletes a user. Only the owner can delete.
 */
const deleteUser = asyncHandler(async (req, res) => {
    if (req.user._id.toString() !== req.params.id) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, message: 'User deleted successfully' });
});

module.exports = { getUserByName, getUserById, updateUserProfile, deleteUser };
