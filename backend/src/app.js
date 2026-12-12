import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import complaintRoutes from "./routes/complaintRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import disclosureRoutes from "./routes/disclosureRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({ message: "MindBridge AI Backend Running" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "healthy" });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/department", departmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/disclosures", disclosureRoutes);
app.use("/api/messages", messageRoutes);

app.use((err, req, res, next) => {
  res.status(400).json({
    message: err.message || "Request failed"
  });
});

export default app;