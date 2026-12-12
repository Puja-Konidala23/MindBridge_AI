import mongoose from "mongoose";

const schema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: String,
  message: String,
  type: {
    type: String,
    enum: ["info", "success", "warning", "critical"],
    default: "info"
  },
  resourceId: String,
  read: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

schema.index({ userId: 1, read: 1, createdAt: -1 });

export default mongoose.model("Notification", schema);