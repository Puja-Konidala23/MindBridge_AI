import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "../models/User.js";
import Department from "../models/Department.js";
import AuditLog from "../models/AuditLog.js";

export const createCounsellor = async (req, res) => {
  try {
    const data = z.object({
      email: z.string().email(),
      password: z.string().min(12).max(72),
      departmentId: z.string().regex(/^[a-f\d]{24}$/i)
    }).parse(req.body);

    const email = data.email.toLowerCase();

    const department = await Department.findOne({
      _id: data.departmentId,
      isActive: true
    });

    if (!department)
      return res.status(404).json({
        message: "Department not found"
      });

    if (await User.findOne({ email }))
      return res.status(409).json({
        message: "Email already exists"
      });

    const user = await User.create({
      email,
      passwordHash: await bcrypt.hash(data.password, 12),
      role: "counsellor",
      accountStatus: "approved",
      departmentId: department._id
    });

    await Department.findByIdAndUpdate(department._id, {
      $addToSet: { counsellors: user._id }
    });

    await AuditLog.create({
      actorId: req.user._id,
      action: "COUNSELLOR_CREATED",
      resourceId: user._id.toString()
    });

    res.status(201).json({
      message: "Counsellor created successfully"
    });

  } catch {
    res.status(400).json({
      message: "Unable to create counsellor"
    });
  }
};

export const getCounsellors = async (req, res) => {
  try {
    const users = await User.find({
      role: "counsellor"
    })
      .select("email accountStatus departmentId")
      .populate("departmentId", "name");

    res.json(users);
  } catch {
    res.status(500).json({
      message: "Unable to load counsellors"
    });
  }
};