const mongoose = require('mongoose');

const ExamResultSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    date: { type: Date, default: Date.now },
    duration: { type: Number, required: true }, // in minutes
    questionCount: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    incorrectCount: { type: Number, required: true },
    netScore: { type: Number, required: true },
    wrongTopicIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
    emptyTopicIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Topic'
    }],
    note: {
        type: String,
        default: ''
    }
});

module.exports = mongoose.model('ExamResult', ExamResultSchema);
