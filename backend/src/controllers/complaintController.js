import crypto from "crypto";
import { z } from "zod";
import Complaint from "../models/Complaint.js";
import privacyGuard from "../utils/privacyGuard.js";
import triageComplaint from "../services/triageService.js";


const schema = z.object({
  title: z.string().trim().min(5).max(150),
  description: z.string().trim().min(20).max(5000),
  location: z.string().trim().max(150).optional()
});

export const createComplaint = async (req, res) => {
  try {
    const data = schema.parse(req.body);

    const complaint = await Complaint.create({
      studentId: req.user._id,
      complaintId: `MB-${crypto.randomBytes(8)
        .toString("hex").toUpperCase()}`,
      title: privacyGuard(data.title),
      description: privacyGuard(data.description),
      location: privacyGuard(data.location || ""),
      anonymous: true,
      moderationRequired: true,
      aiStatus: "pending"
    });
    await triageComplaint(complaint);

const analyzed = await Complaint.findById(
  complaint._id
);

return res.status(201).json({
  message: analyzed.status === "assigned"
    ? "AI analyzed and routed your complaint successfully"
    : "Complaint submitted for confidential review",
  complaintId: analyzed.complaintId,
  category: analyzed.category,
  sentiment: analyzed.sentiment,
  urgency: analyzed.urgency,
  priorityScore: analyzed.priorityScore,
  department: analyzed.suggestedDepartment,
  status: analyzed.status
});

  } catch (error) {
    res.status(error instanceof z.ZodError ? 400 : 500).json({
      message: error instanceof z.ZodError
        ? "Please provide valid complaint details"
        : "Unable to submit complaint"
    });
  }
};

export const myComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      studentId: req.user._id
    })
      .populate("departmentId", "name")
      .sort({ createdAt: -1 });

    res.json(complaints);

  } catch (error) {
    res.status(500).json({
      message: "Unable to load complaints"
    });
  }
};

export const getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findOne({
      complaintId: req.params.id,
      studentId: req.user._id
    });

    if (!complaint)
      return res.status(404).json({
        message: "Complaint not found"
      });

    res.json(complaint);

  } catch {
    res.status(500).json({
      message: "Unable to retrieve complaint"
    });
  }
};

export const submitFeedback = async (req, res) => {
  try {
    const data = z.object({
      rating: z.number().int().min(1).max(5),
      comment: z.string().max(1000).optional()
    }).parse(req.body);

    const complaint = await Complaint.findOneAndUpdate({
      complaintId: req.params.id,
      studentId: req.user._id,
      status: "resolved"
    }, {
      feedback: {
        rating: data.rating,
        comment: privacyGuard(data.comment || "")
      }
    }, { new: true });

    if (!complaint)
      return res.status(404).json({
        message: "Resolved complaint not found"
      });

    res.json({ message: "Feedback submitted" });

  } catch {
    res.status(400).json({
      message: "Unable to submit feedback"
    });
  }
};