import express from "express";
import rateLimit from "express-rate-limit";
import upload from "../middleware/upload.js";
import authenticate from "../middleware/authenticate.js";

import {
  register,
  login,
  me
} from "../controllers/authController.js";

const router = express.Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30
});

router.post(
  "/register",
  limiter,
  upload.single("collegeId"),
  register
);

router.post("/login", limiter, login);

router.get("/me", authenticate, me);

export default router;