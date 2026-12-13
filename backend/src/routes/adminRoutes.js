import express from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";

import {
  pendingStudents,
  verifyStudent,
  viewCollegeId
} from "../controllers/adminController.js";
import {
  pendingModeration,
  moderateComplaint,
  getDepartments
} from "../controllers/moderationController.js";
import {
  createCounsellor,
  getCounsellors
} from "../controllers/staffController.js";
import AuditLog from "../models/AuditLog.js";
import ComplaintMessage from "../models/ComplaintMessage.js";
import Complaint from "../models/Complaint.js";
import privacyGuard from "../utils/privacyGuard.js";
import { notifyDepartment } from "../services/notificationService.js";
import ComplaintGroup from "../models/ComplaintGroup.js";

const router = express.Router();

router.use(authenticate, authorize("admin"));

router.get("/students/pending", pendingStudents);

router.patch("/students/:id/verify", verifyStudent);

router.get("/students/:id/college-id", viewCollegeId);
router.get("/moderation", pendingModeration);

router.patch("/moderation/:id", moderateComplaint);

router.get("/departments", getDepartments);
router.post("/counsellors", createCounsellor);
router.get("/counsellors", getCounsellors);
router.get("/audit-logs", async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(200)
      .populate("actorId", "role");

    res.json(logs);

  } catch {
    res.status(500).json({
      message: "Unable to load audit logs"
    });
  }
});
router.get("/messages/pending", async (req, res) => {
  res.json(await ComplaintMessage.find({
    moderationStatus: "pending"
  }).sort({ createdAt: 1 }));
});

router.patch("/messages/:id/approve", async (req, res) => {
  try {
    const text = req.body.message;

    if (
      typeof text !== "string" ||
      text.trim().length < 2 ||
      text.length > 2000
    ) {
      return res.status(400).json({
        message: "Invalid message"
      });
    }

    const message = await ComplaintMessage.findOneAndUpdate({
      _id: req.params.id,
      moderationStatus: "pending"
    }, {
      message: privacyGuard(text),
      moderationStatus: "approved"
    }, { new: true });

    if (!message)
      return res.status(404).json({
        message: "Message not found"
      });

    const complaint = await Complaint.findById(
      message.complaintId
    );

    if (complaint?.departmentId &&
        complaint.moderationStatus === "approved") {
      await notifyDepartment(complaint.departmentId, {
        title: "New Anonymous Reply",
        message: "A student has responded to a complaint.",
        type: "info"
      }).catch(console.error);
    }

    await AuditLog.create({
      actorId: req.user._id,
      action: "MESSAGE_MODERATED",
      resourceId: message._id.toString()
    });

    res.json({ message: "Approved" });

  } catch {
    res.status(400).json({
      message: "Approval failed"
    });
  }
});
router.get("/complaint-reference/:reference", async (req, res) => {
  try {
    const reference = req.params.reference;

    const group = await ComplaintGroup.findOne({
      groupId: reference
    })
      .select("groupId title summary category departmentId complaints affectedStudents urgency priorityScore status deadline escalationReason")
      .populate("departmentId", "name")
      .lean();

    if (group) {
      const complaints = await Complaint.find({
        _id: { $in: group.complaints },
        moderationStatus: "approved"
      }).select(
        "complaintId title description category urgency status"
      );

      delete group.complaints;

      return res.json({ group, complaints });
    }

    const complaint = await Complaint.findOne({
      complaintId: reference
    }).select(
      "complaintId title description category urgency status moderationStatus"
    );

    if (complaint) {
      return res.json({
        group: null,
        complaints: [complaint]
      });
    }

    res.status(404).json({
      message: "Complaint reference not found"
    });

  } catch {
    res.status(500).json({
      message: "Unable to retrieve complaint"
    });
  }
});
export default router;