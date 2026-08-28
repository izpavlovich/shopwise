import path from "node:path";
import { fileURLToPath } from "node:url";

// This module lives in src/ (run via tsx) or dist/ (compiled) — both are one
// level below the package root, so public/ resolves to ../public in either case.
const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const PUBLIC_DIR = path.join(packageRoot, "public");

function parseConnectionString(cs: string): string {
  const parts = Object.fromEntries(
    cs
      .split(";")
      .map((kv) => kv.trim())
      .filter(Boolean)
      .map((kv) => {
        const idx = kv.indexOf("=");
        return [
          kv.slice(0, idx).trim().toLowerCase(),
          kv.slice(idx + 1).trim(),
        ];
      }),
  );

  const host = parts["host"] ?? "localhost";
  const port = parts["port"] ?? "5432";
  const database = parts["database"] ?? "shopwise";
  const user = parts["username"] ?? parts["user id"] ?? "shopwise";
  const password = parts["password"] ?? "shopwise123";

  return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(
    password,
  )}@${host}:${port}/${database}`;
}

function resolveDatabaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const cs = process.env.ConnectionStrings__Default;
  if (cs) return parseConnectionString(cs);

  return "postgresql://shopwise:shopwise123@localhost:5432/shopwise";
}

// Prisma reads DATABASE_URL from env at client construction, so make sure it is
// populated before PrismaClient is instantiated (see db.ts import order).
process.env.DATABASE_URL = resolveDatabaseUrl();

export const config = {
  port: Number(process.env.PORT ?? 8080),
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: process.env.DATABASE_URL,
  jwt: {
    key: process.env.Jwt__Key ?? "superSecretKeyThatShouldBeInVaultNotHere",
    issuer: process.env.Jwt__Issuer ?? "ShopWise",
    audience: process.env.Jwt__Audience ?? "ShopWise",
  },
  gemini: {
    apiKey: process.env.Gemini__ApiKey ?? "",
  },
  paths: {
    publicDir: PUBLIC_DIR,
    imagesDir: path.join(PUBLIC_DIR, "images"),
    // URL path the frontend uses to fetch images (proxied by Vite to /images).
    imagesUrlPrefix: "/images",
  },
};
