import type { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http/api-response";
import {
  createCategorySchema,
  createProductSchema,
  productQuerySchema,
  updateCategorySchema,
  updateProductSchema,
} from "@/lib/validators";
import { requireAdmin } from "@/server/auth/require-admin";
import { catalogService } from "@/server/services/catalog.service";

export const catalogController = {
  async listCategories() {
    try {
      const categories = await catalogService.listCategories();
      return ok(categories);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async listProducts(request: NextRequest, includeInactive = false) {
    try {
      const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
      const parsed = productQuerySchema.parse(rawQuery);
      const result = await catalogService.listProducts({
        ...parsed,
        includeInactive,
      });
      return ok(result.items, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getProductBySlug(slug: string) {
    try {
      const data = await catalogService.getProductDetailsBySlug(slug);
      return ok(data);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminListProducts(request: NextRequest) {
    try {
      await requireAdmin(request);
      return this.listProducts(request, true);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminCreateProduct(request: NextRequest) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = createProductSchema.parse(body);
      const product = await catalogService.createProduct(input);
      return created(product);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminUpdateProduct(request: NextRequest, id: string) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = updateProductSchema.parse(body);
      const product = await catalogService.updateProduct(id, input);
      return ok(product);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminDeleteProduct(request: NextRequest, id: string) {
    try {
      await requireAdmin(request);
      await catalogService.deleteProduct(id);
      return ok({ deleted: true, id });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminListCategories(request: NextRequest) {
    try {
      await requireAdmin(request);
      const categories = await catalogService.listCategories();
      return ok(categories);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminCreateCategory(request: NextRequest) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = createCategorySchema.parse(body);
      const category = await catalogService.createCategory(input);
      return created(category);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminUpdateCategory(request: NextRequest, id: string) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = updateCategorySchema.parse(body);
      const category = await catalogService.updateCategory(id, input);
      return ok(category);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminDeleteCategory(request: NextRequest, id: string) {
    try {
      await requireAdmin(request);
      await catalogService.deleteCategory(id);
      return ok({ deleted: true, id });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
