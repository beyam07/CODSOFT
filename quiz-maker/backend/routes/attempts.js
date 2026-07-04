const express = require("express");
const Attempt = require("../models/Attempt");
const { protect } = require("../middleware/auth");

const router = express.Router();

// @route  GET /api/attempts/mine  (candidate's past quiz attempts)
router.get("/mine", protect, async (req, res) => {
  try {
    const attempts = await Attempt.find({ user: req.user._id })
      .populate("quiz", "title category")
      .sort({ createdAt: -1 });
    res.json({ attempts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
