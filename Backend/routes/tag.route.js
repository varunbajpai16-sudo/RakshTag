
import express from "express";

import {
  createTag,
  getMyTags,
  getTagById,
  updateTag,
  deleteTag,
  scanTag,
  getTagScans,
  downloadTagPdf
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

// Dynamic routes
router.get("/:id/download-pdf", verifyJWT, downloadTagPdf);
router.get("/:id", verifyJWT, getTagById);
router.put("/:id", verifyJWT, updateTag);
router.delete("/:id", verifyJWT, deleteTag);


export default router;
