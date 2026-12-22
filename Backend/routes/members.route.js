
import express from "express";

import {
  addFamilyMember,
  getFamilyMembers,
  getFamilyMemberById,
  updateFamilyMember,
  deleteFamilyMember,
} from "../controllers/members.controller.js";

import {verifyJWT} from "../middleware/jwt.middleware.js";

const router = express.Router();

// Protect all family member routes
router.use(verifyJWT);

// Add family member
router.post("/", addFamilyMember);

// Get all family members
router.get("/", getFamilyMembers);

// Get single family member
router.get("/:memberId", getFamilyMemberById);

// Update family member
router.put("/:memberId", updateFamilyMember);

// Delete family member
router.delete("/:memberId", deleteFamilyMember);

export default router;
