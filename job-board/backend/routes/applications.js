const express = require("express");
const path = require("path");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const { protect, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");
const { sendEmail } = require("../utils/email");

const router = express.Router();

// @route  POST /api/applications/:jobId  (candidate applies with resume upload)
router.post(
  "/:jobId",
  protect,
  requireRole("candidate"),
  upload.single("resume"),
  async (req, res) => {
    try {
      const job = await Job.findById(req.params.jobId).populate("employer", "name email");
      if (!job) return res.status(404).json({ message: "Job not found" });

      let resumeUrl;
      if (req.file) {
        resumeUrl = `/uploads/resumes/${req.file.filename}`;
        // Save as candidate's default resume for future applications
        req.user.resumeUrl = resumeUrl;
        await req.user.save();
      } else if (req.user.resumeUrl) {
        // Allow re-using a previously uploaded resume
        resumeUrl = req.user.resumeUrl;
      } else {
        return res.status(400).json({ message: "A resume file is required" });
      }

      const application = await Application.create({
        job: job._id,
        candidate: req.user._id,
        coverLetter: req.body.coverLetter,
        resumeUrl,
      });

      // Email confirmation to candidate
      sendEmail({
        to: req.user.email,
        subject: `Application submitted: ${job.title}`,
        html: `<p>Hi ${req.user.name},</p>
               <p>Your application for <strong>${job.title}</strong> at <strong>${job.companyName}</strong> has been submitted successfully.</p>
               <p>We'll notify you by email when there's an update on your application status.</p>`,
      });

      // Notify employer of a new applicant
      if (job.employer?.email) {
        sendEmail({
          to: job.employer.email,
          subject: `New applicant for ${job.title}`,
          html: `<p>Hi ${job.employer.name},</p>
                 <p><strong>${req.user.name}</strong> just applied for <strong>${job.title}</strong>.</p>
                 <p>Log in to your employer dashboard to review the application.</p>`,
        });
      }

      res.status(201).json({ application });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(400).json({ message: "You have already applied to this job" });
      }
      res.status(500).json({ message: err.message });
    }
  }
);

// @route  GET /api/applications/mine  (candidate views their applications)
router.get("/mine", protect, requireRole("candidate"), async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate("job", "title companyName location jobType")
      .sort({ createdAt: -1 });
    res.json({ applications });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  PUT /api/applications/:id/status  (employer updates application status)
router.put("/:id/status", protect, requireRole("employer"), async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Submitted", "Under Review", "Interview", "Rejected", "Hired"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const application = await Application.findById(req.params.id)
      .populate("job")
      .populate("candidate", "name email");
    if (!application) return res.status(404).json({ message: "Application not found" });

    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You do not own this job posting" });
    }

    application.status = status;
    await application.save();

    sendEmail({
      to: application.candidate.email,
      subject: `Update on your application: ${application.job.title}`,
      html: `<p>Hi ${application.candidate.name},</p>
             <p>Your application status for <strong>${application.job.title}</strong> has been updated to:</p>
             <p style="font-size:18px"><strong>${status}</strong></p>`,
    });

    res.json({ application });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
