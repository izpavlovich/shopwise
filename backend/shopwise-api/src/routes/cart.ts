import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";
import * as cartService from "../services/cartService.js";
import { addToCartSchema } from "../types.js";

export const cartRouter = Router();

cartRouter.use(requireAuth);

cartRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const cart = await cartService.getCart(req.user!.id);
    return cart ? res.status(200).json(cart) : res.sendStatus(404);
  }),
);

cartRouter.post(
  "/items",
  asyncHandler(async (req, res) => {
    const body = addToCartSchema.parse(req.body);
    const cart = await cartService.addItem(req.user!.id, body);
    return cart ? res.status(200).json(cart) : res.sendStatus(404);
  }),
);

cartRouter.delete(
  "/items/:productId",
  asyncHandler(async (req, res) => {
    const removed = await cartService.removeItem(
      req.user!.id,
      Number(req.params.productId),
    );

    return removed ? res.sendStatus(204) : res.sendStatus(404);
  }),
);

cartRouter.delete(
  "/",
  asyncHandler(async (req, res) => {
    await cartService.clearCart(req.user!.id);
    return res.sendStatus(204);
  }),
);
