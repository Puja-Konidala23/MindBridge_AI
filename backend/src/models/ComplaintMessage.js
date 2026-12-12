import mongoose from "mongoose";

const schema = new mongoose.Schema({
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Complaint",
    required: true
  },
  senderRole: {
    type: String,
    enum: ["student", "counsellor"],
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 2000
  },
  moderationStatus: {
    type: String,
    enum: ["pending", "approved"],
    default: "pending"
  }
}, { timestamps: true });

schema.index({ complaintId: 1, createdAt: 1 });

export default mongoose.model("ComplaintMessage", schema);