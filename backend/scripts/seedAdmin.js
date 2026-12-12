import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";

try {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 12 ||
      password === "REPLACE_WITH_STRONG_PASSWORD") {
    throw new Error("Configure admin credentials in .env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email });

  if (existing) {
    console.log("Account already exists");
  } else {
    await User.create({
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
      accountStatus: "approved"
    });

    console.log("Admin created successfully");
  }

} catch (error) {
  console.error(error.message);
} finally {
  await mongoose.disconnect();
}