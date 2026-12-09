export type DataProviderType = "demo" | "prisma";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  return "sidr-demo-dev-secret-change-in-production-32chars";
}

export const env = {
  dataProvider: (
    process.env.DATA_PROVIDER === "prisma" ? "prisma" : "demo"
  ) as DataProviderType,
  isDemoMode: process.env.DATA_PROVIDER !== "prisma",
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret: getJwtSecret(),
  adminEmail: process.env.ADMIN_EMAIL ?? "admin@sidrparfums.com",
  adminPassword: process.env.ADMIN_PASSWORD ?? "SidrAdmin2026!",
  nodeEnv: process.env.NODE_ENV ?? "development",
};
