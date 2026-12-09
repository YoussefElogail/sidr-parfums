import { env } from "@/config/env";
import { DemoStoreRepository } from "./demo.repository";
import { PrismaStoreRepository } from "./prisma.repository";
import type { StoreRepository } from "./store.repository";

const demoRepo = new DemoStoreRepository();
const prismaRepo = new PrismaStoreRepository();

/**
 * Dual-Mode repository selector:
 * - DATA_PROVIDER="demo" (default) -> zero-setup DemoStoreRepository
 * - DATA_PROVIDER="prisma" -> PostgreSQL via PrismaStoreRepository
 */
export function getStoreRepository(): StoreRepository {
  return env.dataProvider === "prisma" ? prismaRepo : demoRepo;
}
