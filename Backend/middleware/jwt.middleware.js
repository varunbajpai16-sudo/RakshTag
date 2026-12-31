

import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";

import User from "../model/user.model.js";

const getCookieOptions = (path = "/") => {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path,
  };
};

// Verify short-lived Access JWT and authenticate user
export const verifyJWT = asyncHandler(async (req, res, next) => {
  // 1. Get access token from HTTP-only cookie
  const token = req.cookies?.findsatuToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      code: "ACCESS_TOKEN_MISSING",
      message: "Authentication required. Please login.",
    });
  }

  // 2. Verify JWT signature & algorithm
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    // Only clear the access token cookie; keep refresh token cookie for silent renewal
    res.clearCookie("findsatuToken", getCookieOptions("/"));

    const isExpired = error.name === "TokenExpiredError";

    return res.status(401).json({
      success: false,
      code: isExpired ? "ACCESS_TOKEN_EXPIRED" : "ACCESS_TOKEN_INVALID",
      message: isExpired
        ? "Access token expired."
        : "Invalid authentication token.",
    });
  }

  // 3. Validate decoded user ID and enforce access token type
  if (!decoded?.sub || decoded.type !== "access") {
    res.clearCookie("findsatuToken", getCookieOptions("/"));
    return res.status(401).json({
      success: false,
      code: "ACCESS_TOKEN_INVALID",
      message: "Invalid authentication token.",
    });
  }

  // 4. Find user in database
  const user = await User.findById(decoded.sub).select("-__v");

  if (!user) {
    res.clearCookie("findsatuToken", getCookieOptions("/"));
    return res.status(401).json({
      success: false,
      code: "USER_NOT_FOUND",
      message: "User account not found. Please login again.",
    });
  }

  // 5. Check account status
  if (!user.isActive) {
    res.clearCookie("findsatuToken", getCookieOptions("/"));
    res.clearCookie("findsatuRefreshToken", getCookieOptions("/api/auth"));

    return res.status(403).json({
      success: false,
      message: "Your account has been deactivated.",
    });
  }

  // 6. Attach authenticated user to request
  req.user = user;

  // 7. Continue to next middleware/controller
  next();
});
