import Notification from "../models/Notification.js";
import User from "../models/User.js";

let socketServer;

export function initializeNotifications(io) {
  socketServer = io;
}

export async function notifyUser(userId, data) {
  const notification = await Notification.create({
    userId,
    ...data
  });

  socketServer?.to(`user:${userId}`)
    .emit("notification", notification);

  return notification;
}

export async function notifyAdmins(data) {
  const admins = await User.find({
    role: "admin",
    accountStatus: "approved"
  }).select("_id");

  await Promise.all(
    admins.map(admin => notifyUser(admin._id, data))
  );
}

export async function notifyDepartment(departmentId, data) {
  const staff = await User.find({
    role: "counsellor",
    departmentId,
    accountStatus: "approved"
  }).select("_id");

  await Promise.all(
    staff.map(user => notifyUser(user._id, data))
  );
}