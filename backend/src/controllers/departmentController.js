import ComplaintGroup from "../models/ComplaintGroup.js";
import Complaint from "../models/Complaint.js";
import AuditLog from "../models/AuditLog.js";
import privacyGuard from "../utils/privacyGuard.js";
import { z } from "zod";

import {
  notifyUser,
  notifyAdmins
} from "../services/notificationService.js";
import mongoose from "mongoose";
import Department from "../models/Department.js";
import DisclosureRequest from "../models/DisclosureRequest.js";
import { notifyDepartment } from "../services/notificationService.js";

export const getGroups = async (req, res) => {
  try {
    const groups = await ComplaintGroup.find({
      departmentId: req.user.departmentId,
      affectedStudents: { $gt: 0 }
    })
      .select("-complaints")
      .sort({ priorityScore: -1, createdAt: 1 });

    res.json(groups);

  } catch (error) {
    res.status(500).json({
      message: "Unable to load complaints"
    });
  }
};

export const getGroupDetails = async (req, res) => {
  try {
    const group = await ComplaintGroup.findOne({
      _id: req.params.id,
      departmentId: req.user.departmentId
    });

    if (!group) {
      return res.status(404).json({
        message: "Group not found"
      });
    }

    const complaints = await Complaint.find({
      _id: { $in: group.complaints },
      departmentId: req.user.departmentId,
      moderationStatus: "approved"
    }).select(
          "complaintId title description location category urgency status createdAt abuseDetected misuseSuspected abuseType abuseExplanation humanReviewRecommended aiEngine semanticScore aiUncertain"

    );

    res.json({
      group: {
        groupId: group.groupId,
        title: group.title,
        status: group.status,
        affectedStudents: group.affectedStudents,
        urgency: group.urgency
      },
      complaints
    });

  } catch (error) {
    res.status(400).json({
      message: "Unable to retrieve group"
    });
  }
};

export const updateGroup = async (req, res) => {
  try {
    const data = z.object({
      status: z.enum([
        "in-progress",
        "resolved",
        "escalated"
      ]),
      note: z.string().trim().min(5).max(2000)
    }).parse(req.body);

    const group = await ComplaintGroup.findOne({
      _id: req.params.id,
      departmentId: req.user.departmentId,
      status: { $ne: "resolved" }
    });

    if (!group) {
      return res.status(404).json({
        message: "Active group not found"
      });
    }

    const note = privacyGuard(data.note);

    group.status = data.status;

    group.notes.push({
      text: note,
      createdAt: new Date()
    });

    const update = {
      status: data.status
    };

    if (data.status === "resolved") {
      group.resolution = note;
      group.resolvedAt = new Date();
      update.resolvedAt = new Date();
    }

    if (data.status === "escalated") {
      group.escalationReason = note;
      group.priorityScore = 100;
      update.priorityScore = 100;
    }

    await group.save();

    const memberFilter = {
      _id: { $in: group.complaints },
      departmentId: req.user.departmentId,
      moderationStatus: "approved"
    };

    await Complaint.updateMany(memberFilter, update);

    await AuditLog.create({
      actorId: req.user._id,
      action: `GROUP_${data.status.toUpperCase()}`,
      resourceId: group.groupId
    });

    const members = await Complaint.find(
      memberFilter
    ).select("+studentId");

    const studentIds = [
      ...new Set(
        members.map(c => c.studentId.toString())
      )
    ];

    await Promise.all(
      studentIds.map(id => notifyUser(id, {
        title: "Complaint Status Updated",
        message: `Your complaint status is now ${data.status}.`,
        type: data.status === "resolved"
          ? "success"
          : "info"
      }))
    ).catch(console.error);

    if (data.status === "escalated") {
      await notifyAdmins({
        title: "Department Escalation",
        message: `${group.groupId} requires administrative review.`,
        type: "warning",
        resourceId: group.groupId
      }).catch(console.error);
    }

    res.json({
      message: "Complaint status updated"
    });

  } catch (error) {
    console.error(error.message);

    res.status(400).json({
      message: "Unable to update complaint"
    });
  }
};
export const availableDepartments = async (req, res) => {
  try {
    const departments = await Department.find({
      _id: { $ne: req.user.departmentId },
      isActive: true
    }).select("name");

    res.json(departments);

  } catch {
    res.status(500).json({
      message: "Unable to load departments"
    });
  }
};

export const transferGroup = async (req, res) => {
  const session = await mongoose.startSession();

  let group;
  let target;

  try {
    const data = z.object({
      departmentId: z.string().regex(/^[a-f\d]{24}$/i),
      reason: z.string().trim().min(10).max(1000)
    }).parse(req.body);

    await session.withTransaction(async () => {
      group = await ComplaintGroup.findOne({
        _id: req.params.id,
        departmentId: req.user.departmentId,
        status: { $ne: "resolved" }
      }).session(session);

      if (!group)
        throw new Error("Complaint group not found");

      target = await Department.findOne({
        _id: data.departmentId,
        isActive: true
      }).session(session);

      if (!target)
        throw new Error("Department not found");

      if (target._id.equals(group.departmentId))
        throw new Error("Select another department");

      group.transferHistory.push({
        fromDepartment: group.departmentId,
        toDepartment: target._id,
        reason: privacyGuard(data.reason)
      });

      group.departmentId = target._id;

      if (group.status !== "escalated") {
        group.status = "assigned";
      }

      await group.save({ session });

      await Complaint.updateMany({
        _id: { $in: group.complaints }
      }, {
        departmentId: target._id,
        suggestedDepartment: target.name,
        status: group.status
      }, { session });

      await DisclosureRequest.updateMany({
        complaintId: { $in: group.complaints },
        status: { $in: ["pending", "approved"] }
      }, {
        status: "rejected",
        expiresAt: new Date()
      }, { session });

      await AuditLog.create([{
        actorId: req.user._id,
        action: "DEPARTMENT_TRANSFER",
        resourceId: group.groupId,
        reason: privacyGuard(data.reason)
      }], { session });
    });

    await notifyDepartment(target._id, {
      title: "Transferred Complaint",
      message: `${group.groupId} has been transferred to your department.`,
      type: "info",
      resourceId: group.groupId
    }).catch(console.error);

    res.json({
      message: `Successfully transferred to ${target.name}`
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  } finally {
    await session.endSession();
  }
};