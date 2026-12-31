import mongoose from "mongoose";

const scanSchema = new mongoose.Schema(
  {
    
    tag: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tag",
      required: true,
    },

    location: {
      latitude: Number,
      longitude: Number,
      accuracy: Number,
    },

    locationPermission: {
      type: Boolean,
      default: false,
    },

    scannedAt: {
      type: Date,
      default: Date.now,
    },

    scannerInfo: {
      userAgent: String,
      ipAddress: String,
    },

    resolved: {
      type: Boolean,
      default: false,
      index: true,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Scan", scanSchema);