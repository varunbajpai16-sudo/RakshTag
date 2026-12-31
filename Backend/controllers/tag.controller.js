import asyncHandler from "express-async-handler";
import crypto from "crypto";
import mongoose from "mongoose";
import { getIO } from "../config/socket.js";
import Tag from "../model/tag.model.js";
import Scan from "../model/scan.model.js";
import { randomInt } from "node:crypto";
import { generateTagPdf } from "../utility/generateTagPdf.js";

// Allowed item categories
const getFrontendUrl = () => {
  let url = process.env.FRONTEND_URL || "";

  while (url.endsWith("/")) {
    url = url.slice(0, -1);
  }

  return url;
};

// Allowed item categories
const ALLOWED_TYPES = [
  "CHILD",
  "BAG",
  "ELECTRONICS",
  "KEYS",
  "ANIMAL",
  "OTHER",
];

// Validate owner phone number
const validateOwnerPhone = (phone) => {
  const sanitizedPhone = typeof phone === "string" ? phone.trim() : "";

  if (!/^\+?[0-9]{10,15}$/.test(sanitizedPhone)) {
    const error = new Error("Please provide a valid owner phone number");
    error.statusCode = 400;
    error.status = 400;
    throw error;
  }

  return sanitizedPhone;
};

// Validate optional alternative phone number
const validateAlternatePhone = (phone) => {
  if (phone === undefined || phone === null) return "";
  const sanitizedPhone = typeof phone === "string" ? phone.trim() : "";
  if (!sanitizedPhone) return "";

  if (!/^\+?[0-9]{10,15}$/.test(sanitizedPhone)) {
    const error = new Error("Please provide a valid alternative phone number");
    error.statusCode = 400;
    error.status = 400;
    throw error;
  }

  return sanitizedPhone;
};

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const generateTagId = () => {
  let id = "";

  for (let i = 0; i < 8; i++) {
    id += ALPHABET[randomInt(ALPHABET.length)];
  }

  return `FND-${id.slice(0, 4)}-${id.slice(4)}`;
};

// Validate category-specific details
const validateItemDetails = (itemType, details = {}) => {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    throw new Error("Item details must be a valid object");
  }

  const allowedFields = {
    CHILD: [
      "childName",
      "age",
      "guardianName",
      "guardianPhone",
      "description",
      "familyMemberId",
      "familyMemberName",
      "relationship",
    ],
    BAG: ["brand", "color", "description"],
    ELECTRONICS: ["brand", "model", "color", "serialNumber", "description"],
    KEYS: ["description", "keyType"],
    ANIMAL: [
      "animalName",
      "animalType",
      "breed",
      "color",
      "description",
      "ownerName",
      "ownerPhone",
    ],
    OTHER: ["description"],
  };

  const sanitizedDetails = {};

  for (const [key, value] of Object.entries(details)) {
    if (!allowedFields[itemType].includes(key)) {
      throw new Error(`Invalid field '${key}' for ${itemType}`);
    }

    if (
      value !== null &&
      typeof value !== "string" &&
      typeof value !== "number"
    ) {
      throw new Error(`Invalid value for ${key}`);
    }

    if (typeof value === "string" && value.length > 500) {
      throw new Error(`${key} cannot exceed 500 characters`);
    }

    sanitizedDetails[key] = typeof value === "string" ? value.trim() : value;
  }

  if (
    itemType === "CHILD" &&
    sanitizedDetails.age !== undefined &&
    (!Number.isInteger(Number(sanitizedDetails.age)) ||
      Number(sanitizedDetails.age) < 0 ||
      Number(sanitizedDetails.age) > 18)
  ) {
    throw new Error("Invalid child age");
  }

  return sanitizedDetails;
};

// ========================================
// 1. CREATE TAG
// ========================================


export const validateTagPayload = (payload = {}) => {
  const { itemType, itemName, ownerPhone, alternatePhone, alternativePhone, itemDetails = {} } = payload || {};
  if (!itemType || typeof itemName !== "string" || !itemName.trim() || itemName.trim().length > 100) {
    const error = new Error("Item type and a valid item name are required");
    error.statusCode = 400;
    throw error;
  }
  if (!ALLOWED_TYPES.includes(itemType)) {
    const error = new Error("Invalid item type");
    error.statusCode = 400;
    throw error;
  }
  return {
    itemType,
    itemName: itemName.trim(),
    ownerPhone: validateOwnerPhone(ownerPhone),
    alternatePhone: validateAlternatePhone(alternatePhone ?? alternativePhone),
    itemDetails: validateItemDetails(itemType, itemDetails),
  };
};

