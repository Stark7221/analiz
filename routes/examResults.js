const router = require('express').Router();
const ExamResult = require('../models/ExamResult');
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, process.env.JWT_SECRET || 'secretkey', (err, user) => {
            if (err) return res.status(403).json("Token is not valid!");
            req.user = user;
            next();
        });
    } else {
        return res.status(401).json("You are not authenticated!");
    }
};

// Create Exam Result
router.post('/', verifyToken, async (req, res) => {
    try {
        const { courseId, date, duration, questionCount, correctCount, incorrectCount, wrongTopicIds, emptyTopicIds, note } = req.body;

        const netScore = correctCount - (incorrectCount / 4);

        const newExam = new ExamResult({
            userId: req.user.id,
            courseId,
            date,
            duration,
            questionCount,
            correctCount,
            incorrectCount,
            netScore,
            wrongTopicIds,
            emptyTopicIds,
            note
        });
        const savedExam = await newExam.save();
        res.status(200).json(savedExam);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Get User's Exam History
router.get('/', verifyToken, async (req, res) => {
    try {
        const exams = await ExamResult.find({ userId: req.user.id })
            .populate('courseId', 'name color')
            .sort({ date: -1 });
        res.status(200).json(exams);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Get Detailed Exam Result
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const exam = await ExamResult.findById(req.params.id)
            .populate('courseId', 'name')
            .populate('wrongTopicIds', 'name')
            .populate('emptyTopicIds', 'name');
        res.status(200).json(exam);
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;
