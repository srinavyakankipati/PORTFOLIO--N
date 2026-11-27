import { HttpError } from "../lib/HttpError.js";

const allowedOrigins = new Set(
  (process.env.CLIENT_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

export function isAllowedOrigin(request) {
  const origin = request.get("origin");
  if (!origin) {
    return true;
  }

  const ownOrigin = `${request.protocol}://${request.get("host")}`;
  if (origin === ownOrigin || allowedOrigins.has(origin)) {
    return true;
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      const parsedOrigin = new URL(origin);
      return (
        parsedOrigin.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(parsedOrigin.hostname)
      );
    } catch {
      return false;
    }
  }

  return false;
}

export function originGuard(request, response, next) {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method) && !isAllowedOrigin(request)) {
    return next(new HttpError(403, "This origin is not allowed to submit changes."));
  }
  return next();
}

export { allowedOrigins };
