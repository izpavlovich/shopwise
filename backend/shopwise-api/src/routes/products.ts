import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";
import * as productService from "../services/productService.js";
import { createProductSchema } from "../types.js";

export const productsRouter = Router();

productsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const results = await productService.getAll(search);
    return res.status(200).json(results);
  }),
);

productsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const product = await productService.getById(Number(req.params.id));
    return product ? res.status(200).json(product) : res.sendStatus(404);
  }),
);

productsRouter.post(
  "/",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const body = createProductSchema.parse(req.body);
    const result = await productService.create(body);
    return res.status(200).json(result);
  }),
);

productsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const deleted = await productService.remove(Number(req.params.id));
    return deleted ? res.sendStatus(204) : res.sendStatus(404);
  }),
);

productsRouter.post(
  "/:id/generate-image",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const updated = await productService.generateImage(Number(req.params.id));
    return updated ? res.status(200).json(updated) : res.sendStatus(404);
  }),
);
