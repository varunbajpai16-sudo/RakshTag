
import "dotenv/config";
import { createServer } from "http";
import app from "./app.js";
import { connectToDatabase } from "./Db/Db_Connection.js";
import { initializeSocket } from "./config/socket.js";

const PORT = process.env.PORT || 5000;

try {
  await connectToDatabase();
} catch (error) {
  console.warn(
    "⚠️ Starting server without database connection. Set a valid DB_URL in .env or start MongoDB:",
    error.message
  );
}

const httpServer = createServer(app);

// Initialize Socket.IO
initializeSocket(httpServer);

app.get("/", (req, res) => {
  res.send("Hello World! KAVACHTAG Backend is running.");
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log("🔌 Socket.IO is ready");
});
