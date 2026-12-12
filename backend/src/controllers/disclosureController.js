
import DisclosureRequest from "../models/DisclosureRequest.js";
import Complaint from "../models/Complaint.js";
import StudentIdentity from "../models/StudentIdentity.js";
import AuditLog from "../models/AuditLog.js";

import {
  notifyUser,
  notifyAdmins
} from "../services/notificationService.js";

import { z } from "zod";

// ==========================================
// 1. COUNSELLOR REQUESTS IDENTITY DISCLOSURE
// ==========================================

export const requestDisclosure = async (req, res) => {
  try {
    const data = z.object({
      complaintId: z.string().regex(/^[a-f\d]{24}$/i),
      reason: z.string().trim().min(20).max(1000)
    }).parse(req.body);

    if (!req.user.departmentId) {
      return res.status(403).json({
        message: "Department access required"
      });
    }

    const complaint = await Complaint.findOne({
      _id: data.complaintId,
      departmentId: req.user.departmentId,
      moderationStatus: "approved"
    }).select("+studentId");

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found"
      });
    }

    // Prevent duplicate pending or approved requests
    const existing = await DisclosureRequest.findOne({
      complaintId: complaint._id,
      requestedBy: req.user._id,
      status: { $in: ["pending", "approved"] }
    });

    if (existing) {
      return res.status(409).json({
        message: "A disclosure request already exists"
      });
    }

    const request = await DisclosureRequest.create({
      complaintId: complaint._id,
      requestedBy: req.user._id,
      reason: data.reason
    });

    // Notify admins
    await notifyAdmins({
      title: "Identity Disclosure Request",
      message: "A counsellor requested identity access. Review the complaint evidence before making a decision.",
      type: "warning",
      resourceId: request._id.toString()
    }).catch(console.error);

    res.status(201).json({
      message: "Identity disclosure request submitted",
      id: request._id
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// ==========================================
// 2. STUDENT VIEWS DISCLOSURE REQUESTS
// ==========================================

export const studentRequests = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      studentId: req.user._id
    }).select("_id");

    const requests = await DisclosureRequest.find({
      complaintId: { $in: complaints.map(c => c._id) }
    })
      .select("reason consent status complaintId createdAt")
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {
    res.status(500).json({
      message: "Unable to load requests"
    });
  }
};

// ==========================================
// 3. STUDENT GRANTS OR DENIES CONSENT
// ==========================================

