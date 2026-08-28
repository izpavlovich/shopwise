import { prisma } from "../db.js";
import type { AddToCartRequest, CartResponse } from "../types.js";

export async function getCart(userId: number): Promise<CartResponse | null> {
  const cart = await prisma.cart.findFirst({
    where: { userId },
    include: { items: { include: { product: true } } },
  });

  if (!cart) return null;

  const items = cart.items.map((i) => ({
    productId: i.productId,
    productName: i.product.name,
    unitPrice: i.product.price,
    quantity: i.quantity,
    subtotal: i.product.price * i.quantity,
  }));

  return {
    cartId: cart.id,
    items,
    total: items.reduce((sum, i) => sum + i.subtotal, 0),
  };
}

export async function addItem(
  userId: number,
  req: AddToCartRequest,
): Promise<CartResponse | null> {
  const cart = await prisma.cart.findFirst({
    where: { userId },
    include: { items: true },
  });

  if (!cart) return null;

  const existing = cart.items.find((i) => i.productId === req.productId);

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + req.quantity },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: req.productId,
        quantity: req.quantity,
      },
    });
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { updatedAt: new Date() },
  });

  return getCart(userId);
}

export async function removeItem(
  userId: number,
  productId: number,
): Promise<boolean> {
  const cart = await prisma.cart.findFirst({
    where: { userId },
    include: { items: true },
  });

  if (!cart) return false;

  const item = cart.items.find((i) => i.productId === productId);

  if (!item) return false;

  await prisma.cartItem.delete({ where: { id: item.id } });

  return true;
}

export async function clearCart(userId: number): Promise<boolean> {
  const cart = await prisma.cart.findFirst({ where: { userId } });

  if (!cart) return false;

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  return true;
}