export const createTagForUser = async (userId, payload) => {
  const {
    itemType,
    itemName,
    ownerPhone: sanitizedPhone,
    alternatePhone: sanitizedAlternatePhone,
    itemDetails: sanitizedDetails,
  } = validateTagPayload(payload);
  const publicToken = crypto.randomBytes(32).toString("hex");
  const tagId = generateTagId();
  const frontendUrl = getFrontendUrl();

  if (!frontendUrl) throw new Error("FRONTEND_URL environment variable is missing");

  const scanUrl = `${frontendUrl}/scan/${publicToken}`;
  const generatedPdf = await generateTagPdf({
    scanUrl,
    itemName: itemName.trim(),
    tagId,
  });
  const pdfBuffer = Buffer.from(generatedPdf);

  const tag = await Tag.create({
    userId,
    itemType,
    itemName: itemName.trim(),
    ownerPhone: sanitizedPhone,
    alternatePhone: sanitizedAlternatePhone,
    itemDetails: sanitizedDetails,
    publicToken,
    tagId,
    qrPdf: pdfBuffer,
    qrPdfContentType: "application/pdf",
    qrPdfGeneratedAt: new Date(),
  });

  const tagResponse = tag.toObject();
  delete tagResponse.qrPdf;
  return { tag: tagResponse, scanUrl, pdfBuffer };
};

export const createTag = asyncHandler(async (req, res) => {
  return res.status(403).json({
    success: false,
    message: "QR tags can only be created after successful payment. Use the payment checkout flow.",
  });
});

// ========================================
// 2. GET ALL USER TAGS
// ========================================

export const getMyTags = asyncHandler(async (req, res) => {
  const tags = await Tag.find({
    userId: req.user._id,
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    total: tags.length,
    data: tags,
  });
});

// ========================================
// 3. GET SINGLE TAG
// ========================================

export const getTagById = asyncHandler(async (req, res) => {
  const tag = await Tag.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).select("+qrPdf");

  if (!tag) {
    res.status(404);
    throw new Error("Tag not found");
  }

  const frontendUrl = process.env.FRONTEND_URL?.replace(/\/+$/, "");

  const scanUrl = frontendUrl ? `${frontendUrl}/scan/${tag.publicToken}` : null;

  const tagResponse = tag.toObject();
  delete tagResponse.qrPdf;

  res.status(200).json({
    success: true,
    data: {
      tag: tagResponse,
      scanUrl,
      pdf: tag.qrPdf ? tag.qrPdf.toString("base64") : null,
      pdfContentType: tag.qrPdfContentType || "application/pdf",
      pdfGeneratedAt: tag.qrPdfGeneratedAt,
    },
  });
});

// ========================================
// 4. UPDATE TAG
// ========================================

export const updateTag = asyncHandler(async (req, res) => {
  const { itemName, itemType, itemDetails, ownerPhone, alternatePhone, alternativePhone, status } = req.body;

  const tag = await Tag.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!tag) {
    res.status(404);
    throw new Error("Tag not found");
  }

  // Update item name
  if (itemName !== undefined) {
    if (
      typeof itemName !== "string" ||
      !itemName.trim() ||
      itemName.trim().length > 100
    ) {
      res.status(400);
      throw new Error("Invalid item name");
    }

    tag.itemName = itemName.trim();
  }

  // Update owner phone
  if (ownerPhone !== undefined) {
    tag.ownerPhone = validateOwnerPhone(ownerPhone);
  }

  // Update optional alternative phone
  if (alternatePhone !== undefined || alternativePhone !== undefined) {
    tag.alternatePhone = validateAlternatePhone(alternatePhone ?? alternativePhone);
  }

  // Update item category
  if (itemType !== undefined) {
    if (!ALLOWED_TYPES.includes(itemType)) {
      res.status(400);
      throw new Error("Invalid item type");
    }

    tag.itemType = itemType;
  }

  // Update item details
  if (itemDetails !== undefined || itemType !== undefined) {
    const detailsToValidate =
      itemDetails !== undefined ? itemDetails : tag.itemDetails;

    tag.itemDetails = validateItemDetails(tag.itemType, detailsToValidate);
  }

  // Update tag status
  if (status !== undefined) {
    const allowedStatuses = ["ACTIVE", "INACTIVE", "LOST"];

    if (!allowedStatuses.includes(status)) {
      res.status(400);
      throw new Error("Invalid tag status");
    }

    tag.status = status;
  }

  await tag.save();

  res.status(200).json({
    success: true,
    message: "Tag updated successfully",
    data: tag,
  });
});

// ========================================
// 5. DELETE TAG
// ========================================

export const deleteTag = asyncHandler(async (req, res) => {
  const tag = await Tag.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!tag) {
    res.status(404);
    throw new Error("Tag not found");
  }

  await tag.deleteOne();

  res.status(200).json({
    success: true,
    message: "Tag deleted successfully",
  });
});

// ========================================
// 6. PUBLIC QR SCAN
// ========================================

