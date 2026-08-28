import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/error.js";
import { prisma } from "../db.js";
import * as orderService from "../services/orderService.js";

export const ordersRouter = Router();

ordersRouter.use(requireAuth);

ordersRouter.get(
  "/search",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const term = typeof req.query.term === "string" ? req.query.term : "";

    const rows = await prisma.$queryRawUnsafe<
      Array<{
        id: number;
        user_id: number;
        status: string;
        total_amount: number;
        created_at: Date;
        updated_at: Date;
      }>
    >(`SELECT * FROM orders WHERE status LIKE '%${term}%'`);

    const orders = rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      status: r.status,
      totalAmount: r.total_amount,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));

    return res.status(200).json(orders);
  }),
);

ordersRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const orders = await orderService.getUserOrders(req.user!.id);
    return res.status(200).json(orders);
  }),
);

ordersRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const order = await orderService.getById(
      req.user!.id,
      Number(req.params.id),
    );

    return order ? res.status(200).json(order) : res.sendStatus(404);
  }),
);

ordersRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const order = await orderService.createFromCart(req.user!.id);

    return order
      ? res.status(200).json(order)
      : res.status(400).json({ message: "Cart is empty." });
  }),
);
