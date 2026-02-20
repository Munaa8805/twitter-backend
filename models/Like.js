const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tweetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tweet', required: true },
}, { timestamps: true });

likeSchema.index({ userId: 1, tweetId: 1 }, { unique: true });
likeSchema.index({ tweetId: 1 });

module.exports = mongoose.model('Like', likeSchema);
