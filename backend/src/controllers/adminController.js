import User from "../models/User.js";
import StudentIdentity from "../models/StudentIdentity.js";
import AuditLog from "../models/AuditLog.js";
import generateReferenceId from "../utils/generateReferenceId.js";
import path from "path";

export const pendingStudents = async (req, res) => {
  try {
    const users = await User.find({
      role: "student",
      accountStatus: "pending"
    }).select("_id");

    const students = await StudentIdentity.find({
      userId: { $in: users.map(u => u._id) }
    });

    await AuditLog.create({
      actorId: req.user._id,
      action: "VIEW_PENDING_IDENTITIES",
      reason: "Registration verification"
    });

    res.json(students);
  } catch {
    res.status(500).json({ message: "Unable to fetch students" });
  }
};

export const verifyStudent = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    const user = await User.findOne({
      _id: req.params.id,
      role: "student",
      accountStatus: "pending"
    });

    if (!user)
      return res.status(404).json({ message: "Pending student not found" });

    const identity = await StudentIdentity.findOne({
      userId: user._id
    });

    if (!identity)
      return res.status(404).json({ message: "Identity not found" });

    if (status === "approved") {
      identity.studentReferenceId ||= generateReferenceId();
      identity.verifiedBy = req.user._id;
      identity.verifiedAt = new Date();

      await identity.save();
    }

    await AuditLog.create({
      actorId: req.user._id,
      action: `STUDENT_${status.toUpperCase()}`,
      resourceId: user._id.toString(),
      reason: "College ID verification"
    });

    user.accountStatus = status;
    await user.save();

    res.json({ message: `Student ${status}` });

  } catch {
    res.status(500).json({ message: "Verification failed" });
  }
};

export const viewCollegeId = async (req, res) => {
  try {
    const student = await StudentIdentity.findById(
      req.params.id
    ).select("+collegeIdPath");

    if (!student)
      return res.status(404).json({ message: "Document not found" });

    await AuditLog.create({
      actorId: req.user._id,
      action: "VIEW_COLLEGE_ID",
      resourceId: student._id.toString(),
      reason: "Identity verification"
    });

    res.set("Cache-Control", "no-store");

    res.download(path.resolve(student.collegeIdPath));

  } catch {
    res.status(500).json({ message: "Unable to retrieve document" });
  }
};