import Complaint from "../models/Complaint.js";
import AuditLog from "../models/AuditLog.js";
import Department from "../models/Department.js";
import groupingService from "../services/groupingService.js";
import privacyGuard from "../utils/privacyGuard.js";

import {
  notifyAdmins,
  notifyDepartment
} from "../services/notificationService.js";

import { z } from "zod";

export const pendingModeration = async (req, res) => {
  try {

    const complaints = await Complaint.find({
      moderationStatus: "pending"
    }).sort({
      priorityScore: -1,
      createdAt: 1
    });

    res.json(complaints);

  } catch {

    res.status(500).json({
      message: "Unable to load moderation queue"
    });

  }
};

export const moderateComplaint = async (req, res) => {
  try {

    const data = z.object({

      title: z.string().min(5).max(150),

      description: z.string().min(20).max(5000),

      location: z.string().max(150).optional(),

      departmentId: z.string().regex(/^[a-f\d]{24}$/i)

    }).parse(req.body);

    const complaint = await Complaint.findOne({
      _id: req.params.id,
      moderationStatus: "pending"
    });

    if (!complaint) {

      return res.status(404).json({
        message: "Pending complaint not found"
      });

    }

    const department = await Department.findOne({
      _id: data.departmentId,
      isActive: true
    });

    if (!department) {

      return res.status(400).json({
        message: "Invalid department"
      });

    }

    const isCritical = complaint.urgency === "critical";

    const updates = {

      title: privacyGuard(data.title),

      description: privacyGuard(data.description),

      location: privacyGuard(data.location || ""),

      departmentId: department._id,

      moderationStatus: "approved",

      moderationRequired: false

    };

    if (complaint.aiStatus !== "completed") {

      updates.aiStatus = "completed";

      updates.urgency = isCritical
        ? "critical"
        : "high";

      updates.priorityScore = isCritical
        ? 100
        : 80;

      updates.recommendedAction =
        "Manual assessment required";

      updates.deadline = isCritical
        ? new Date()
        : new Date(Date.now() + 4 * 3600000);

    }

    if (isCritical) {

      updates.urgency = "critical";
      updates.priorityScore = 100;

      updates.deadline =
        complaint.deadline || new Date();

    }

    const updated = await Complaint.findOneAndUpdate(

      {
        _id: complaint._id,
        moderationStatus: "pending"
      },

      {
        $set: updates
      },

      {
        new: true,
        runValidators: true
      }

    );

    if (!updated) {

      return res.status(409).json({
        message: "Complaint already reviewed"
      });

    }

    try {

      await AuditLog.create({

        actorId: req.user._id,

        action: "COMPLAINT_MODERATION_APPROVED",

        resourceId: updated._id.toString(),

        reason:
          `Human review approved routing to ${department.name}`

      });

    } catch (error) {

      console.error("Audit failure:", error.message);

      await notifyAdmins({
        title: "Audit Recovery Required",
        message: "An approval audit record could not be saved.",
        type: "warning",
        resourceId: updated.complaintId
      }).catch(console.error);

    }

    if (isCritical) {

      await notifyDepartment(department._id, {

        title: "Critical Complaint Assigned",

        message:
          "A critical complaint requires immediate confidential assessment.",

        type: "critical",

        resourceId: updated.complaintId

      }).catch(console.error);

    }

    try {

      const group = await groupingService(updated._id);

      if (!group) {
        throw new Error("Grouping returned no result");
      }

      return res.json({

        message: "Complaint reviewed and grouped",

        groupId: group.groupId

      });

    } catch (error) {

      console.error("Grouping failure:", error.message);

      await notifyAdmins({

        title: "Routing Recovery Required",

        message:
          "An approved complaint requires manual routing verification.",

        type: "warning",

        resourceId: updated.complaintId

      }).catch(console.error);

      return res.json({

        message:
          "Complaint approved. Routing recovery required.",

        routingPending: true

      });

    }

  } catch (error) {

    console.error("Moderation error:", error.message);

    res.status(400).json({
      message: "Moderation failed"
    });

  }
};

export const getDepartments = async (req, res) => {

  try {

    const departments = await Department.find({
      isActive: true
    }).select("name");

    res.json(departments);

  } catch {

    res.status(500).json({
      message: "Unable to load departments"
    });

  }
};