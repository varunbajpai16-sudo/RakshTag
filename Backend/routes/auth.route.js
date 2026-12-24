
import express from "express";

import {
  googleAuth,
  register,
  login,
  logout,
  getCurrentUser,
} from "../controller/auth.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/google", googleAuth);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

router.get("/me", protect, getCurrentUser);

export default router;
