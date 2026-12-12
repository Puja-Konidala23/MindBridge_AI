import express from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import Complaint from "../models/Complaint.js";
import ComplaintMessage from "../models/ComplaintMessage.js";
import privacyGuard from "../utils/privacyGuard.js";
import { notifyUser } from "../services/notificationService.js";
import { z } from "zod";

const router = express.Router();

router.use(authenticate);

async function findComplaint(req) {
  if (req.user.role === "student") {
    return Complaint.findOne({
      _id: req.params.id,
      studentId: req.user._id
    }).select("+studentId");
  }

  if (
    req.user.role === "counsellor" &&
    req.user.departmentId
  ) {
    return Complaint.findOne({
      _id: req.params.id,
      departmentId: req.user.departmentId,
      moderationStatus: "approved"
    }).select("+studentId");
  }

  return null;
}

router.get("/:id",
  authorize("student", "counsellor"),
  async (req, res) => {
    try {
      const complaint = await findComplaint(req);

      if (!complaint)
        return res.status(404).json({
          message: "Complaint not found"
        });

      const messages = await ComplaintMessage.find({
        complaintId: complaint._id,
        $or: [
          { moderationStatus: "approved" },
          { senderRole: req.user.role }
        ]
      }).sort({ createdAt: 1 });

      res.json(messages);

    } catch {
      res.status(400).json({
        message: "Unable to load messages"
      });
    }
  }
);

router.post("/:id",
  authorize("student", "counsellor"),
  async (req, res) => {
    try {
      const complaint = await findComplaint(req);

      if (!complaint)
        return res.status(404).json({
          message: "Complaint not found"
        });

      const data = z.object({
        message: z.string().trim().min(2).max(2000)
      }).parse(req.body);

      const message = await ComplaintMessage.create({
        complaintId: complaint._id,
        senderRole: req.user.role,
        message: privacyGuard(data.message),
        moderationStatus: req.user.role === "student"
          ? "pending"
          : "approved"
      });

      if (req.user.role === "counsellor") {
        await notifyUser(complaint.studentId, {
          title: "New Counsellor Message",
          message: "You have a new complaint response.",
          type: "info"
        }).catch(console.error);
      }

      res.status(201).json(message);

    } catch {
      res.status(400).json({
        message: "Unable to send message"
      });
    }
  }
);

export default router;