
import crypto from "crypto";
import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

import User from "../model/user.model.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const MAX_ACTIVE_SESSIONS = 5;

const parseDurationMs = (value, fallbackMs) => {
  if (!value || typeof value !== "string") return fallbackMs;
  const match = value.trim().match(/^(\d+)\s*([smhd])$/i);
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unitMs = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return amount * unitMs[match[2].toLowerCase()];
};

const getAccessTokenExpiry = () => process.env.ACCESS_TOKEN_EXPIRY || "15m";
const getRefreshTokenExpiry = () => process.env.REFRESH_TOKEN_EXPIRY || "7d";

const getAccessTokenMaxAgeMs = () =>
  parseDurationMs(getAccessTokenExpiry(), 15 * 60 * 1000);
const getRefreshTokenMaxAgeMs = () =>
  parseDurationMs(getRefreshTokenExpiry(), 7 * 24 * 60 * 60 * 1000);

const getAccessSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in environment variables");
  }
  return process.env.JWT_SECRET;
};

const getRefreshSecret = () => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error(
      "JWT_REFRESH_SECRET is missing in environment variables. Configure a separate strong secret for refresh tokens."
    );
  }
  return process.env.JWT_REFRESH_SECRET;
};

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Cookie configuration evaluated at runtime so env vars are always respected
const getBaseCookieOptions = (path = "/") => {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path,
  };
};

const getAccessCookieOptions = () => ({
  ...getBaseCookieOptions("/"),
  maxAge: getAccessTokenMaxAgeMs(),
});

const getRefreshCookieOptions = () => ({
  ...getBaseCookieOptions("/api/auth"),
  maxAge: getRefreshTokenMaxAgeMs(),
});

const clearAuthCookies = (res) => {
  res.clearCookie("findsatuToken", getBaseCookieOptions("/"));
  res.clearCookie("findsatuRefreshToken", getBaseCookieOptions("/api/auth"));
};

// Generate short-lived Access JWT
const generateAccessToken = (userId) =>
  jwt.sign(
    { sub: userId.toString(), type: "access" },
    getAccessSecret(),
    { algorithm: "HS256", expiresIn: getAccessTokenExpiry() }
  );

// Generate long-lived Refresh JWT + hashed DB record
const generateRefreshToken = (userId) => {
  const jti = crypto.randomUUID();
  const token = jwt.sign(
    { sub: userId.toString(), jti, type: "refresh" },
    getRefreshSecret(),
    { algorithm: "HS256", expiresIn: getRefreshTokenExpiry() }
  );

  return {
    token,
    jti,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + getRefreshTokenMaxAgeMs()),
  };
};

// Persist hashed refresh token while pruning expired sessions and capping active devices
const persistRefreshToken = async (userId, refreshEntry) => {
  const now = new Date();
  await User.findByIdAndUpdate(userId, {
    $pull: { refreshTokens: { expiresAt: { $lte: now } } },
  });
  await User.findByIdAndUpdate(userId, {
    $push: {
      refreshTokens: {
        $each: [
          {
            tokenHash: refreshEntry.tokenHash,
            jti: refreshEntry.jti,
            expiresAt: refreshEntry.expiresAt,
            createdAt: now,
          },
        ],
        $slice: -MAX_ACTIVE_SESSIONS,
      },
    },
  });
};

// Safe user response
const getSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar || "",
  isEmailVerified: user.isEmailVerified,
});

