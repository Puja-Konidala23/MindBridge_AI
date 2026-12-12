import jwt from "jsonwebtoken";
import User from "../models/User.js";

export default function socketHandler(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const user = await User.findById(decoded.id);

      if (!user || user.accountStatus !== "approved")
        return next(new Error("Access denied"));

      socket.user = user;

      next();

    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", socket => {
    socket.join(`user:${socket.user._id}`);

    socket.on("disconnect", () => {});
  });
}