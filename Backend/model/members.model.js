
import mongoose from "mongoose";

const familyMemberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    relationship: {
      type: String,
      enum: [
        "CHILD",
        "SPOUSE",
        "PARENT",
        "SIBLING",
        "OTHER",
      ],
      required: true,
    },

    age: {
      type: Number,
      min: 0,
      default: null,
    },

    phone: {
      type: String,
      default: "",
    },

    alternatePhone: {
      type: String,
      default: "",
      trim: true,
    },

    avatar: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const FamilyMember = mongoose.model(
  "FamilyMember",
  familyMemberSchema
);

export default FamilyMember;
