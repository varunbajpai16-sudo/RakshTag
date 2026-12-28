import mongoose from "mongoose";

const tagSchema = new mongoose.Schema(
  {
    // Short offline emergency ID
    tagId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    // Tag owner
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Basic item information
    itemType: {
      type: String,
      enum: ["CHILD", "BAG", "ELECTRONICS", "KEYS", "OTHER", "ANIMAL"],
      required: true,
    },

    itemName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    // Parent / Owner contact number
    ownerPhone: {
      type: String,
      required: true,
      trim: true,
      match: /^\+?[0-9]{10,15}$/,
    },

    // Optional alternative contact number
    alternatePhone: {
      type: String,
      default: "",
      trim: true,
      validate: {
        validator: (value) => !value || /^\+?[0-9]{10,15}$/.test(value),
        message: "Please provide a valid alternative phone number",
      },
    },

    // Unique public identifier for QR scanning
    publicToken: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    // Category-specific information
    itemDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Tag status
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "LOST"],
      default: "ACTIVE",
    },

    // QR scan statistics
    totalScans: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Generated QR PDF
    qrPdf: {
      type: Buffer,
      default: null,
      select: false,
    },

    qrPdfContentType: {
      type: String,
      default: "application/pdf",
    },

    qrPdfGeneratedAt: {
      type: Date,
      default: null,
    },

    lastScannedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Index for user's tags
tagSchema.index({ userId: 1, createdAt: -1 });

const Tag = mongoose.model("Tag", tagSchema);

export default Tag;
