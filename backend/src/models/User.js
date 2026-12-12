import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ["student", "counsellor", "admin"],
    default: "student"
  },
  accountStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    default: null
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);