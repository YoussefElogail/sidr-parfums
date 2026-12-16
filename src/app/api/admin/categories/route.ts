import type { NextRequest } from "next/server";
import { catalogController } from "@/server/controllers/catalog.controller";

export async function GET(request: NextRequest) {
  return catalogController.adminListCategories(request);
}

export async function POST(request: NextRequest) {
  return catalogController.adminCreateCategory(request);
}
