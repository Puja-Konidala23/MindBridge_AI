import mongoose from "mongoose";

const schema = new mongoose.Schema({
  groupId: {
    type: String,
    required: true,
    unique: true
  },
  title: String,
  summary: String,
  category: String,
  location: String,

  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department"
  },

  complaints: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Complaint"
  }],

  affectedStudents: {
    type: Number,
    default: 1
  },

  urgency: {
    type: String,
    enum: ["low", "medium", "high", "critical"],
    default: "medium"
  },
transferHistory: [{
  fromDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department"
  },
  toDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department"
  },
  reason: String,
  transferredAt: {
    type: Date,
    default: Date.now
  }
}],
  priorityScore: {
    type: Number,
    default: 0
  },

  status: {
    type: String,
    enum: [
      "pending",
      "assigned",
      "in-progress",
      "resolved",
      "escalated"
    ],
    default: "pending"
  },

  deadline: Date,
  notes: [{
  text: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}],

resolution: String,

resolvedAt: Date,

escalationReason: String,

  notified: {
    type: Boolean,
    default: false
  }

}, { timestamps: true });

schema.index({ category: 1, status: 1, createdAt: -1 });

export default mongoose.model("ComplaintGroup", schema);