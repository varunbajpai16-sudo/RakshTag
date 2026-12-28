
import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

import User from "../model/user.model.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// Generate JWT
const generateAccessToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }

  return jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Safe user response
const getSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || "",
  isEmailVerified: user.isEmailVerified,
});

// Shared authentication response
const authenticateUser = (res, user, message) => {
  const accessToken = generateAccessToken(user._id);

  res.cookie("kavachTagToken", accessToken, cookieOptions);

  return res.status(200).json({
    success: true,
    message,
    user: getSafeUser(user),
  });
};

// ==========================================
// GOOGLE LOGIN / REGISTER
// ==========================================

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!credential || typeof credential !== "string") {
    return res.status(400).json({
      success: false,
      message: "Google credential is required",
    });
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("GOOGLE_CLIENT_ID is missing");
  }

  let ticket;

  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired Google credential",
    });
  }

  const payload = ticket.getPayload();

  if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
    return res.status(401).json({
      success: false,
      message: "Google account verification failed",
    });
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase().trim();
  const name = payload.name?.trim();

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Google account name is missing",
    });
  }

  // First search by Google ID
  let user = await User.findOne({ googleId });

  // If not found, check whether an email account already exists
  if (!user) {
    user = await User.findOne({ email });

    if (user) {
      // Link only when the Google email is verified
      if (user.googleId && user.googleId !== googleId) {
        return res.status(409).json({
          success: false,
          message: "This email is linked to another Google account",
        });
      }

      user.googleId = googleId;
    }
  }

  if (user) {
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated",
      });
    }

    user.name = name;
    user.avatar = payload.picture || user.avatar;
    user.isEmailVerified = true;
    user.lastLoginAt = new Date();

    await user.save();
  } else {
    user = await User.create({
      googleId,
      name,
      email,
      avatar: payload.picture || "",
      isEmailVerified: true,
      isActive: true,
      lastLoginAt: new Date(),
    });
  }

  return authenticateUser(
    res,
    user,
    "Google authentication successful"
  );
});

// ==========================================
// EMAIL REGISTER
// ==========================================

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Validate input
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required",
    });
  }

  const trimmedName = name.trim();
  const normalizedEmail = email.toLowerCase().trim();

  if (!trimmedName) {
    return res.status(400).json({
      success: false,
      message: "Please enter your name",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must contain at least 8 characters",
    });
  }

  // Check existing account
  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "An account with this email already exists. Please login.",
    });
  }

  // Password hashing happens in the User model pre-save hook
  const user = await User.create({
    name: trimmedName,
    email: normalizedEmail,
    password,
    avatar: "",
    isEmailVerified: false,
    isActive: true,
    lastLoginAt: new Date(),
  });

  return authenticateUser(
    res,
    user,
    "Account created successfully"
  );
});

// ==========================================
// EMAIL LOGIN
// ==========================================

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
  }

  const normalizedEmail = email.toLowerCase().trim();

  // Password is excluded by default in the User schema
  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  // Use a generic error to avoid revealing account existence
  if (!user || !user.password) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: "Your account has been deactivated",
    });
  }

  const isPasswordCorrect = await user.comparePassword(password);

  if (!isPasswordCorrect) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  user.lastLoginAt = new Date();
  await user.save();

  return authenticateUser(
    res,
    user,
    "Login successful"
  );
});

// ==========================================
// LOGOUT
// ==========================================

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("kavachTagToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

// ==========================================
// GET LOGGED-IN USER
// ==========================================

export const getCurrentUser = asyncHandler(async (req, res) => {
  const userId = req.user?._id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized. Please login first.",
    });
  }

  const user = await User.findById(userId).select("-__v");

  if (!user || !user.isActive) {
    return res.status(401).json({
      success: false,
      message: "User account not found or inactive",
    });
  }

  return res.status(200).json({
    success: true,
    user: getSafeUser(user),
  });
});
