import express from "express";
import authenticate from "../middleware/authenticate.js";
import authorize from "../middleware/authorize.js";

import {
  getGroups,
  getGroupDetails,
  updateGroup,
  availableDepartments,
  transferGroup
} from "../controllers/departmentController.js";

const router = express.Router();

router.use(authenticate, authorize("counsellor"));

router.use((req, res, next) => {
  if (!req.user.departmentId) {
    return res.status(403).json({
      message: "No department assigned"
    });
  }

  next();
});

router.get("/groups", getGroups);
router.get("/groups/:id", getGroupDetails);
router.patch("/groups/:id", updateGroup);
router.get("/departments", availableDepartments);
router.patch("/groups/:id/transfer", transferGroup);

export default router;