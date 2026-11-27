import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const port = Number.parseInt(process.env.PORT, 10) || 5001;
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) {
  throw new Error("MONGODB_URI must be set in server/.env.");
}
if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET must be set to a random value of at least 32 bytes.");
}

const { default: app } = await import("./app.js");

try {
  await mongoose.connect(mongoUri);
} catch (error) {
  console.error("Unable to connect to MongoDB:", error.message);
  process.exitCode = 1;
  throw error;
}

const server = app.listen(port, () => {
  console.log(`Contract Review API listening at http://127.0.0.1:${port}/api.`);
});

async function shutDown(signal) {
  console.log(`${signal} received; closing server.`);
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutDown("SIGINT"));
process.on("SIGTERM", () => void shutDown("SIGTERM"));
