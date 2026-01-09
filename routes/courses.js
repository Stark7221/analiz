const router = require('express').Router();
const Course = require('../models/Course');
const Topic = require('../models/Topic');
const jwt = require('jsonwebtoken');

// Middleware to verify token (simplified for now but secure)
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

// Create Course
router.post('/', verifyToken, async (req, res) => {
    try {
        const newCourse = new Course({ ...req.body, userId: req.user.id });
        const savedCourse = await newCourse.save();
        res.status(200).json(savedCourse);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Get User's Courses
router.get('/', verifyToken, async (req, res) => {
    try {
        const courses = await Course.find({ userId: req.user.id });

        const coursesWithTopics = await Promise.all(courses.map(async (course) => {
            const topics = await Topic.find({ courseId: course._id });
            return { ...course._doc, topics };
        }));

        res.status(200).json(coursesWithTopics);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Update Course
router.put('/:id', verifyToken, async (req, res) => {
    try {
        // Ensure user owns content
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json("Course not found");
        if (course.userId.toString() !== req.user.id) return res.status(403).json("Unauthorized");

        const updatedCourse = await Course.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );
        res.status(200).json(updatedCourse);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Delete Course
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) return res.status(404).json("Course not found");
        if (course.userId.toString() !== req.user.id) return res.status(403).json("Unauthorized");

        await Topic.deleteMany({ courseId: req.params.id }); // Delete sub-topics
        await course.deleteOne();

        res.status(200).json("Course has been deleted...");
    } catch (err) {
        res.status(500).json(err);
    }
});

// Add Topic to Course
router.post('/:id/topics', verifyToken, async (req, res) => {
    try {
        const newTopic = new Topic({
            courseId: req.params.id,
            name: req.body.name
        });
        const savedTopic = await newTopic.save();
        res.status(200).json(savedTopic);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Update Topic
router.put('/:courseId/topics/:topicId', verifyToken, async (req, res) => {
    try {
        // Should ideally check course ownership first
        const topic = await Topic.findById(req.params.topicId);
        if (!topic) return res.status(404).json("Topic not found");

        // Basic ownership check via course
        const course = await Course.findById(req.params.courseId);
        if (course.userId.toString() !== req.user.id) return res.status(403).json("Unauthorized");

        const updatedTopic = await Topic.findByIdAndUpdate(
            req.params.topicId,
            { $set: { name: req.body.name } },
            { new: true }
        );
        res.status(200).json(updatedTopic);
    } catch (err) {
        res.status(500).json(err);
    }
});

// Delete Topic
router.delete('/:courseId/topics/:topicId', verifyToken, async (req, res) => {
    try {
        const course = await Course.findById(req.params.courseId);
        if (course.userId.toString() !== req.user.id) return res.status(403).json("Unauthorized");

        await Topic.findByIdAndDelete(req.params.topicId);
        res.status(200).json("Topic deleted");
    } catch (err) {
        res.status(500).json(err);
    }
});

// Get Topics for a Course
router.get('/:id/topics', verifyToken, async (req, res) => {
    try {
        const topics = await Topic.find({ courseId: req.params.id });
        res.status(200).json(topics);
    } catch (err) {
        res.status(500).json(err);
    }
});

module.exports = router;
