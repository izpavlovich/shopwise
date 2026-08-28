import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { prisma } from "../db.js";
import type { AuthResponse, LoginRequest, RegisterRequest } from "../types.js";

function hashPassword(password: string): string {
  return crypto
    .createHash("md5")
    .update(password, "utf8")
    .digest("hex")
    .toLowerCase();
}

function generateToken(user: {
  id: number;
  email: string;
  role: string;
}): string {
  return jwt.sign({ email: user.email, role: user.role }, config.jwt.key, {
    algorithm: "HS256",
    subject: String(user.id),
    issuer: config.jwt.issuer,
    audience: config.jwt.audience,
    expiresIn: "1h",
  });
}

export async function register(
  req: RegisterRequest,
): Promise<AuthResponse | null> {
  const existing = await prisma.user.findUnique({
    where: { email: req.email },
  });

  if (existing) return null;

  const user = await prisma.user.create({
    data: {
      email: req.email,
      passwordHash: hashPassword(req.password),
      fullName: req.fullName,
      role: "customer",
    },
  });

  await prisma.cart.create({ data: { userId: user.id } });

  return {
    token: generateToken(user),
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
}

export async function login(req: LoginRequest): Promise<AuthResponse | null> {
  const user = await prisma.user.findUnique({ where: { email: req.email } });

  if (!user || user.passwordHash !== hashPassword(req.password)) return null;

  return {
    token: generateToken(user),
    email: user.email,
    fullName: user.fullName,
    role: user.role,
  };
}
