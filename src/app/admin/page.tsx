"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import { cn, formatCurrency } from "@/lib/utils";
import { useStoreUI } from "@/store/use-store-ui";
import type {
  AnalyticsDTO,
  CategoryDTO,
  CouponDTO,
  CurrencyCode,
  OrderDTO,
  OrderStatusType,
  ProductDTO,
} from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type AdminTab = "overview" | "orders" | "products" | "coupons" | "settings";

const ORDER_STATUSES: OrderStatusType[] = [
  "NEW",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function statusBadgeVariant(status: OrderStatusType) {
  switch (status) {
    case "NEW":
      return "gold";
    case "DELIVERED":
      return "dark";
    case "PREPARING":
    case "SHIPPED":
      return "outline";
    default:
      return "muted";
  }
}

export default function AdminDashboardPage() {
  const locale = useStoreUI((s) => s.locale);
  const currency = useStoreUI((s) => s.currency);
  const settings = useStoreUI((s) => s.settings);
  const setLocale = useStoreUI((s) => s.setLocale);
  const setCurrency = useStoreUI((s) => s.setCurrency);
  const setSettings = useStoreUI((s) => s.setSettings);
  const t = dictionary[locale];

  const [checkingAuth, setCheckingAuth] = React.useState(true);
  const [adminUser, setAdminUser] = React.useState<{
    email: string;
    name: string;
  } | null>(null);

  const [loginEmail, setLoginEmail] = React.useState("admin@sidrparfums.com");
  const [loginPassword, setLoginPassword] = React.useState("SidrAdmin2026!");
  const [loggingIn, setLoggingIn] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState<AdminTab>("overview");
  const [analytics, setAnalytics] = React.useState<AnalyticsDTO | null>(null);
  const [orders, setOrders] = React.useState<OrderDTO[]>([]);
  const [products, setProducts] = React.useState<ProductDTO[]>([]);
  const [categories, setCategories] = React.useState<CategoryDTO[]>([]);
  const [coupons, setCoupons] = React.useState<CouponDTO[]>([]);

  const [orderSearch, setOrderSearch] = React.useState("");
  const [orderStatusFilter, setOrderStatusFilter] = React.useState<string>("");

  // Add Product Dialog state
  const [productModalOpen, setProductModalOpen] = React.useState(false);
  const [newProd, setNewProd] = React.useState({
    categoryId: "cat-oud-oriental",
    slug: "",
    nameEn: "",
    nameAr: "",
    subtitleEn: "Oud • Amber • Musk",
    subtitleAr: "عود • عنبر • مسك",
    descriptionEn: "Small-batch luxury extrait de parfum.",
    descriptionAr: "خلاصة عطر فاخرة بكميات محدودة.",
    concentration: "Extrait de Parfum",
    price50: "2900",
    stock50: "15",
    sku50: "",
  });

  // Add Coupon Dialog state
  const [couponModalOpen, setCouponModalOpen] = React.useState(false);
  const [newCoupon, setNewCoupon] = React.useState({
    code: "",
    discountType: "PERCENT" as "PERCENT" | "FIXED",
    discountValue: "15",
    minOrderAmount: "1000",
  });

  // Settings Form state
  const [settingsForm, setSettingsForm] = React.useState({
    brandNameEn: settings.brandNameEn,
    brandNameAr: settings.brandNameAr,
    announcementEn: settings.announcementEn,
    announcementAr: settings.announcementAr,
    whatsappNumber: settings.whatsappNumber,
    instapayHandle: settings.instapayHandle ?? "sidrparfums@instapay",
    freeShippingMin: String(settings.freeShippingMin),
    egShipping: String(settings.shippingFees.EG ?? 95),
    saShipping: String(settings.shippingFees.SA ?? 450),
  });

  React.useEffect(() => {
    setSettingsForm({
      brandNameEn: settings.brandNameEn,
      brandNameAr: settings.brandNameAr,
      announcementEn: settings.announcementEn,
      announcementAr: settings.announcementAr,
      whatsappNumber: settings.whatsappNumber,
      instapayHandle: settings.instapayHandle ?? "sidrparfums@instapay",
      freeShippingMin: String(settings.freeShippingMin),
      egShipping: String(settings.shippingFees.EG ?? 95),
      saShipping: String(settings.shippingFees.SA ?? 450),
    });
  }, [settings]);

  const loadDashboardData = React.useCallback(async () => {
    try {
      const [anRes, ordRes, prodRes, catRes, coupRes] = await Promise.all([
        fetch("/api/admin/analytics"),
        fetch("/api/admin/orders?limit=50"),
        fetch("/api/admin/products?limit=50"),
        fetch("/api/categories"),
        fetch("/api/admin/coupons"),
      ]);

      const [an, ord, prod, cat, coup] = await Promise.all([
        anRes.json(),
        ordRes.json(),
        prodRes.json(),
        catRes.json(),
        coupRes.json(),
      ]);

      if (an?.success) setAnalytics(an.data);
      if (ord?.success) setOrders(ord.data);
      if (prod?.success) setProducts(prod.data);
      if (cat?.success) setCategories(cat.data);
      if (coup?.success) setCoupons(coup.data);
    } catch {
      toast.error("Failed to refresh dashboard data");
    }
  }, []);

  React.useEffect(() => {
    fetch("/api/admin/auth/me")
      .then((r) => r.json())
      .then((j) => {
        if (j?.success) {
          setAdminUser(j.data);
          loadDashboardData();
        }
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, [loadDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? "Invalid credentials");
        return;
      }
      setAdminUser(json.data.admin);
      toast.success("Welcome back to Sidr Admin");
      await loadDashboardData();
    } catch {
      toast.error("Login request failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAdminUser(null);
    toast.success("Signed out");
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatusType
  ) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error("Could not update order status");
      return;
    }
    toast.success(`Order ${json.data.orderNumber} → ${status}`);
    loadDashboardData();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug =
      newProd.slug.trim() ||
      newProd.nameEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const sku =
      newProd.sku50.trim().toUpperCase() ||
      `SDR-${slug.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: newProd.categoryId,
        slug,
        nameEn: newProd.nameEn,
        nameAr: newProd.nameAr || newProd.nameEn,
        subtitleEn: newProd.subtitleEn,
        subtitleAr: newProd.subtitleAr,
        descriptionEn: newProd.descriptionEn,
        descriptionAr: newProd.descriptionAr,
        concentration: newProd.concentration,
        badge: "New",
        audience: "UNISEX",
        images: ["/images/products/royal-oud-1.jpg"],
        isFeatured: true,
        isActive: true,
        attributes: {
          topNotesEn: ["Bergamot", "Saffron"],
          topNotesAr: ["برغموت", "زعفران"],
          heartNotesEn: ["Oud", "Rose"],
          heartNotesAr: ["عود", "ورد"],
          baseNotesEn: ["Amber", "Musk"],
          baseNotesAr: ["عنبر", "مسك"],
          longevityHours: 10,
          sillageScore: 85,
        },
        variants: [
          {
            label: "50ml",
            sku,
            price: Number(newProd.price50),
            stockQty: Number(newProd.stock50),
            sortOrder: 1,
          },
        ],
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json?.error?.message ?? "Failed to create product");
      return;
    }
    toast.success(`Created ${json.data.nameEn}`);
    setProductModalOpen(false);
    setNewProd({ ...newProd, slug: "", nameEn: "", nameAr: "", sku50: "" });
    loadDashboardData();
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete product");
      return;
    }
    toast.success(`Deleted ${name}`);
    loadDashboardData();
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCoupon.code.toUpperCase(),
        discountType: newCoupon.discountType,
        discountValue: Number(newCoupon.discountValue),
        minOrderAmount: Number(newCoupon.minOrderAmount),
        isActive: true,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json?.error?.message ?? "Failed to create coupon");
      return;
    }
    toast.success(`Coupon ${json.data.code} created`);
    setCouponModalOpen(false);
    setNewCoupon({ ...newCoupon, code: "" });
    loadDashboardData();
  };

  const handleToggleCoupon = async (coupon: CouponDTO) => {
    const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !coupon.isActive }),
    });
    if (res.ok) {
      toast.success(`Coupon ${coupon.code} updated`);
      loadDashboardData();
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Coupon deleted");
      loadDashboardData();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brandNameEn: settingsForm.brandNameEn,
        brandNameAr: settingsForm.brandNameAr,
        announcementEn: settingsForm.announcementEn,
        announcementAr: settingsForm.announcementAr,
        whatsappNumber: settingsForm.whatsappNumber.replace(/\D/g, ""),
        instapayHandle: settingsForm.instapayHandle.trim(),
        freeShippingMin: Number(settingsForm.freeShippingMin),
        shippingFees: {
          ...settings.shippingFees,
          EG: Number(settingsForm.egShipping),
          SA: Number(settingsForm.saShipping),
        },
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json?.error?.message ?? "Failed to save settings");
      return;
    }
    setSettings(json.data);
    toast.success("White-label settings updated live!");
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <p className="font-editorial text-2xl text-ink">SIDR ADMIN...</p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
        <div className="w-full max-w-md border border-border bg-surface p-8 sm:p-10">
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
            {t.admin.brandSub}
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-ink">
            {t.admin.brandTitle}
          </h1>
          <p className="mt-2 text-xs text-ink-muted">
            Sign in to manage orders, fragrances, coupons, and white-label store settings.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                Email
              </label>
              <Input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                Password
              </label>
              <Input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <Button type="submit" size="lg" disabled={loggingIn} className="w-full">
              {loggingIn ? "Signing In..." : "Sign In to Atelier Admin"}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-ink-muted">
            <span>Demo: admin@sidrparfums.com</span>
            <Link href="/" className="underline hover:text-ink">
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((ord) => {
    const matchStatus = !orderStatusFilter || ord.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchQuery =
      !q ||
      ord.orderNumber.toLowerCase().includes(q) ||
      ord.customerName.toLowerCase().includes(q) ||
      ord.city.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const navItems: Array<{
    id: AdminTab;
    label: string;
    Icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: "overview", label: t.admin.overview, Icon: LayoutDashboard },
    {
      id: "orders",
      label: t.admin.orders,
      Icon: ShoppingBag,
      badge: analytics?.newOrdersCount,
    },
    { id: "products", label: t.admin.products, Icon: Package },
    { id: "coupons", label: t.admin.coupons, Icon: Tag },
    { id: "settings", label: t.admin.settings, Icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full flex-col justify-between border-b border-border bg-surface-pure lg:w-64 lg:border-b-0 lg:border-e">
        <div>
          <div className="border-b border-border px-6 py-6">
            <p className="font-editorial text-2xl tracking-[0.08em] text-ink">
              {t.admin.brandTitle}
            </p>
            <p className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              {t.admin.brandSub}
            </p>
          </div>

          <nav className="flex flex-wrap gap-1 p-3 lg:flex-col">
            {navItems.map(({ id, label, Icon, badge }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={cn(
                    "flex items-center justify-between px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors",
                    active
                      ? "bg-ink text-canvas"
                      : "text-ink-muted hover:bg-surface hover:text-ink"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                    {label}
                  </span>
                  {badge !== undefined && badge > 0 && (
                    <span className="bg-gold-soft px-1.5 py-0.5 text-[10px] text-[#765A24]">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}

            <Link
              href="/"
              className="mt-2 flex items-center justify-between border-t border-border px-4 py-3 text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted hover:text-ink"
            >
              <span>{t.admin.viewStore}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>

        <div className="hidden border-t border-border p-5 lg:block space-y-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 text-xs text-ink-muted hover:text-danger"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t.admin.logout}
          </button>
          <p className="text-[10px] uppercase tracking-[0.12em] text-ink-muted">
            {t.admin.poweredBy}
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10">
        {/* Top Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="font-editorial text-3xl font-normal text-ink sm:text-4xl">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              {settings.brandNameEn} • {adminUser.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex border border-border">
              {(["EGP", "SAR", "AED"] as CurrencyCode[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={cn(
                    "px-2.5 py-1.5 text-[10px] font-medium tracking-[0.1em]",
                    currency === cur
                      ? "bg-ink text-canvas"
                      : "bg-canvas text-ink-muted hover:text-ink"
                  )}
                >
                  {cur}
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
            >
              {locale === "en" ? "EN | AR" : "AR | EN"}
            </Button>

            <Button type="button" size="md" onClick={() => setProductModalOpen(true)}>
              {t.admin.addFragrance}
            </Button>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && analytics && (
          <div className="space-y-8">
            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="border border-border bg-surface-pure p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  {t.admin.totalRevenue}
                </p>
                <p className="mt-2 font-editorial text-3xl text-ink">
                  {formatCurrency(
                    analytics.totalRevenueEgp,
                    currency,
                    settings.currencyRates,
                    locale
                  )}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  {analytics.totalOrders} total orders
                </p>
              </div>

              <div className="border border-border bg-surface-pure p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  {t.admin.newOrders}
                </p>
                <p className="mt-2 font-editorial text-3xl text-ink">
                  {analytics.newOrdersCount}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  Awaiting dispatch
                </p>
              </div>

              <div className="border border-border bg-surface-pure p-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                  {t.admin.conversionRate}
                </p>
                <p className="mt-2 font-editorial text-3xl text-ink">
                  {analytics.conversionRate}%
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  Avg order:{" "}
                  {formatCurrency(
                    analytics.averageOrderValueEgp,
                    currency,
                    settings.currencyRates,
                    locale
                  )}
                </p>
              </div>

              <div className="border border-border bg-surface-pure p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">
                    {t.admin.lowStockAlerts}
                  </p>
                  <AlertTriangle className="h-4 w-4 text-gold" />
                </div>
                <p className="mt-2 font-editorial text-3xl text-ink">
                  {analytics.lowStockVariants.length} Variants
                </p>
                <p className="mt-1 line-clamp-1 text-[11px] text-gold">
                  {analytics.lowStockVariants[0]
                    ? `${analytics.lowStockVariants[0].productNameEn} (${analytics.lowStockVariants[0].stockQty} left)`
                    : "All variants stocked"}
                </p>
              </div>
            </div>

            {/* 2-Col Content: Recent Orders + Top Fragrances */}
            <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
              <div className="border border-border bg-surface-pure p-6 xl:col-span-8">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-editorial text-2xl text-ink">
                    {t.admin.recentOrders}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="text-[11px] uppercase tracking-[0.12em] text-ink underline underline-offset-4 hover:text-gold"
                  >
                    View All
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-start text-xs">
                    <thead>
                      <tr className="border-b border-border text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                        <th className="py-3 pe-4 text-start">Order #</th>
                        <th className="py-3 pe-4 text-start">Customer</th>
                        <th className="py-3 pe-4 text-start">City</th>
                        <th className="py-3 pe-4 text-start">Total</th>
                        <th className="py-3 pe-4 text-start">Payment</th>
                        <th className="py-3 text-start">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {analytics.recentOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3.5 pe-4 font-medium whitespace-nowrap">
                            #{ord.orderNumber}
                          </td>
                          <td className="py-3.5 pe-4">{ord.customerName}</td>
                          <td className="py-3.5 pe-4 text-ink-muted">
                            {ord.city}
                          </td>
                          <td className="py-3.5 pe-4 whitespace-nowrap font-medium">
                            {formatCurrency(
                              ord.total,
                              currency,
                              settings.currencyRates,
                              locale
                            )}
                          </td>
                          <td className="py-3.5 pe-4 text-ink-muted">
                            {ord.paymentMethod}
                          </td>
                          <td className="py-3.5 whitespace-nowrap">
                            <Badge variant={statusBadgeVariant(ord.status)}>
                              {ord.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="space-y-6 xl:col-span-4">
                <div className="border border-border bg-surface-pure p-6">
                  <h2 className="mb-4 font-editorial text-2xl text-ink">
                    {t.admin.topFragrances}
                  </h2>
                  <div className="divide-y divide-border">
                    {analytics.topProducts.map((tp) => (
                      <div
                        key={tp.name}
                        className="flex items-center justify-between py-3"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              tp.imageUrl || "/images/products/royal-oud-1.jpg"
                            }
                            alt={tp.name}
                            className="h-10 w-10 border border-border bg-surface object-cover"
                          />
                          <p className="font-editorial text-lg text-ink">
                            {tp.name}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-ink">
                          {tp.unitsSold} sold
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-border bg-surface p-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold">
                    STOREFRONT IDENTITY
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl text-ink">
                    {t.admin.brandThemeCard}
                  </h3>
                  <p className="mt-2 text-xs text-ink-muted">
                    WhatsApp Concierge: +{settings.whatsappNumber}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    InstaPay IPA: {settings.instapayHandle}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab("settings")}
                    className="mt-4 w-full"
                  >
                    Configure White-Label Settings
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="border border-border bg-surface-pure p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <Input
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order #, customer, city..."
                className="max-w-xs"
              />
              <Select
                value={orderStatusFilter || "ALL"}
                onValueChange={(val) =>
                  setOrderStatusFilter(val === "ALL" ? "" : val)
                }
              >
                <SelectTrigger className="w-[180px] text-xs uppercase tracking-[0.1em]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-3 pe-4 text-start">Order #</th>
                    <th className="py-3 pe-4 text-start">Customer</th>
                    <th className="py-3 pe-4 text-start">Items</th>
                    <th className="py-3 pe-4 text-start">Total</th>
                    <th className="py-3 pe-4 text-start">Status</th>
                    <th className="py-3 text-start">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3.5 pe-4 font-medium whitespace-nowrap">
                        #{ord.orderNumber}
                      </td>
                      <td className="py-3.5 pe-4">
                        <p className="font-medium text-ink">{ord.customerName}</p>
                        <p className="text-[11px] text-ink-muted">
                          {ord.city} • {ord.customerPhone}
                        </p>
                      </td>
                      <td className="py-3.5 pe-4 text-ink-muted">
                        {ord.items
                          .map(
                            (i) =>
                              `${i.productNameSnapshot} (${i.variantLabelSnapshot}) ×${i.quantity}`
                          )
                          .join(", ")}
                      </td>
                      <td className="py-3.5 pe-4 whitespace-nowrap font-medium">
                        {formatCurrency(
                          ord.total,
                          currency,
                          settings.currencyRates,
                          locale
                        )}
                      </td>
                      <td className="py-3.5 pe-4 whitespace-nowrap">
                        <Badge variant={statusBadgeVariant(ord.status)}>
                          {ord.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 whitespace-nowrap">
                        <Select
                          value={ord.status}
                          onValueChange={(val) =>
                            handleUpdateOrderStatus(
                              ord.id,
                              val as OrderStatusType
                            )
                          }
                        >
                          <SelectTrigger className="h-8 w-[135px] px-2.5 text-[11px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ORDER_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="border border-border bg-surface-pure p-6">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-3 pe-4 text-start">Fragrance</th>
                    <th className="py-3 pe-4 text-start">Family</th>
                    <th className="py-3 pe-4 text-start">Variants & Stock</th>
                    <th className="py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="py-3.5 pe-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.images[0]}
                            alt={prod.nameEn}
                            className="h-12 w-12 border border-border bg-surface object-cover"
                          />
                          <div>
                            <p className="font-editorial text-lg text-ink">
                              {prod.nameEn}
                            </p>
                            <p className="text-[11px] text-ink-muted">
                              {prod.nameAr}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pe-4 text-ink-muted">
                        {prod.categoryNameEn}
                      </td>
                      <td className="py-3.5 pe-4">
                        <div className="flex flex-wrap gap-1.5">
                          {prod.variants.map((v) => (
                            <Badge
                              key={v.id}
                              variant={v.stockQty <= 5 ? "gold" : "outline"}
                            >
                              {v.label}: {v.price} EGP ({v.stockQty})
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 text-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteProduct(prod.id, prod.nameEn)}
                          className="text-danger hover:bg-danger/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* COUPONS TAB */}
        {activeTab === "coupons" && (
          <div className="border border-border bg-surface-pure p-6">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-xs text-ink-muted">
                Manage live promo codes validated server-side during checkout.
              </p>
              <Button
                type="button"
                size="sm"
                onClick={() => setCouponModalOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" />
                New Coupon
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-3 pe-4 text-start">Code</th>
                    <th className="py-3 pe-4 text-start">Discount</th>
                    <th className="py-3 pe-4 text-start">Min Order</th>
                    <th className="py-3 pe-4 text-start">Used</th>
                    <th className="py-3 pe-4 text-start">Status</th>
                    <th className="py-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {coupons.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3.5 pe-4 font-medium tracking-wider">
                        {c.code}
                      </td>
                      <td className="py-3.5 pe-4">
                        {c.discountType === "PERCENT"
                          ? `${c.discountValue}%`
                          : `${c.discountValue} EGP`}
                      </td>
                      <td className="py-3.5 pe-4">{c.minOrderAmount} EGP</td>
                      <td className="py-3.5 pe-4">{c.usedCount}</td>
                      <td className="py-3.5 pe-4">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(c)}
                        >
                          <Badge variant={c.isActive ? "gold" : "muted"}>
                            {c.isActive ? "ACTIVE" : "PAUSED"}
                          </Badge>
                        </button>
                      </td>
                      <td className="py-3.5 text-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteCoupon(c.id)}
                          className="text-danger"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl space-y-6 border border-border bg-surface-pure p-6 sm:p-8"
          >
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold">
                NORTH CODE WHITE-LABEL ENGINE
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-ink">
                Live Storefront Configuration
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Changes saved here immediately update the storefront header, announcements, WhatsApp concierge link, and shipping calculation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Brand Name (English)
                </label>
                <Input
                  value={settingsForm.brandNameEn}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      brandNameEn: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Brand Name (Arabic)
                </label>
                <Input
                  value={settingsForm.brandNameAr}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      brandNameAr: e.target.value,
                    })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Top Announcement (EN)
                </label>
                <Input
                  value={settingsForm.announcementEn}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      announcementEn: e.target.value,
                    })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Top Announcement (AR)
                </label>
                <Input
                  value={settingsForm.announcementAr}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      announcementAr: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label className="mb-1.5">
                  WhatsApp Concierge Number
                </Label>
                <Input
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      whatsappNumber: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label className="mb-1.5">
                  InstaPay Handle (IPA)
                </Label>
                <Input
                  value={settingsForm.instapayHandle}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      instapayHandle: e.target.value,
                    })
                  }
                  placeholder="sidrparfums@instapay"
                />
              </div>
              <div>
                <Label className="mb-1.5">
                  Free Shipping Threshold (EGP)
                </Label>
                <Input
                  type="number"
                  value={settingsForm.freeShippingMin}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      freeShippingMin: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  Egypt Shipping Fee (EGP)
                </label>
                <Input
                  type="number"
                  value={settingsForm.egShipping}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      egShipping: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                  GCC / KSA Shipping Fee (EGP)
                </label>
                <Input
                  type="number"
                  value={settingsForm.saShipping}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      saShipping: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <Button type="submit" size="lg">
              Save White-Label Settings
            </Button>
          </form>
        )}
      </main>

      {/* Add Product Dialog */}
      <Dialog open={productModalOpen} onOpenChange={setProductModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Fragrance</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateProduct} className="space-y-3.5">
            <div>
              <Label className="mb-1.5">Category</Label>
              <Select
                value={newProd.categoryId}
                onValueChange={(val) =>
                  setNewProd({ ...newProd, categoryId: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nameEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                required
                placeholder="Name (EN) e.g. Velvet Oud"
                value={newProd.nameEn}
                onChange={(e) =>
                  setNewProd({ ...newProd, nameEn: e.target.value })
                }
              />
              <Input
                required
                placeholder="Name (AR) e.g. عود مخملي"
                value={newProd.nameAr}
                onChange={(e) =>
                  setNewProd({ ...newProd, nameAr: e.target.value })
                }
              />
            </div>
            <Textarea
              required
              placeholder="Description (EN)"
              value={newProd.descriptionEn}
              onChange={(e) =>
                setNewProd({ ...newProd, descriptionEn: e.target.value })
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                required
                type="number"
                placeholder="50ml Price (EGP)"
                value={newProd.price50}
                onChange={(e) =>
                  setNewProd({ ...newProd, price50: e.target.value })
                }
              />
              <Input
                required
                type="number"
                placeholder="Stock Qty"
                value={newProd.stock50}
                onChange={(e) =>
                  setNewProd({ ...newProd, stock50: e.target.value })
                }
              />
            </div>
            <Button type="submit" size="lg" className="w-full">
              Publish Fragrance
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Coupon Dialog */}
      <Dialog open={couponModalOpen} onOpenChange={setCouponModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Promo Code</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateCoupon} className="space-y-4">
            <Input
              required
              placeholder="Code (e.g. VIP20)"
              value={newCoupon.code}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })
              }
              className="uppercase"
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                value={newCoupon.discountType}
                onValueChange={(val) =>
                  setNewCoupon({
                    ...newCoupon,
                    discountType: val as "PERCENT" | "FIXED",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENT">Percent (%)</SelectItem>
                  <SelectItem value="FIXED">Fixed (EGP)</SelectItem>
                </SelectContent>
              </Select>
              <Input
                required
                type="number"
                placeholder="Value"
                value={newCoupon.discountValue}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, discountValue: e.target.value })
                }
              />
            </div>
            <Input
              required
              type="number"
              placeholder="Min Order (EGP)"
              value={newCoupon.minOrderAmount}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })
              }
            />
            <Button type="submit" size="lg" className="w-full">
              Save Coupon
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
