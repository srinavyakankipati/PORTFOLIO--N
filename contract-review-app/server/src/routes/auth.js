import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import { HttpError } from "../lib/HttpError.js";
import {
  AUTH_COOKIE,
  authenticate,
  clearSessionCookie,
  createSessionToken,
  setSessionCookie,
} from "../middleware/authenticate.js";

const router = Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Try again in 15 minutes." },
});
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

function validateCredentials(name, email, password, isRegistration) {
  if (isRegistration && (typeof name !== "string" || !name.trim() || name.trim().length > 80)) {
    throw new HttpError(400, "Enter a name between 1 and 80 characters.");
  }
  if (
    typeof email !== "string" ||
    email.trim().length > 254 ||
    !emailPattern.test(email.trim())
  ) {
    throw new HttpError(400, "Enter a valid email address.");
  }
  if (
    typeof password !== "string" ||
    Buffer.byteLength(password, "utf8") < 10 ||
    Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
  ) {
    throw new HttpError(400, "Password must be at least 10 characters and no more than 72 bytes.");
  }
}

router.post("/register", authLimiter, async (request, response) => {
  const { name, email, password } = request.body ?? {};
  validateCredentials(name, email, password, true);
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.exists({ email: normalizedEmail });
  if (existingUser) {
    throw new HttpError(409, "An account with that email already exists.");
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 12),
  });

  setSessionCookie(response, createSessionToken(user.id));
  response.status(201).json({ user: publicUser(user) });
});

router.post("/login", authLimiter, async (request, response) => {
  const { email, password } = request.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw new HttpError(400, "Enter your email and password.");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Email or password is incorrect.");
  }

  setSessionCookie(response, createSessionToken(user.id));
  response.json({ user: publicUser(user) });
});

router.post("/logout", (request, response) => {
  clearSessionCookie(response);
  response.status(204).end();
});

router.get(
  "/me",
  (request, response, next) => {
    if (!request.cookies[AUTH_COOKIE]) {
      return response.json({ user: null });
    }
    return authenticate(request, response, next);
  },
  (request, response) => {
    response.json({ user: publicUser(request.user) });
  },
);

export default router;
