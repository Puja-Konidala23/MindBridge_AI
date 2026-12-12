import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import { createServer } from "http";
import { Server } from "socket.io";

import socketHandler from "./sockets/socketHandler.js";
import startEscalationJob from "./jobs/escalationJob.js";

import {
  initializeNotifications
} from "./services/notificationService.js";

const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL
  }
});

socketHandler(io);
initializeNotifications(io);

app.set("io", io);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();

    startEscalationJob();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

start();