const mongoose = require('mongoose');

const followSchema = new mongoose.Schema({
    followedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    followingId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

followSchema.index({ followingId: 1, followedUserId: 1 }, { unique: true });
followSchema.index({ followedUserId: 1 });

module.exports = mongoose.model('Follow', followSchema);
