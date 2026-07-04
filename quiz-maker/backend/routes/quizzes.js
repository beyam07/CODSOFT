const express = require("express");
const Quiz = require("../models/Quiz");
const Attempt = require("../models/Attempt");
const { protect, optionalAuth } = require("../middleware/auth");

const router = express.Router();

// Strip correct answers from a quiz so takers can't see them via the network tab
function toPublicQuiz(quiz) {
  const obj = quiz.toObject ? quiz.toObject() : quiz;
  return {
    ...obj,
    questions: obj.questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
    })),
  };
}

// @route  GET /api/quizzes
// @desc   List quizzes. Query params: q, category, page, limit
router.get("/", async (req, res) => {
  try {
    const { q, category, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (category) filter.category = { $regex: category, $options: "i" };
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ];
    }

    const pageNum = Math.max(parseInt(page), 1);
    const limitNum = Math.min(parseInt(limit) || 12, 50);

    const [quizzes, total] = await Promise.all([
      Quiz.find(filter)
        .select("title description category creator questions createdAt")
        .populate("creator", "name")
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Quiz.countDocuments(filter),
    ]);

    // Add question count without exposing answers on the listing page
    const summarized = quizzes.map((quiz) => ({
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      category: quiz.category,
      creator: quiz.creator,
      questionCount: quiz.questions.length,
      createdAt: quiz.createdAt,
    }));

    res.json({ quizzes: summarized, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/quizzes/mine  (creator's own quizzes)
router.get("/mine", protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ creator: req.user._id }).sort({ createdAt: -1 });
    const summarized = quizzes.map((quiz) => ({
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      category: quiz.category,
      questionCount: quiz.questions.length,
      createdAt: quiz.createdAt,
    }));
    res.json({ quizzes: summarized });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/quizzes/:id  (for taking a quiz — correct answers hidden unless you're the creator)
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate("creator", "name");
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    const isOwner = req.user && quiz.creator._id.toString() === req.user._id.toString();
    res.json({ quiz: isOwner ? quiz : toPublicQuiz(quiz), isOwner });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  POST /api/quizzes  (create a new quiz)
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, category, questions } = req.body;

    if (!title || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: "Title and at least one question are required" });
    }

    for (const q of questions) {
      if (!q.questionText || !Array.isArray(q.options) || q.options.length < 2) {
        return res.status(400).json({ message: "Each question needs text and at least 2 options" });
      }
      if (
        typeof q.correctOptionIndex !== "number" ||
        q.correctOptionIndex < 0 ||
        q.correctOptionIndex >= q.options.length
      ) {
        return res.status(400).json({ message: "Each question needs a valid correct answer selected" });
      }
    }

    const quiz = await Quiz.create({
      title,
      description,
      category,
      creator: req.user._id,
      questions,
    });

    res.status(201).json({ quiz });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  PUT /api/quizzes/:id  (creator edits their quiz)
router.put("/:id", protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (quiz.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this quiz" });
    }

    const { title, description, category, questions } = req.body;
    if (title !== undefined) quiz.title = title;
    if (description !== undefined) quiz.description = description;
    if (category !== undefined) quiz.category = category;
    if (questions !== undefined) quiz.questions = questions;

    await quiz.save();
    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  DELETE /api/quizzes/:id  (creator deletes their quiz)
router.delete("/:id", protect, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (quiz.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this quiz" });
    }
    await Attempt.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();
    res.json({ message: "Quiz deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  POST /api/quizzes/:id/submit  (take the quiz and get immediate feedback)
router.post("/:id/submit", protect, async (req, res) => {
  try {
    const { answers } = req.body; // array of selected option indices, in question order
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return res.status(400).json({ message: "Please answer every question before submitting" });
    }

    let score = 0;
    const results = quiz.questions.map((q, i) => {
      const correct = q.correctOptionIndex === answers[i];
      if (correct) score += 1;
      return {
        questionText: q.questionText,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        selectedOptionIndex: answers[i],
        correct,
      };
    });

    const attempt = await Attempt.create({
      quiz: quiz._id,
      user: req.user._id,
      answers,
      score,
      total: quiz.questions.length,
    });

    res.json({ attemptId: attempt._id, score, total: quiz.questions.length, results });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
