// PrismaClient singleton.
//
// Importing ./config first ensures process.env.DATABASE_URL is populated before
// the client is constructed.
import "./config.js";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
