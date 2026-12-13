
import axios from "axios";
import crypto from "crypto";
import Complaint from "../models/Complaint.js";
import ComplaintGroup from "../models/ComplaintGroup.js";
import { notifyDepartment } from "./notificationService.js";

const urgencyRank = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4
};

export default async function groupComplaint(complaintId) {
  const complaint = await Complaint.findById(complaintId);

  if (
    !complaint ||
    complaint.groupId ||
    complaint.aiStatus !== "completed" ||
    complaint.moderationStatus !== "approved" ||
    !complaint.departmentId
  ) return;

  const since = new Date(
    Date.now() - 14 * 24 * 60 * 60 * 1000
  );

  const location = (complaint.location || "")
    .trim()
    .toLowerCase();

  // Never automatically merge sensitive cases
  const canAutoGroup =
    location &&
    !complaint.abuseDetected &&
    complaint.category !== "Harassment" &&
    complaint.category !== "Mental wellbeing" &&
    complaint.urgency !== "critical";

  const groups = canAutoGroup
    ? await ComplaintGroup.find({
        category: complaint.category,
        departmentId: complaint.departmentId,
        location,
        urgency: { $ne: "critical" },
        status: {
          $in: ["pending", "assigned", "in-progress"]
        },
        createdAt: { $gte: since }
      }).limit(100)
    : [];

  let selected = null;
  let similarityScore = 0;

  if (groups.length) {
    try {
      const response = await axios.post(
        `${process.env.AI_SERVICE_URL}/similarity`,
        {
          text: `${complaint.title} ${complaint.description}`,
          candidates: groups.map(group => ({
            id: group._id.toString(),
            text: `${group.title} ${group.summary}`
          }))
        },
        {
  timeout: 120000,
  headers: {
    "X-AI-Key": process.env.AI_API_KEY
  }
}
      );

      const best = response.data.matches?.[0];

      if (best) {
        // Dynamic threshold based on AI engine
        const threshold =
          best.engine === "Multilingual Semantic AI"
            ? 0.85
            : 0.75;

        if (best.score >= threshold) {
          selected = groups.find(
            group => group._id.toString() === best.id
          );

          if (selected) {
            similarityScore = best.score;
          }
        }
      }
    } catch (error) {
      console.log(
        "Similarity unavailable; creating separate group",
        error.message
      );
    }
  }

  // Create a new group if no suitable match exists
  if (!selected) {
    selected = await ComplaintGroup.create({
      groupId: `GRP-${crypto.randomBytes(8)
        .toString("hex").toUpperCase()}`,
      title: complaint.title,
      summary: complaint.description,
      category: complaint.category,
      location,
      departmentId: complaint.departmentId,
      urgency: complaint.urgency,
      priorityScore: complaint.priorityScore,
      deadline: complaint.deadline,
      complaints: [],
      affectedStudents: 0,
      status: "assigned"
    });
  }

  await ComplaintGroup.findByIdAndUpdate(
    selected._id,
    {
      $addToSet: {
        complaints: complaint._id
      }
    }
  );

  await Complaint.findByIdAndUpdate(complaint._id, {
    groupId: selected._id,
    similarityScore,
    status: "assigned"
  });

  const group = await ComplaintGroup.findById(selected._id);

  const members = await Complaint.find({
    _id: { $in: group.complaints }
  }).select("+studentId");

  const affectedStudents = new Set(
    members
      .filter(c => c.studentId)
      .map(c => c.studentId.toString())
  ).size;

  const highestUrgency = members.reduce(
    (highest, c) =>
      (urgencyRank[c.urgency] || 0) >
      (urgencyRank[highest] || 0)
        ? c.urgency
        : highest,
    "low"
  );

  const basePriority = Math.max(
    0,
    ...members.map(c => c.priorityScore || 0)
  );

  const deadlines = members
    .filter(c => c.deadline)
    .map(c => new Date(c.deadline).getTime());

  group.affectedStudents = affectedStudents;

  group.urgency = highestUrgency;

  group.priorityScore = Math.min(
    100,
    basePriority + Math.max(0, affectedStudents - 1) * 5
  );

  if (deadlines.length) {
    group.deadline = new Date(
      Math.min(...deadlines)
    );
  }

  await group.save();

  // Prevent duplicate department notifications
  const notificationClaim =
    await ComplaintGroup.findOneAndUpdate(
      {
        _id: group._id,
        notified: false
      },
      {
        notified: true
      }
    );

  if (notificationClaim) {
    try {
      await notifyDepartment(group.departmentId, {
        title: "New Complaint Group",
        message: `${group.groupId} has been assigned to your department.`,
        type:
          group.urgency === "critical"
            ? "critical"
            : "info",
        resourceId: group.groupId
      });
    } catch (error) {
      await ComplaintGroup.findByIdAndUpdate(
        group._id,
        { notified: false }
      );

      console.error(error.message);
    }
  }

  return group;
}
