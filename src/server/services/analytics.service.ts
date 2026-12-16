import { getStoreRepository } from "@/server/repositories";
import type { AnalyticsDTO } from "@/types/store";

export const analyticsService = {
  async getDashboardOverview(): Promise<AnalyticsDTO> {
    const repo = getStoreRepository();
    const [ordersResult, productsResult, settings, messages, pendingReviewsCount] =
      await Promise.all([
        repo.listOrders({ page: 1, limit: 100 }),
        repo.listProducts({ includeInactive: true, page: 1, limit: 100 }),
        repo.getSettings(),
        repo.listContactMessages(),
        repo.countPendingReviews(),
      ]);

    const orders = ordersResult.items;
    const products = productsResult.items;
    const defaultThreshold = settings.siteConfig?.defaultLowStockThreshold ?? 5;

    const nonCancelledOrders = orders.filter((o) => o.status !== "CANCELLED");
    const totalRevenueEgp = nonCancelledOrders.reduce(
      (sum, o) => sum + o.total,
      0
    );
    const newOrdersCount = orders.filter((o) => o.status === "NEW").length;
    const unreadMessagesCount = messages.filter((m) => !m.isRead).length;
    const averageOrderValueEgp = nonCancelledOrders.length
      ? Math.round(totalRevenueEgp / nonCancelledOrders.length)
      : 0;

    // Respect per-variant low-stock warning threshold
    const lowStockVariants = products.flatMap((product) =>
      product.variants
        .filter((v) => {
          const threshold = v.lowStockThreshold ?? defaultThreshold;
          return v.stockQty <= threshold;
        })
        .map((v) => ({
          productId: product.id,
          productNameEn: product.nameEn,
          productNameAr: product.nameAr,
          variantId: v.id,
          label: v.label,
          sku: v.sku,
          stockQty: v.stockQty,
          lowStockThreshold: v.lowStockThreshold ?? defaultThreshold,
        }))
    );

    const salesMap = new Map<
      string,
      {
        productId: string | null;
        name: string;
        unitsSold: number;
        revenueEgp: number;
        imageUrl: string | null;
      }
    >();

    for (const order of nonCancelledOrders) {
      for (const item of order.items) {
        const key = item.productId ?? item.productNameSnapshot;
        const existing = salesMap.get(key) ?? {
          productId: item.productId,
          name: item.productNameSnapshot,
          unitsSold: 0,
          revenueEgp: 0,
          imageUrl: item.imageSnapshot,
        };
        existing.unitsSold += item.quantity;
        existing.revenueEgp += item.unitPrice * item.quantity;
        salesMap.set(key, existing);
      }
    }

    const topProducts = [...salesMap.values()]
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5);

    return {
      totalRevenueEgp: Math.round(totalRevenueEgp),
      totalOrders: orders.length,
      newOrdersCount,
      averageOrderValueEgp,
      conversionRate: 4.2,
      unreadMessagesCount,
      pendingReviewsCount,
      lowStockVariants,
      topProducts,
      recentOrders: orders.slice(0, 8),
    };
  },
};
