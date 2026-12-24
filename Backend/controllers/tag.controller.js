import asyncHandler from "express-async-handler";
import crypto from "crypto";
import QRCode from "qrcode";
import { getIO } from "../config/socket.js";
import Tag from "../model/tag.model.js";
import Scan from "../model/scan.model.js";
import { randomInt } from "node:crypto";
import { generateTagPdf } from "../utility/generateTagPdf.js";
// Allowed item categories
const ALLOWED_TYPES = [
  "CHILD",
  "BAG",
  "ELECTRONICS",
  "KEYS",
  "ANIMAL",
  "OTHER",
];

// Validate and normalize the parent / owner contact number.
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

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const generateTagId = () => {
  let id = "";

  for (let i = 0; i < 8; i++) {
    id += ALPHABET[randomInt(ALPHABET.length)];
  }

  return `RAK-${id.slice(0, 4)}-${id.slice(4)}`;
};
// Validate and sanitize category-specific details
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

// Generate QR code
const generateQR = async (publicToken) => {
  const frontendUrl = process.env.FRONTEND_URL?.replace(/\/+$/, "");

  if (!frontendUrl) {
    throw new Error("FRONTEND_URL is not configured");
  }

  const scanUrl = `${frontendUrl}/scan/${publicToken}`;

  const qrCode = await QRCode.toDataURL(scanUrl, {
    errorCorrectionLevel: "H",
    type: "image/png",
    width: 400,
    margin: 2,
  });

  return { qrCode, scanUrl };
};

// ========================================
// 1. CREATE TAG
// ========================================

export const createTag = asyncHandler(async (req, res) => {
  const { itemType, itemName, ownerPhone, itemDetails = {} } = req.body;

  if (!itemType || typeof itemName !== "string" || !itemName.trim()) {
    res.status(400);
    throw new Error("Item type and item name are required");
  }

  if (!ALLOWED_TYPES.includes(itemType)) {
    res.status(400);
    throw new Error("Invalid item type");
  }

  const sanitizedPhone = validateOwnerPhone(ownerPhone);
  const sanitizedDetails = validateItemDetails(itemType, itemDetails);

  // Generate cryptographically secure token
  const publicToken = crypto.randomBytes(32).toString("hex");

  // Generate QR before saving
  const { qrCode, scanUrl } = await generateQR(publicToken);
  const tagid = generateTagId();
  // Create database record
  const tag = await Tag.create({
    userId: req.user._id,
    itemType,
    itemName: itemName.trim(),
    ownerPhone: sanitizedPhone,
    itemDetails: sanitizedDetails,
    publicToken,
    tagId: tagid,
  });

  res.status(201).json({
    success: true,
    message: "RakshTag created successfully",
    data: {
      tag,
      qrCode,
      scanUrl,
    },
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
  });

  if (!tag) {
    res.status(404);
    throw new Error("Tag not found");
  }

  const { qrCode, scanUrl } = await generateQR(tag.publicToken);

  res.status(200).json({
    success: true,
    data: {
      tag,
      qrCode,
      scanUrl,
    },
  });
});

// ========================================
// 4. UPDATE TAG
// ========================================

export const updateTag = asyncHandler(async (req, res) => {
  const { itemName, itemType, itemDetails, ownerPhone, status } = req.body;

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

  // Update parent / owner contact number
  if (ownerPhone !== undefined) {
    tag.ownerPhone = validateOwnerPhone(ownerPhone);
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

  // 1. Find registered tag
  const tag = await Tag.findOne({ publicToken });

  if (!tag) {
    res.status(404);
    throw new Error("Invalid or unregistered RakshTag");
  }

  // 2. Check tag status
  if (tag.status === "INACTIVE") {
    return res.status(200).json({
      success: true,
      active: false,
      message: "This RakshTag is currently inactive",
    });
  }

  // 3. Validate scanner location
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

  // 4. Create a separate scan history record
  const scan = await Scan.create({
    tag: tag._id,
    location: safeLocation,
    locationPermission: Boolean(safeLocation),
    scannerInfo: {
      userAgent: req.get("user-agent") || null,
    },
  });

  // 5. Update tag scan statistics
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

  // 6. Notify tag owner (only once)
  try {
    const ownerId = updatedTag.userId.toString();
    const ownerRoom = `user:${ownerId}`;

    const connectedSockets = getIO().sockets.adapter.rooms.get(ownerRoom);

    getIO().to(ownerRoom).emit("qr-scanned", {
      title: "RAKSHTAG Alert",
      message: "Someone scanned your QR code!",
      itemName: updatedTag.itemName,
      scannedAt: scan.scannedAt,
      location: safeLocation,
      scanId: scan._id,
    });
  } catch (error) {
    console.error("Socket notification failed:", error);
  }

  // 7. Return safe public information
  return res.status(200).json({
    success: true,
    active: true,
    message: "RakshTag scanned successfully",

    data: {
      itemType: updatedTag.itemType,
      itemName: updatedTag.itemName,
      status: updatedTag.status,

      availableActions:
        updatedTag.itemType === "CHILD"
          ? ["CONTACT_GUARDIAN"]
          : ["CONTACT_OWNER"],
    },
  });
});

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
// 8. DOWNLOAD PRINTABLE RAKSHTAG PDF
// ========================================

export const downloadTagPdf = asyncHandler(async (req, res) => {
  // Find tag belonging to logged-in user
  console.log("Requested Tag ID:", req.params.id);
  console.log("Logged-in User ID:", req.user._id);
  const tag = await Tag.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  console.log("Tag Found:", !!tag);

  if (tag) {
    console.log("Tag Owner ID:", tag.userId.toString());
  }

  // Reuse the existing public token
  const frontendUrl = process.env.FRONTEND_URL?.replace(/\/+$/, "");

  if (!frontendUrl) {
    res.status(500);
    throw new Error("FRONTEND_URL is not configured");
  }

  const scanUrl = `${frontendUrl}/scan/${tag.publicToken}`;

  // Generate printable PDF
  const pdf = await generateTagPdf({
    scanUrl,
    itemName: tag.itemName,
  });

  // Send PDF as download
  res.setHeader("Content-Type", "application/pdf");

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="RakshTag-${tag.tagId}.pdf"`,
  );

  res.setHeader("Content-Length", pdf.length);

  return res.status(200).send(pdf);
});
