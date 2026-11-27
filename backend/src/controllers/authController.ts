import bcrypt from "bcryptjs";
import type { Request, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import { User } from "../models/User.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginSchema, parseBody, registerSchema } from "../validators/schemas.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" as const : "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

function issueToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] });
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = parseBody(registerSchema, req.body);
  const email = input.email.toLowerCase();
  if (await User.exists({ email })) {
    res.status(409).json({ success: false, message: "An account with that email already exists" });
    return;
  }
  const user = await User.create({
    username: input.username,
    email,
    password: await bcrypt.hash(input.password, 12),
  });
  res.cookie("token", issueToken(user.id), cookieOptions);
  res.status(201).json({
    success: true,
    data: { user: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt } },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = parseBody(loginSchema, req.body);
  const user = await User.findOne({ email: input.email.toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    res.status(401).json({ success: false, message: "Invalid email or password" });
    return;
  }
  res.cookie("token", issueToken(user.id), cookieOptions);
  res.json({
    success: true,
    data: { user: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt } },
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.userId).select("username email createdAt");
  if (!user) {
    res.status(401).json({ success: false, message: "Account not found" });
    return;
  }
  res.json({ success: true, data: { user: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt } } });
});

export function logout(_req: Request, res: Response): void {
  res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
  res.json({ success: true, message: "Logged out successfully" });
}
