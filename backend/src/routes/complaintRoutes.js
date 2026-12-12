import express from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";

import {
  createComplaint,
  myComplaints,
  getComplaint,
  submitFeedback
} from "../controllers/complaintController.js";

const router = express.Router();

router.use(authenticate, authorize("student"));

router.post("/", createComplaint);
router.get("/my", myComplaints);
router.get("/:id", getComplaint);
router.post("/:id/feedback", submitFeedback);

export default router;