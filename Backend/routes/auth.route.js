import express from "express";
import rateLimit from "express-rate-limit";

import {
  googleAuth,
  register,
  login,
  refreshToken,
  logout,
  getCurrentUser,
} from "../controllers/auth.controller.js";

import { verifyJWT } from "../middleware/jwt.middleware.js";

const router = express.Router();

// Strict rate limit for credential endpoints (login, register, Google OAuth)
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

// Separate limit for silent token refresh so active users are never locked out
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many token refresh requests. Please try again later.",
  },
});

router.post("/google", authLimiter, googleAuth);
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/refresh", refreshLimiter, refreshToken);
router.post("/logout", logout);

router.get("/me", verifyJWT, getCurrentUser);

export default router;
