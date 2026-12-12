import express from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";
import * as controller from "../controllers/disclosureController.js";
import DisclosureRequest from "../models/DisclosureRequest.js";
import Complaint from "../models/Complaint.js";
import AuditLog from "../models/AuditLog.js";

const router = express.Router();

router.use(authenticate);

const safe = fn => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.post("/request",
  authorize("counsellor"),
  safe(controller.requestDisclosure));

router.get("/student",
  authorize("student"),
  safe(controller.studentRequests));

router.patch("/student/:id",
  authorize("student"),
  safe(controller.giveConsent));

router.get("/admin",
  authorize("admin"),
  safe(controller.adminRequests));

router.patch("/admin/:id",
  authorize("admin"),
  safe(controller.reviewDisclosure));

router.get("/counsellor",
  authorize("counsellor"),
  safe(controller.counsellorRequests));

router.get("/identity/:id",
  authorize("counsellor"),
  safe(controller.viewIdentity));
  router.patch("/revoke/:id",
  authorize("student"),
  safe(async (req, res) => {
    const complaints = await Complaint.find({
      studentId: req.user._id
    }).select("_id");

    const request = await DisclosureRequest.findOneAndUpdate({
      _id: req.params.id,
      complaintId: {
        $in: complaints.map(c => c._id)
      },
      consent: "granted"
    }, {
      consent: "denied",
      status: "rejected",
      expiresAt: new Date()
    });

    if (!request)
      return res.status(404).json({
        message: "Consent not found"
      });

    await AuditLog.create({
      actorId: req.user._id,
      action: "CONSENT_REVOKED",
      resourceId: request._id.toString()
    });

    res.json({ message: "Consent revoked" });
  })
);

export default router;