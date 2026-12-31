
import express from "express";

import {
  createTag,
  getMyTags,
  getTagById,
  updateTag,
  deleteTag,
  scanTag,
  getTagScans,
  resolveScan,
  resolveAllScans,
} from "../controllers/tag.controller.js";

import { verifyJWT } from "../middleware/jwt.middleware.js";

const router = express.Router();

// Public QR scanning
router.post("/scan/:publicToken", scanTag);

// Protected routes
router.post("/create", verifyJWT, createTag);

router.get("/my-tags", verifyJWT, getMyTags);

// IMPORTANT: Specific routes before dynamic routes
router.get("/get-scans", verifyJWT, getTagScans);
router.patch("/scans/resolve-all", verifyJWT, resolveAllScans);
router.patch("/scans/:scanId/resolve", verifyJWT, resolveScan);

// Dynamic routes

router.get("/:id", verifyJWT, getTagById);
router.put("/:id", verifyJWT, updateTag);
router.delete("/:id", verifyJWT, deleteTag);


export default router;
