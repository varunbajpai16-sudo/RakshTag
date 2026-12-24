
import express from "express";

import {
  googleAuth,
  register,
  login,
  logout,
  getCurrentUser,
} from "../controllers/auth.controller.js"

import { verifyJWT } from "../middleware/jwt.middleware.js";

const router = express.Router();

router.post("/google", googleAuth);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);

router.get("/me", verifyJWT, getCurrentUser);

export default router;
