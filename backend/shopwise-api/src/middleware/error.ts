import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class ImageGenerationError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = "ImageGenerationError";
  }
}

// Wraps an async route handler so thrown/rejected errors reach the error handler.
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof ImageGenerationError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err instanceof ZodError) {
    return res
      .status(400)
      .json({ message: "Invalid request.", errors: err.issues });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
}
