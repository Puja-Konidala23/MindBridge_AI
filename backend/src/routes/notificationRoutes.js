import express from "express";
import authenticate from "../middleware/authenticate.js";
import Notification from "../models/Notification.js";

const router = express.Router();

router.use(authenticate);

router.get("/", async (req, res) => {
  const notifications = await Notification.find({
    userId: req.user._id
  }).sort({ createdAt: -1 }).limit(100);

  res.json(notifications);
});

router.patch("/read-all", async (req, res) => {
  await Notification.updateMany({
    userId: req.user._id,
    read: false
  }, {
    read: true
  });

  res.json({ message: "Notifications marked as read" });
});

router.patch("/:id/read", async (req, res) => {
  await Notification.findOneAndUpdate({
    _id: req.params.id,
    userId: req.user._id
  }, {
    read: true
  });

  res.json({ message: "Notification updated" });
});

export default router;