// Shared authentication response (issues Access + Refresh cookies)
const authenticateUser = async (res, user, message) => {
  const accessToken = generateAccessToken(user._id);
  const refreshEntry = generateRefreshToken(user._id);

  await persistRefreshToken(user._id, refreshEntry);

  res.cookie("findsatuToken", accessToken, getAccessCookieOptions());
  res.cookie("findsatuRefreshToken", refreshEntry.token, getRefreshCookieOptions());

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
// REFRESH ACCESS TOKEN (ROTATION + REUSE DETECTION)
// ==========================================

export const refreshToken = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.findsatuRefreshToken;

  if (!incomingToken) {
    return res.status(401).json({
      success: false,
      code: "REFRESH_TOKEN_MISSING",
      message: "Refresh token missing. Please login again.",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(incomingToken, getRefreshSecret(), {
      algorithms: ["HS256"],
    });
  } catch (error) {
    clearAuthCookies(res);
    return res.status(401).json({
      success: false,
      code:
        error.name === "TokenExpiredError"
          ? "REFRESH_TOKEN_EXPIRED"
          : "REFRESH_TOKEN_INVALID",
      message:
        error.name === "TokenExpiredError"
          ? "Session expired. Please login again."
          : "Invalid refresh token. Please login again.",
    });
  }

  if (!decoded?.sub || decoded.type !== "refresh" || !decoded.jti) {
    clearAuthCookies(res);
    return res.status(401).json({
      success: false,
      code: "REFRESH_TOKEN_INVALID",
      message: "Invalid refresh token. Please login again.",
    });
  }

  const incomingHash = hashToken(incomingToken);

  const user = await User.findById(decoded.sub).select("+refreshTokens -__v");

  if (!user) {
    clearAuthCookies(res);
    return res.status(401).json({
      success: false,
      code: "USER_NOT_FOUND",
      message: "User account not found. Please login again.",
    });
  }

  if (!user.isActive) {
    await User.findByIdAndUpdate(user._id, { $set: { refreshTokens: [] } });
    clearAuthCookies(res);
    return res.status(403).json({
      success: false,
      message: "Your account has been deactivated.",
    });
  }

  const storedToken = (user.refreshTokens || []).find(
    (entry) =>
      entry.tokenHash === incomingHash &&
      new Date(entry.expiresAt).getTime() > Date.now()
  );

  // Reuse detection: valid JWT not found in DB means it was already rotated or revoked
  if (!storedToken) {
    await User.findByIdAndUpdate(user._id, { $set: { refreshTokens: [] } });
    clearAuthCookies(res);
    return res.status(401).json({
      success: false,
      code: "REFRESH_TOKEN_REUSED",
      message: "Session invalidated for security. Please login again.",
    });
  }

  // Atomically consume the presented refresh token so concurrent requests cannot reuse it
  const consumedUser = await User.findOneAndUpdate(
    {
      _id: user._id,
      isActive: true,
      "refreshTokens.tokenHash": incomingHash,
    },
    {
      $pull: { refreshTokens: { tokenHash: incomingHash } },
    },
    { new: true }
  ).select("-__v");

  if (!consumedUser) {
    await User.findByIdAndUpdate(user._id, { $set: { refreshTokens: [] } });
    clearAuthCookies(res);
    return res.status(401).json({
      success: false,
      code: "REFRESH_TOKEN_REUSED",
      message: "Session invalidated for security. Please login again.",
    });
  }

  const accessToken = generateAccessToken(consumedUser._id);
  const newRefreshEntry = generateRefreshToken(consumedUser._id);

  await persistRefreshToken(consumedUser._id, newRefreshEntry);

  res.cookie("findsatuToken", accessToken, getAccessCookieOptions());
  res.cookie(
    "findsatuRefreshToken",
    newRefreshEntry.token,
    getRefreshCookieOptions()
  );

  return res.status(200).json({
    success: true,
    message: "Token refreshed successfully",
    user: getSafeUser(consumedUser),
  });
});

// ==========================================
// LOGOUT
// ==========================================

export const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.findsatuRefreshToken;

  if (incomingToken) {
    try {
      const incomingHash = hashToken(incomingToken);
      const decoded = jwt.decode(incomingToken);
      if (decoded?.sub) {
        await User.findByIdAndUpdate(decoded.sub, {
          $pull: { refreshTokens: { tokenHash: incomingHash } },
        });
      }
    } catch {
      // Ignore errors while revoking during logout; cookies are still cleared below
    }
  }

  clearAuthCookies(res);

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
