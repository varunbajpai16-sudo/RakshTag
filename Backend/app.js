import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

// Import Routes
import paymentRoutes from "./routes/payment.routes.js";
// 🛣️ Import Routes
import authRouter from "./routes/auth.route.js";
import tagRoutes from "./routes/tag.route.js";
import familyMemberRoutes from "./routes/members.route.js";

const app = express();

// Render reverse proxy configuration
app.set("trust proxy", 1);

// 1. Security Headers
app.use(helmet());

// 2. CORS Configuration
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// 3. Cookie Parser
app.use(cookieParser());

// 4. Request Body Limits
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 5. General API Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// 6. Stricter Authentication Rate Limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Try again later.",
  },
});

app.use("/api/auth", authLimiter);

// 7. Static Files
app.use(express.static("public"));

// 8. API Routes
app.use("/api/auth", authRouter);
app.use("/api/tags", tagRoutes);
app.use("/api/members", familyMemberRoutes);

// 9. Health Check
app.use("/api/payment", paymentRoutes);
// 🏠 Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "KavachTag Backend is running!",
  });
});

export default app;
