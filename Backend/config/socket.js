
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL,
      credentials: true,
    },
  });

  // Authenticate every socket connection using existing JWT cookie
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie || "";

      const tokenCookie = cookieHeader
        .split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith("findsatuToken="));

      if (!tokenCookie) {
        return next(new Error("ACCESS_TOKEN_MISSING"));
      }

      const token = decodeURIComponent(
        tokenCookie.substring("findsatuToken=".length)
      );

      let decoded;
      try {
        decoded = jwt.verify(
          token,
          process.env.JWT_SECRET,
          { algorithms: ["HS256"] }
        );
      } catch (verifyError) {
        if (verifyError.name === "TokenExpiredError") {
          return next(new Error("ACCESS_TOKEN_EXPIRED"));
        }
        return next(new Error("ACCESS_TOKEN_INVALID"));
      }

      if (!decoded.sub || decoded.type !== "access") {
        return next(new Error("ACCESS_TOKEN_INVALID"));
      }

      // Assign authenticated user ID to socket
      socket.userId = decoded.sub;

      console.log("🔐 Socket authenticated:", socket.userId);

      next();
    } catch (error) {
      console.error("❌ Socket authentication failed:", error.message);
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    console.log("🟢 User connected:", socket.id);

    console.log("👤 AUTHENTICATED USER ID:", socket.userId);

    const room = `user:${socket.userId}`;

    socket.join(room);

    console.log("🏠 SOCKET JOINED ROOM:", room);

    socket.on("disconnect", (reason) => {
      console.log("🔴 User disconnected:", reason);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};
