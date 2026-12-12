import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs/promises";
import { z } from "zod";
import User from "../models/User.js";
import StudentIdentity from "../models/StudentIdentity.js";

const schema = z.object({
  fullName: z.string().trim().min(3).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
  department: z.string().trim().min(2).max(100),
  yearOfStudy: z.coerce.number().int().min(1).max(4)
});

export const register = async (req, res) => {
  let user;

  try {
    const data = schema.parse(req.body);
    const email = data.email.toLowerCase();

    if (!req.file)
      throw new Error("College ID card is required");

    if (await User.findOne({ email }))
      throw new Error("Email already registered");

    const domain = process.env.COLLEGE_EMAIL_DOMAIN;

    if (!domain || email.split("@")[1] !== domain.toLowerCase())
      throw new Error("Use your official college email");

    user = await User.create({
      email,
      passwordHash: await bcrypt.hash(data.password, 12),
      role: "student",
      accountStatus: "pending"
    });

    await StudentIdentity.create({
      userId: user._id,
      fullName: data.fullName,
      collegeEmail: email,
      department: data.department,
      yearOfStudy: data.yearOfStudy,
      collegeIdPath: req.file.path
    });

    res.status(201).json({
      message: "Registration successful. Awaiting admin verification."
    });

  } catch (error) {
    if (user)
      await User.findByIdAndDelete(user._id).catch(() => {});

    if (req.file)
      await fs.unlink(req.file.path).catch(() => {});

    res.status(400).json({
      message: error instanceof z.ZodError
        ? "Invalid registration details"
        : error.code === 11000
        ? "Email already registered"
        : error.message
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string")
      return res.status(400).json({ message: "Invalid credentials" });

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+passwordHash");

    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ message: "Invalid credentials" });

    if (user.accountStatus !== "approved")
      return res.status(403).json({
        message: `Account status: ${user.accountStatus}`
      });

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        role: user.role,
        email: user.email
      }
    });

  } catch {
    res.status(500).json({ message: "Login failed" });
  }
};

export const me = (req, res) => {
  res.json({
    id: req.user._id,
    email: req.user.email,
    role: req.user.role,
    accountStatus: req.user.accountStatus
  });
};