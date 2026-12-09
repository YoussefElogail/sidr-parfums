import { env } from "@/config/env";
import { ok } from "@/lib/http/api-response";
import { getStoreRepository } from "@/server/repositories";

export async function GET() {
  if (env.dataProvider === "prisma") {
    try {
      const categories = await getStoreRepository().listCategories();
      return ok({
        status: "healthy",
        service: "sidr-parfums-api",
        provider: env.dataProvider,
        dbConnected: true,
        categoriesCount: categories.length,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      return ok(
        {
          status: "degraded",
          service: "sidr-parfums-api",
          provider: env.dataProvider,
          dbConnected: false,
          error: error instanceof Error ? error.message : "Database check failed",
          timestamp: new Date().toISOString(),
        },
        undefined,
        503
      );
    }
  }

  return ok({
    status: "healthy",
    service: "sidr-parfums-api",
    provider: env.dataProvider,
    dbConnected: true,
    timestamp: new Date().toISOString(),
  });
}