export const scanTag = asyncHandler(async (req, res) => {
  const publicToken = req.params.publicToken?.trim().replace(/\.+$/, "");

  const { location } = req.body || {};

  // Find registered tag
  const tag = await Tag.findOne({ publicToken });

  if (!tag) {
    res.status(404);
    throw new Error("Invalid or unregistered Findsatu tag");
  }

  // Check tag status
  if (tag.status === "INACTIVE") {
    return res.status(200).json({
      success: true,
      active: false,
      message: "This Findsatu tag is currently inactive",
    });
  }

  // Validate scanner location
  let safeLocation = null;

  if (location !== undefined && location !== null) {
    if (typeof location !== "object" || Array.isArray(location)) {
      res.status(400);
      throw new Error("Invalid scanner location");
    }

    const { latitude, longitude, accuracy } = location;

    const valid =
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180 &&
      (accuracy === undefined || (Number.isFinite(accuracy) && accuracy >= 0));

    if (!valid) {
      res.status(400);
      throw new Error("Invalid scanner location");
    }

    safeLocation = {
      latitude,
      longitude,
      ...(accuracy !== undefined && { accuracy }),
    };
  }

  // Create scan history
  const scan = await Scan.create({
    tag: tag._id,
    location: safeLocation,
    locationPermission: Boolean(safeLocation),
    scannerInfo: {
      userAgent: req.get("user-agent") || null,
    },
    resolved: false,
    resolvedAt: null,
  });

  // Update scan statistics
  const updatedTag = await Tag.findByIdAndUpdate(
    tag._id,
    {
      $inc: { totalScans: 1 },
      $set: { lastScannedAt: scan.scannedAt },
    },
    { new: true },
  );

  if (!updatedTag) {
    res.status(404);
    throw new Error("Tag not found");
  }

  // Notify tag owner
  try {
    const ownerId = updatedTag.userId.toString();
    const ownerRoom = `user:${ownerId}`;

    getIO().to(ownerRoom).emit("qr-scanned", {
      title: "FINDSATU Alert",
      message: "Someone scanned your QR code!",
      itemName: updatedTag.itemName,
      scannedAt: scan.scannedAt,
      location: safeLocation,
      scanId: scan._id,
      resolved: false,
    });
  } catch (error) {
    console.error("Socket notification failed:", error);
  }

  // Return safe public information
  return res.status(200).json({
    success: true,
    active: true,
    message: "Findsatu scanned successfully",
    data: {
      itemType: updatedTag.itemType,
      itemName: updatedTag.itemName,
      status: updatedTag.status,
      ownerPhone:
        updatedTag.ownerPhone ||
        updatedTag.itemDetails?.guardianPhone ||
        updatedTag.itemDetails?.ownerPhone ||
        "",
      alternatePhone: updatedTag.alternatePhone || "",

      availableActions:
        updatedTag.itemType === "CHILD"
          ? ["CONTACT_GUARDIAN"]
          : ["CONTACT_OWNER"],
    },
  });
  
// Return safe public information
return res.status(200).json({
  success: true,
  active: true,
  message: "Findsatu scanned successfully",
  data: {
    itemType: updatedTag.itemType,
    itemName: updatedTag.itemName,
    status: updatedTag.status,

    // Parent / Owner contact number
    ownerPhone: updatedTag.ownerPhone,

    availableActions:
      updatedTag.itemType === "CHILD"
        ? ["CONTACT_GUARDIAN"]
        : ["CONTACT_OWNER"],
  },
});
});

// ========================================
// 7. GET ALL USER SCANS
// ========================================

export const getTagScans = asyncHandler(async (req, res) => {
  const userTags = await Tag.find({
    userId: req.user._id,
  }).select("_id");

  const tagIds = userTags.map((tag) => tag._id);

  const scans = await Scan.find({
    tag: { $in: tagIds },
  })
    .populate("tag")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    message: "All scans retrieved successfully",
    data: scans,
  });
});

// ========================================
// 8. RESOLVE SINGLE SCAN ALERT
// ========================================

export const resolveScan = asyncHandler(async (req, res) => {
  const { scanId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(scanId)) {
    res.status(400);
    throw new Error("Invalid scan ID");
  }

  const userTags = await Tag.find({ userId: req.user._id }).select("_id");
  const tagIds = userTags.map((tag) => tag._id);

  const updatedScan = await Scan.findOneAndUpdate(
    { _id: scanId, tag: { $in: tagIds } },
    { $set: { resolved: true, resolvedAt: new Date() } },
    { new: true }
  ).populate("tag");

  if (!updatedScan) {
    res.status(404);
    throw new Error("Scan alert not found");
  }

  return res.status(200).json({
    success: true,
    message: "Scan alert resolved successfully",
    data: updatedScan,
  });
});

// ========================================
// 9. RESOLVE ALL SCAN ALERTS
// ========================================

export const resolveAllScans = asyncHandler(async (req, res) => {
  const userTags = await Tag.find({ userId: req.user._id }).select("_id");
  const tagIds = userTags.map((tag) => tag._id);

  const now = new Date();
  const result = await Scan.updateMany(
    { tag: { $in: tagIds }, resolved: { $ne: true } },
    { $set: { resolved: true, resolvedAt: now } }
  );

  return res.status(200).json({
    success: true,
    message: "All scan alerts resolved successfully",
    data: {
      modifiedCount: result.modifiedCount || 0,
      resolvedAt: now,
    },
  });
});
