import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { HttpError } from "./lib/HttpError.js";
import { isAllowedOrigin, originGuard } from "./middleware/originGuard.js";
import authRouter from "./routes/auth.js";
import contractsRouter from "./routes/contracts.js";

const app = express();
const clientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));
const clientIndex = path.join(clientDist, "index.html");

app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors((request, callback) => {
    callback(null, {
      origin: !request.header("origin") || isAllowedOrigin(request),
      credentials: true,
    });
  }),
);
app.use(originGuard);
app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.get("/api/health", (request, response) => {
  response.json({ status: "ok" });
});
app.use("/api/auth", authRouter);
app.use("/api/contracts", contractsRouter);
app.use("/api", (request, response, next) => {
  next(new HttpError(404, "API route not found."));
});

if (existsSync(clientIndex)) {
  app.use(express.static(clientDist, { index: false }));
  app.get("/{*path}", (request, response, next) => {
    if (request.method !== "GET") {
      return next();
    }
    return response.sendFile(clientIndex);
  });
}

app.use((request, response, next) => {
  next(new HttpError(404, "Page not found."));
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof HttpError) {
    return response.status(error.status).json({ error: error.message });
  }
  if (error.name === "MulterError") {
    const isTooLarge = error.code === "LIMIT_FILE_SIZE";
    const message =
      isTooLarge
        ? "File exceeds the 10 MB upload limit."
        : "Upload a single PDF or DOCX file.";
    return response.status(isTooLarge ? 413 : 400).json({ error: message });
  }
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ error: "Request body must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return response.status(413).json({ error: "Request body is too large." });
  }
  if (error.code === 11000) {
    return response.status(409).json({ error: "An account with that email already exists." });
  }
  if (error.name === "ValidationError") {
    return response.status(400).json({ error: "The submitted data is invalid." });
  }

  console.error("Unhandled server error:", error);
  return response.status(500).json({ error: "An unexpected server error occurred." });
});

export default app;

