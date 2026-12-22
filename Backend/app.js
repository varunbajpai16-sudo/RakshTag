import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

// 🛣️ Import Routes
import authRouter from "./routes/auth.route.js";
import tagRoutes from "./routes/tag.route.js";
import familyMemberRoutes from "./routes/members.route.js";
const app = express();

// 🌐 CORS Configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// 🍪 Cookie Parser
app.use(cookieParser());

// 📦 Body Parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 📁 Static Files
app.use(express.static("public"));

// 🔐 Authentication Routes
app.use("/api/auth", authRouter);
app.use("/api/tags", tagRoutes);
app.use("/api/members", familyMemberRoutes);
// 🏠 Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 RakshTag Backend is running!",
  });
});

export default app;
