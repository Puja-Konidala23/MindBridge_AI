import mongoose from "mongoose";

const schema = new mongoose.Schema({
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  action: {
    type: String,
    required: true
  },
  resourceId: String,
  reason: String
}, { timestamps: true });

export default mongoose.model("AuditLog", schema);