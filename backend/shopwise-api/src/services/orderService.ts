import { prisma } from "../db.js";
import type { OrderResponse } from "../types.js";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type OrderWithItems = {
  id: number;
  status: string;
  totalAmount: number;
  createdAt: Date;
  items: Array<{
    productId: number;
    quantity: number;
    unitPrice: number;
    product: { name: string } | null;
  }>;
};

function mapOrder(o: OrderWithItems): OrderResponse {
  return {
    id: o.id,
    status: o.status,
    totalAmount: o.totalAmount,
    createdAt: o.createdAt,
    items: o.items.map((i) => ({
      productId: i.productId,
      productName: i.product?.name ?? "Unknown",
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      subtotal: i.unitPrice * i.quantity,
    })),
  };
}

export async function createFromCart(
  userId: number,
): Promise<OrderResponse | null> {
  const cart = await prisma.cart.findFirst({
    where: { userId },
    include: { items: { include: { product: true } } },
  });

  if (!cart || cart.items.length === 0) return null;

  // Simulate payment gateway latency. Both concurrent requests read the cart
  // above before either commits — this is the window that makes the
  // double-submit bug reproducible.
  await sleep(2000);

  const total = cart.items.reduce(
    (sum, i) => sum + (i.product?.price ?? 0) * i.quantity,
    0,
  );

  const order = await prisma.order.create({
    data: { userId, totalAmount: total, status: "pending" },
  });

  for (const item of cart.items) {
    await prisma.orderItem.create({
      data: {
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.product?.price ?? 0,
      },
    });

    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } },
    });
  }

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  return getById(userId, order.id);
}

export async function getUserOrders(userId: number): Promise<OrderResponse[]> {
  const orders = await prisma.order.findMany({
    where: { userId },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  return orders.map(mapOrder);
}

export async function getById(
  userId: number,
  orderId: number,
): Promise<OrderResponse | null> {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: { include: { product: true } } },
  });

  return order ? mapOrder(order) : null;
}
