import type { NextRequest } from "next/server";
import { created, handleApiError, ok } from "@/lib/http/api-response";
import {
  adminOrderQuerySchema,
  createOrderSchema,
  trackOrderQuerySchema,
  updateOrderStatusSchema,
} from "@/lib/validators";
import { requireAdmin } from "@/server/auth/require-admin";
import { orderService } from "@/server/services/order.service";

export const orderController = {
  async createOrder(request: NextRequest) {
    try {
      const body = await request.json();
      const input = createOrderSchema.parse(body);
      const result = await orderService.createOrder(input);
      return created(result);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async trackOrder(request: NextRequest) {
    try {
      const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
      const query = trackOrderQuerySchema.parse(rawQuery);
      const result = await orderService.trackOrder(query.orderNumber, query.phone);
      return ok(result);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async adminListOrders(request: NextRequest) {
    try {
      await requireAdmin(request);
      const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
      const query = adminOrderQuerySchema.parse(rawQuery);
      const result = await orderService.listOrders(query);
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

  async adminUpdateOrderStatus(request: NextRequest, id: string) {
    try {
      await requireAdmin(request);
      const body = await request.json();
      const input = updateOrderStatusSchema.parse(body);
      const updated = await orderService.updateOrderStatus(id, input.status);
      return ok(updated);
    } catch (error) {
      return handleApiError(error);
    }
  },
};
