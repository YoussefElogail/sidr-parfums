import { NotFoundError } from "@/lib/http/errors";
import { getStoreRepository } from "@/server/repositories";
import type {
  CreateCategoryData,
  CreateProductData,
  UpdateCategoryData,
  UpdateProductData,
} from "@/server/repositories/store.repository";
import type { ProductQueryParams } from "@/types/store";

export const catalogService = {
  async listCategories() {
    const repo = getStoreRepository();
    return repo.listCategories();
  },

  async createCategory(data: CreateCategoryData) {
    const repo = getStoreRepository();
    return repo.createCategory(data);
  },

  async updateCategory(id: string, data: UpdateCategoryData) {
    const repo = getStoreRepository();
    return repo.updateCategory(id, data);
  },

  async deleteCategory(id: string) {
    const repo = getStoreRepository();
    await repo.deleteCategory(id);
  },

  async listProducts(params: ProductQueryParams) {
    const repo = getStoreRepository();
    return repo.listProducts(params);
  },

  async getProductDetailsBySlug(slug: string) {
    const repo = getStoreRepository();
    const product = await repo.getProductBySlug(slug);
    if (!product) {
      throw new NotFoundError(`Fragrance "${slug}" not found`);
    }

    const relatedResult = await repo.listProducts({
      category: product.categoryId,
      limit: 5,
    });
    const related = relatedResult.items
      .filter((p) => p.id !== product.id)
      .slice(0, 4);

    return { product, related };
  },

  async createProduct(data: CreateProductData) {
    const repo = getStoreRepository();
    return repo.createProduct(data);
  },

  async updateProduct(id: string, data: UpdateProductData) {
    const repo = getStoreRepository();
    return repo.updateProduct(id, data);
  },

  async deleteProduct(id: string) {
    const repo = getStoreRepository();
    await repo.deleteProduct(id);
  },
};
