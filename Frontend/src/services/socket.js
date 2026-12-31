import { io } from "socket.io-client";
import { refreshAccessToken } from "./axios.service.js";

const SOCKET_URL =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

let refreshAttempted = false;

export const socket = io(SOCKET_URL, {
  withCredentials: true,
  autoConnect: false,
  transports: ["polling"],
  reconnection: true,
});

socket.on("connect", () => {
  refreshAttempted = false;
  console.log("🟢 Socket connected:", socket.id);
});

socket.on("connect_error", async (error) => {
  console.error("❌ Socket error:", error.message);

  if (
    !refreshAttempted &&
    (error.message === "ACCESS_TOKEN_EXPIRED" ||
      error.message === "ACCESS_TOKEN_MISSING")
  ) {
    refreshAttempted = true;
    try {
      await refreshAccessToken();
      if (!socket.connected) socket.connect();
    } catch {
      socket.disconnect();
    }
  }
});

export const connectSocket = () => {
  if (!socket.connected) {
    refreshAttempted = false;
    socket.connect();
  }
};

export const disconnectSocket = () => {
  if (socket.connected) socket.disconnect();
};