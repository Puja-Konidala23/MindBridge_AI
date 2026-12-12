
import mongoose from "mongoose";

const schema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    select: false
  },
  misuseSuspected: {
  type: Boolean,
  default: false
},

abuseType: {
  type: String,
  default: ""
},

abuseExplanation: {
  type: String,
  default: ""
},

humanReviewRecommended: {
  type: Boolean,
  default: false
},

aiEngine: {
  type: String,
  default: ""
},

semanticScore: {
  type: Number,
  default: null
},

aiUncertain: {
  type: Boolean,
  default: false
},
abuseDetected: {
  type: Boolean,
  default: false
},
  complaintId: {
    type: String,
    required: true,
    unique: true
  },

  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  location: String,

  category: {
    type: String,
    default: "Other"
  },

  sentiment: {
    type: String,
    default: "neutral"
  },

  urgency: {
    type: String,
    enum: ["low", "medium", "high", "critical"],
    default: "medium"
  },

  priorityScore: {
    type: Number,
    default: 0
  },

  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Department",
    default: null
  },

  status: {
    type: String,
    enum: [
      "submitted",
      "assigned",
      "in-progress",
      "resolved",
      "escalated"
    ],
    default: "submitted"
  },

  anonymous: {
    type: Boolean,
    default: true
  },

  moderationRequired: {
    type: Boolean,
    default: true
  },

  aiStatus: {
    type: String,
    default: "pending"
  },

  // NEW AI FIELDS
  aiConfidence: {
    type: Number,
    default: 0
  },

  suggestedDepartment: {
    type: String,
    default: null
  },

  possiblePII: {
    type: Boolean,
    default: false
  },
  groupId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "ComplaintGroup",
  default: null
},

similarityScore: {
  type: Number,
  default: 0
},

  moderationStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },

  recommendedAction: String,

  deadline: Date,

  resolvedAt: Date,

  feedback: {
    rating: Number,
    comment: String
  }

}, { timestamps: true });

schema.index({ studentId: 1, createdAt: -1 });
schema.index({ departmentId: 1, status: 1 });

export default mongoose.model("Complaint", schema);
