const mongoose = require('mongoose');

const tweetSchema = new mongoose.Schema({
    content: { type: String, required: true },
    media: [
        {
            url: { type: String, required: true },
            type: { type: String, enum: ['image', 'video', 'gif'], default: 'image' },
        },
    ],
    parentTweetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tweet' },
    retweetOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Tweet' },
    quoteOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Tweet' },
    hashtags: [{ type: String }],
    mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    likeCount: { type: Number, default: 0 },
    replyCount: { type: Number, default: 0 },
    retweetCount: { type: Number, default: 0 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

tweetSchema.index({ user: 1, createdAt: -1 });
tweetSchema.index({ parentTweetId: 1 });
tweetSchema.index({ retweetOf: 1 });
tweetSchema.index({ quoteOf: 1 });

module.exports = mongoose.model('Tweet', tweetSchema);
