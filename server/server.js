import app from "./app.js";
import mongoose from "mongoose";

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`NEXI Network server running on http://localhost:${PORT}`);
});

async function gracefulShutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(() => {
    console.log("HTTP server closed.");
    mongoose.connection.close(false).then(() => {
      console.log("MongoDB disconnected.");
      process.exit(0);
    });
  });
  setTimeout(() => process.exit(1), 10000);
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
