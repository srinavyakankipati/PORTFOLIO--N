import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { HttpError } from "../lib/HttpError.js";

export const AUTH_COOKIE = "contract_review_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export function setSessionCookie(response, token) {
  response.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_MS,
  });
}

export function clearSessionCookie(response) {
  response.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function authenticate(request, response, next) {
  const token = request.cookies[AUTH_COOKIE];
  if (!token) {
    return next(new HttpError(401, "Please sign in to continue."));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("_id name email");
    if (!user) {
      return next(new HttpError(401, "Your session is no longer valid. Please sign in again."));
    }

    request.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return next(new HttpError(401, "Your session is no longer valid. Please sign in again."));
    }
    return next(error);
  }
}

export function createSessionToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: "7d",
  });
}
