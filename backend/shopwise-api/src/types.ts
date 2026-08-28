// Request validation schemas and response DTOs

import { z } from "zod";

// ---- Requests ----
export const registerSchema = z.object({
  email: z.string(),
  password: z.string(),
  fullName: z.string(),
});

export type RegisterRequest = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string(),
  password: z.string(),
});

export type LoginRequest = z.infer<typeof loginSchema>;

export const createProductSchema = z.object({
  name: z.string(),
  description: z.string().nullable().optional(),
  price: z.number(),
  stock: z.number().int(),
  imageUrl: z.string().nullable().optional(),
  categoryId: z.number().int(),
});

export type CreateProductRequest = z.infer<typeof createProductSchema>;

export const addToCartSchema = z.object({
  productId: z.number().int(),
  quantity: z.number().int(),
});

export type AddToCartRequest = z.infer<typeof addToCartSchema>;

// ---- Responses ----
export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: string;
}

export interface ProductResponse {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
}

export interface CartItemResponse {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface CartResponse {
  cartId: number;
  items: CartItemResponse[];
  total: number;
}

export interface OrderItemResponse {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderResponse {
  id: number;
  status: string;
  totalAmount: number;
  createdAt: Date;
  items: OrderItemResponse[];
}
