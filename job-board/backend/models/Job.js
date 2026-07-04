const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    companyName: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship", "Remote"],
      default: "Full-time",
    },
    category: { type: String, trim: true, default: "General" },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    description: { type: String, required: true },
    requirements: { type: String },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Basic text index to support search functionality
jobSchema.index({ title: "text", description: "text", companyName: "text", location: "text" });

module.exports = mongoose.model("Job", jobSchema);
