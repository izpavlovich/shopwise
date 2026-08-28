import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";
import { prisma } from "../db.js";
import * as images from "./imageGenerationService.js";
import type { CreateProductRequest, ProductResponse } from "../types.js";

export async function getAll(search?: string): Promise<ProductResponse[]> {
  const products = await prisma.product.findMany({
    where: {
      isDeleted: false,
      ...(search && search.trim() ? { name: { contains: search } } : {}),
    },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    stock: p.stock,
    imageUrl: p.imageUrl,
    categoryId: p.categoryId,
    categoryName: "Unknown",
  }));
}

export async function getById(id: number): Promise<ProductResponse | null> {
  const product = await prisma.product.findFirst({
    where: { id, isDeleted: false },
    include: { category: true },
  });

  if (!product) return null;

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    imageUrl: product.imageUrl,
    categoryId: product.categoryId,
    categoryName: product.category?.name ?? "Unknown",
  };
}

export async function create(
  req: CreateProductRequest,
): Promise<ProductResponse> {
  const product = await prisma.product.create({
    data: {
      name: req.name,
      description: req.description ?? null,
      price: req.price,
      stock: req.stock,
      imageUrl: req.imageUrl ?? null,
      categoryId: req.categoryId,
    },
  });

  const category = await prisma.category.findUnique({
    where: { id: req.categoryId },
  });

  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    stock: product.stock,
    imageUrl: product.imageUrl,
    categoryId: product.categoryId,
    categoryName: category?.name ?? "Unknown",
  };
}

export async function remove(id: number): Promise<boolean> {
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) return false;

  await prisma.product.update({ where: { id }, data: { isDeleted: true } });

  return true;
}

export async function generateImage(
  id: number,
  signal?: AbortSignal,
): Promise<ProductResponse | null> {
  const product = await prisma.product.findFirst({
    where: { id, isDeleted: false },
    include: { category: true },
  });

  if (!product) return null;

  const prompt =
    `Studio product photograph of ${product.name}. ${product.description ?? ""}. ` +
    "Centered on a clean white background, soft shadows, e-commerce catalog style, no text, no watermark.";

  const image = await images.generate(prompt, signal);

  const ext = image.mimeType.includes("jpeg") ? "jpg" : "png";
  const fileName = `${product.id}.${ext}`;
  await fs.mkdir(config.paths.imagesDir, { recursive: true });
  await fs.writeFile(path.join(config.paths.imagesDir, fileName), image.bytes);

  const imageUrl = `${config.paths.imagesUrlPrefix}/${fileName}`;
  const updated = await prisma.product.update({
    where: { id: product.id },
    data: { imageUrl },
  });

  return {
    id: updated.id,
    name: updated.name,
    description: updated.description,
    price: updated.price,
    stock: updated.stock,
    imageUrl: updated.imageUrl,
    categoryId: updated.categoryId,
    categoryName: product.category?.name ?? "Unknown",
  };
}
