const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => arr.length >= 2 && arr.length <= 6,
        message: "Each question needs between 2 and 6 options",
      },
    },
    correctOptionIndex: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "General" },
    creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    questions: {
      type: [questionSchema],
      required: true,
      validate: {
        validator: (arr) => arr.length >= 1,
        message: "A quiz needs at least one question",
      },
    },
  },
  { timestamps: true }
);

quizSchema.index({ title: "text", description: "text", category: "text" });

module.exports = mongoose.model("Quiz", quizSchema);