export const giveConsent = async (req, res) => {
  try {
    const { consent } = z.object({
      consent: z.enum(["granted", "denied"])
    }).parse(req.body);

    const complaints = await Complaint.find({
      studentId: req.user._id
    }).select("_id");

    const request = await DisclosureRequest.findOneAndUpdate({
      _id: req.params.id,
      complaintId: { $in: complaints.map(c => c._id) },
      consent: "pending",
      status: "pending"
    }, {
      consent,
      ...(consent === "denied"
        ? { status: "rejected" }
        : {})
    }, {
      new: true
    });

    if (!request) {
      return res.status(404).json({
        message: "Request not found"
      });
    }

    await AuditLog.create({
      actorId: req.user._id,
      action: `CONSENT_${consent.toUpperCase()}`,
      resourceId: request._id.toString()
    });

    await notifyAdmins({
      title: "Disclosure Consent Updated",
      message: `A student has ${consent} consent.`,
      type: "info"
    }).catch(console.error);

    res.json({
      message: "Consent recorded"
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// ==========================================
// 4. ADMIN VIEWS ALL DISCLOSURE REQUESTS
// ==========================================

export const adminRequests = async (req, res) => {
  try {
    const requests = await DisclosureRequest.find()
      .populate("requestedBy", "email departmentId")
      .populate(
        "complaintId",
        "complaintId title description category urgency abuseDetected"
      )
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {
    res.status(500).json({
      message: "Unable to load requests"
    });
  }
};

// ==========================================
// 5. ADMIN APPROVES OR REJECTS DISCLOSURE
// ==========================================

export const reviewDisclosure = async (req, res) => {
  try {
    const data = z.object({
      status: z.enum(["approved", "rejected"]),
      reason: z.string().trim().min(15).max(1000)
    }).parse(req.body);

    const request = await DisclosureRequest.findOne({
      _id: req.params.id,
      status: "pending"
    });

    if (!request) {
      return res.status(404).json({
        message: "Pending request not found"
      });
    }

    // Verify complaint exists before approval
    if (data.status === "approved") {
      const complaint = await Complaint.findById(
        request.complaintId
      );

      if (!complaint) {
        return res.status(404).json({
          message: "Complaint not found"
        });
      }

      if (complaint.moderationStatus !== "approved") {
        return res.status(403).json({
          message: "Complaint must be approved before identity disclosure"
        });
      }
    }

    const updated = await DisclosureRequest.findOneAndUpdate({
      _id: request._id,
      status: "pending"
    }, {
      status: data.status,
      reviewedBy: req.user._id,
      expiresAt: data.status === "approved"
        ? new Date(Date.now() + 3600000)
        : null
    }, {
      new: true
    });

    if (!updated) {
      return res.status(409).json({
        message: "Request already reviewed"
      });
    }

    await AuditLog.create({
      actorId: req.user._id,
      action: `DISCLOSURE_${data.status.toUpperCase()}`,
      resourceId: request._id.toString(),
      reason: data.reason
    });

    await notifyUser(request.requestedBy, {
      title: "Identity Disclosure Decision",
      message: data.status === "approved"
        ? "Admin authorized limited identity access."
        : "Admin rejected your disclosure request.",
      type: data.status === "approved"
        ? "success"
        : "warning"
    }).catch(console.error);

    res.json({
      message: `Identity request ${data.status}`
    });

  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
};

// ==========================================
// 6. COUNSELLOR VIEWS STUDENT IDENTITY
// ==========================================

export const viewIdentity = async (req, res) => {
  try {
    const request = await DisclosureRequest.findOne({
      _id: req.params.id,
      requestedBy: req.user._id,
      status: "approved",
      reviewedBy: { $ne: null },
      expiresAt: { $gt: new Date() }
    });

    if (!request) {
      return res.status(403).json({
        message: "Identity access is not approved or has expired"
      });
    }

    if (!req.user.departmentId) {
      return res.status(403).json({
        message: "Department access denied"
      });
    }

    const complaint = await Complaint.findOne({
      _id: request.complaintId,
      departmentId: req.user.departmentId,
      moderationStatus: "approved"
    }).select("+studentId");

    if (!complaint) {
      return res.status(403).json({
        message: "Complaint access denied"
      });
    }

    const identity = await StudentIdentity.findOne({
      userId: complaint.studentId
    }).select("fullName collegeEmail -_id");

    if (!identity) {
      return res.status(404).json({
        message: "Student identity record not found"
      });
    }

    // Record identity access
    await AuditLog.create({
      actorId: req.user._id,
      action: "IDENTITY_ACCESSED",
      resourceId: request._id.toString(),
      reason: request.reason
    });

    res.set("Cache-Control", "no-store");

    res.json({
      fullName: identity.fullName,
      collegeEmail: identity.collegeEmail,
      complaintId: complaint.complaintId,
      expiresAt: request.expiresAt
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to retrieve student identity"
    });
  }
};

// ==========================================
// 7. COUNSELLOR VIEWS THEIR DISCLOSURE REQUESTS
// ==========================================

export const counsellorRequests = async (req, res) => {
  try {
    const requests = await DisclosureRequest.find({
      requestedBy: req.user._id
    })
      .populate("complaintId", "complaintId title category")
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch {
    res.status(500).json({
      message: "Unable to load disclosure requests"
    });
  }
};
