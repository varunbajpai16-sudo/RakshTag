
import mongoose from "mongoose";
import FamilyMember from "../model/members.model.js";

const ALLOWED_RELATIONSHIPS = [
  "CHILD",
  "SPOUSE",
  "PARENT",
  "SIBLING",
  "OTHER",
];

// ADD FAMILY MEMBER
export const addFamilyMember = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { name, relationship, age, phone, alternatePhone, alternativePhone, avatar } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    if (!name?.trim() || !relationship) {
      return res.status(400).json({
        success: false,
        message: "Name and relationship are required",
      });
    }

    const normalizedRelationship = relationship.toUpperCase();

    if (!ALLOWED_RELATIONSHIPS.includes(normalizedRelationship)) {
      return res.status(400).json({
        success: false,
        message: "Invalid relationship",
      });
    }

    if (
      age !== undefined &&
      age !== null &&
      (!Number.isInteger(Number(age)) ||
        Number(age) < 0 ||
        Number(age) > 120)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid age",
      });
    }

    const member = await FamilyMember.create({
      userId,
      name: name.trim(),
      relationship: normalizedRelationship,
      age: age === "" || age == null ? null : Number(age),
      phone: phone?.trim() || "",
      alternatePhone: String(alternatePhone ?? alternativePhone ?? "").trim(),
      avatar: avatar || "",
    });

    return res.status(201).json({
      success: true,
      message: "Family member added successfully",
      member,
    });
  } catch (error) {
    console.error("Add Family Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add family member",
    });
  }
};

// GET ALL FAMILY MEMBERS
export const getFamilyMembers = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user",
      });
    }

    const members = await FamilyMember.find({
      userId,
      isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    console.error("Get Family Members Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch family members",
    });
  }
};

// GET SINGLE FAMILY MEMBER
export const getFamilyMemberById = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid family member ID",
      });
    }

    const member = await FamilyMember.findOne({
      _id: memberId,
      userId,
      isActive: true,
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    return res.status(200).json({
      success: true,
      member,
    });
  } catch (error) {
    console.error("Get Family Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch family member",
    });
  }
};

// UPDATE FAMILY MEMBER
export const updateFamilyMember = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid family member ID",
      });
    }

    const { name, relationship, age, phone, alternatePhone, alternativePhone, avatar } = req.body;

    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }
      updates.name = name.trim();
    }

    if (relationship !== undefined) {
      const normalized = relationship.toUpperCase();

      if (!ALLOWED_RELATIONSHIPS.includes(normalized)) {
        return res.status(400).json({
          success: false,
          message: "Invalid relationship",
        });
      }

      updates.relationship = normalized;
    }

    if (age !== undefined) {
      if (age === "" || age === null) {
        updates.age = null;
      } else if (
        !Number.isInteger(Number(age)) ||
        Number(age) < 0 ||
        Number(age) > 120
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid age",
        });
      } else {
        updates.age = Number(age);
      }
    }

    if (phone !== undefined) {
      updates.phone = phone.trim();
    }

    if (alternatePhone !== undefined || alternativePhone !== undefined) {
      updates.alternatePhone = String(alternatePhone ?? alternativePhone ?? "").trim();
    }

    if (avatar !== undefined) {
      updates.avatar = avatar;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const member = await FamilyMember.findOneAndUpdate(
      {
        _id: memberId,
        userId,
        isActive: true,
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Family member updated successfully",
      member,
    });
  } catch (error) {
    console.error("Update Family Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update family member",
    });
  }
};

// DELETE FAMILY MEMBER (SOFT DELETE)
export const deleteFamilyMember = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid family member ID",
      });
    }

    const member = await FamilyMember.findOneAndUpdate(
      {
        _id: memberId,
        userId,
        isActive: true,
      },
      {
        $set: { isActive: false },
      },
      { new: true }
    );

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Family member not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Family member deleted successfully",
    });
  } catch (error) {
    console.error("Delete Family Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete family member",
    });
  }
};
