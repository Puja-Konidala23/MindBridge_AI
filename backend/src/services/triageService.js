import Complaint from "../models/Complaint.js";
import Department from "../models/Department.js";
import { analyzeComplaint } from "./aiService.js";
import groupingService from "./groupingService.js";
import { notifyAdmins } from "./notificationService.js";

export default async function triageComplaint(complaint) {
  let result;

  try {
    result = await analyzeComplaint(
      complaint.title,
      complaint.description
    );

    let department = await Department.findOne({
      name: result.department,
      isActive: true
    });

    const departmentMissing = !department;

    if (!department) {
      department = await Department.findOne({
        name: "Student Affairs",
        isActive: true
      });
    }

    const deadlines = {
      critical: 0,
      high: 4,
      medium: 24,
      low: 72
    };

    const validUrgency = Object.hasOwn(
      deadlines,
      result.urgency
    );

    const urgency = validUrgency
      ? result.urgency
      : "high";

    const isCritical =
      urgency === "critical" ||
      result.safetyFlag === true;

    const requiresReview = Boolean(
      result.possiblePII ||
      result.moderationRequired ||
      result.humanReviewRecommended ||
      result.misuseSuspected ||
      result.uncertain !== false ||
      result.aiEngine === "Hybrid NLP Fallback" ||
      isCritical ||
      departmentMissing ||
      !department ||
      !validUrgency
    );

    const finalUrgency = isCritical
      ? "critical"
      : urgency;

    const priorityScore = isCritical
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            Number(result.priorityScore) || 0
          )
        );

    await Complaint.findByIdAndUpdate(
      complaint._id,
      {
        category: result.category,
        sentiment: result.sentiment,

        urgency: finalUrgency,
        priorityScore,

        aiConfidence: result.confidence,

        suggestedDepartment:
          result.department || department?.name,

        departmentId: department?._id || null,

        recommendedAction:
          result.recommendedAction ||
          "Manual assessment recommended.",

        possiblePII: Boolean(result.possiblePII),

        abuseDetected: Boolean(result.abuseDetected),

        misuseSuspected:
          Boolean(result.misuseSuspected),

        abuseType: result.abuseType || "",

        abuseExplanation:
          result.abuseExplanation || "",

        humanReviewRecommended: requiresReview,

        aiEngine: result.aiEngine || "NLP",

        semanticScore: result.semanticScore ?? null,

        aiUncertain: result.uncertain ?? true,

        aiStatus: "completed",

        moderationRequired: requiresReview,

        moderationStatus: requiresReview
          ? "pending"
          : "approved",

        deadline: isCritical
          ? new Date()
          : new Date(
              new Date(complaint.createdAt).getTime() +
              deadlines[finalUrgency] * 3600000
            )
      },
      {
        runValidators: true
      }
    );

    if (isCritical) {

      await notifyAdmins({
        title: "Critical Safety Alert",

        message:
          "Immediate confidential human assessment required. " +
          "Open the complaint review panel.",

        type: "critical",

        resourceId: complaint.complaintId

      }).catch(console.error);

    } else if (requiresReview) {

      await notifyAdmins({
        title: "Complaint Review Required",

        message:
          "AI identified a complaint requiring human verification.",

        type: "warning",

        resourceId: complaint.complaintId

      }).catch(console.error);
    }

  } catch (error) {

    await Complaint.findByIdAndUpdate(
      complaint._id,
      {
        aiStatus: "failed",

        moderationStatus: "pending",

        moderationRequired: true,

        humanReviewRecommended: true,

        aiUncertain: true,

        recommendedAction:
          "Prompt manual triage and safety assessment required."
      }
    );

    await notifyAdmins({
      title: "AI Analysis Failed",

      message:
        "A complaint requires prompt manual safety assessment.",

      type: "warning",

      resourceId: complaint.complaintId

    }).catch(console.error);

    console.error("AI error:", error.message);

    return;
  }

  try {

    const updated = await Complaint.findById(
      complaint._id
    );

    if (!updated) return;

    if (updated.moderationStatus === "approved") {

      await groupingService(updated._id);

      console.log(
        `AI ROUTED: ${updated.complaintId} -> ${result.department}`
      );

    } else {

      console.log(
        `HUMAN REVIEW REQUIRED: ${updated.complaintId}`
      );
    }

  } catch (error) {

    console.error("Routing failed:", error.message);

    await notifyAdmins({
      title: "Routing Failed",

      message:
        "An analyzed complaint requires routing recovery.",

      type: "warning",

      resourceId: complaint.complaintId

    }).catch(console.error);
  }
}