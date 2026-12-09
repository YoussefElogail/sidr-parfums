import { catalogController } from "@/server/controllers/catalog.controller";

export async function GET() {
  return catalogController.listCategories();
}
