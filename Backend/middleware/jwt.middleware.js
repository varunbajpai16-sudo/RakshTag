

import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";

import User from "../model/user.model.js";

// 🔐 Verify JWT and authenticate user
export const verifyJWT = asyncHandler(async (req, res, next) => {
  // 1️⃣ Get token from HTTP-only cookie
  const token = req.cookies?.kavachTagToken;


  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authentication required. Please login.",
    });
  }

  // 2️⃣ Verify JWT
  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    // Invalid, expired or malformed JWT
    res.clearCookie("kavachTagToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite:
        process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Session expired. Please login again."
          : "Invalid authentication token.",
    });
  }
console.log("Decoded JWT payload:", decoded); // Debugging line
  // 3️⃣ Validate decoded user ID
  if (!decoded?.sub) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    });
  }

  // 4️⃣ Find user in database
  const user = await User.findById(decoded.sub).select(
    "-__v"
  );
console.log("JWT USER ID:", decoded.sub);
console.log("DATABASE:", User.db.name);
console.log("COLLECTION:", User.collection.name);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User account not found. Please login again.",
    });
  }

  // 5️⃣ Check account status
  if (!user.isActive) {
    res.clearCookie("kavachTagToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite:
        process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    });

    return res.status(403).json({
      success: false,
      message: "Your account has been deactivated.",
    });
  }

  // 6️⃣ Attach authenticated user to request
  req.user = user;

  // 7️⃣ Continue to next middleware/controller
  next();
});
