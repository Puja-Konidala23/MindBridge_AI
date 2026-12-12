import mongoose from "mongoose";

const studentIdentitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  studentReferenceId: {
    type: String,
    unique: true,
    sparse: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  collegeEmail: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  yearOfStudy: {
    type: Number,
    required: true,
    min: 1,
    max: 4
  },
  collegeIdPath: {
    type: String,
    required: true,
    select: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  verifiedAt: Date
}, { timestamps: true });

export default mongoose.model(
  "StudentIdentity",
  studentIdentitySchema
);