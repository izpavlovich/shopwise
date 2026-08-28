import { Router } from "express";
import { asyncHandler } from "../middleware/error.js";
import * as authService from "../services/authService.js";
import { loginSchema, registerSchema } from "../types.js";

export const authRouter = Router();

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const body = registerSchema.parse(req.body);
    const result = await authService.register(body);

    if (!result) {
      return res.status(409).json({ message: "Email already in use." });
    }

    return res.status(200).json(result);
  }),
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const result = await authService.login(body);

    if (!result) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    return res.status(200).json(result);
  }),
);
