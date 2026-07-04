const express = require("express");
const Job = require("../models/Job");
const Application = require("../models/Application");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

// @route  GET /api/jobs
// @desc   List/search jobs. Query params: q, location, jobType, category, featured, page, limit
router.get("/", async (req, res) => {
  try {
    const { q, location, jobType, category, featured, page = 1, limit = 10 } = req.query;

    const filter = { isActive: true };
    if (location) filter.location = { $regex: location, $options: "i" };
    if (jobType) filter.jobType = jobType;
    if (category) filter.category = { $regex: category, $options: "i" };
    if (featured) filter.featured = featured === "true";

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { companyName: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } },
      ];
    }

    const pageNum = Math.max(parseInt(page), 1);
    const limitNum = Math.min(parseInt(limit) || 10, 50);

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Job.countDocuments(filter),
    ]);

    res.json({
      jobs,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/jobs/mine  (employer's own postings)
router.get("/mine", protect, requireRole("employer"), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/jobs/:id
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("employer", "name companyName companyWebsite");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json({ job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  POST /api/jobs  (employer creates a job posting)
router.post("/", protect, requireRole("employer"), async (req, res) => {
  try {
    const {
      title,
      companyName,
      location,
      jobType,
      category,
      salaryMin,
      salaryMax,
      description,
      requirements,
      featured,
    } = req.body;

    if (!title || !location || !description) {
      return res.status(400).json({ message: "Title, location, and description are required" });
    }

    const job = await Job.create({
      employer: req.user._id,
      title,
      companyName: companyName || req.user.companyName || req.user.name,
      location,
      jobType,
      category,
      salaryMin,
      salaryMax,
      description,
      requirements,
      featured: !!featured,
    });

    res.status(201).json({ job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  PUT /api/jobs/:id  (employer edits own job)
router.put("/:id", protect, requireRole("employer"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this job posting" });
    }

    const fields = [
      "title",
      "companyName",
      "location",
      "jobType",
      "category",
      "salaryMin",
      "salaryMax",
      "description",
      "requirements",
      "featured",
      "isActive",
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) job[f] = req.body[f];
    });

    await job.save();
    res.json({ job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  DELETE /api/jobs/:id  (employer deletes own job)
router.delete("/:id", protect, requireRole("employer"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this job posting" });
    }
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/jobs/:id/applications  (employer views applicants for a job)
router.get("/:id/applications", protect, requireRole("employer"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this job posting" });
    }
    const applications = await Application.find({ job: job._id })
      .populate("candidate", "name email headline skills")
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
