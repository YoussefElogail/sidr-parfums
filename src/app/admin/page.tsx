"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquareQuote,
  Package,
  Pencil,
  Plus,
  Settings,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { dictionary } from "@/lib/i18n/dictionaries";
import {
  cn,
  formatCurrency,
  localizeOrderStatus,
  localizePaymentMethod,
  localizeVariantLabel,
} from "@/lib/utils";
import {
  createAdminCouponFormSchema,
  createAdminLoginFormSchema,
  formatZodFieldErrors,
} from "@/lib/validators/client-forms";
import { useStoreUI } from "@/store/use-store-ui";
import type {
  AnalyticsDTO,
  CategoryDTO,
  ContactMessageDTO,
  CouponDTO,
  CurrencyCode,
  OrderDTO,
  OrderStatusType,
  ProductDTO,
  ProductReviewDTO,
  ReviewStatusType,
  TestimonialDTO,
} from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CategoryFormDialog } from "@/components/admin/CategoryFormDialog";
import { ProductFormDialog } from "@/components/admin/ProductFormDialog";
import { ReviewFormDialog } from "@/components/admin/ReviewFormDialog";
import { SiteSettingsForm } from "@/components/admin/SiteSettingsForm";
import { TestimonialFormDialog } from "@/components/admin/TestimonialFormDialog";

type AdminTab =
  | "overview"
  | "orders"
  | "products"
  | "categories"
  | "coupons"
  | "messages"
  | "reviews"
  | "settings";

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
  const [loginErrors, setLoginErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [loggingIn, setLoggingIn] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState<AdminTab>("overview");
  const [analytics, setAnalytics] = React.useState<AnalyticsDTO | null>(null);
  const [orders, setOrders] = React.useState<OrderDTO[]>([]);
  const [products, setProducts] = React.useState<ProductDTO[]>([]);
  const [categories, setCategories] = React.useState<CategoryDTO[]>([]);
  const [coupons, setCoupons] = React.useState<CouponDTO[]>([]);
  const [messages, setMessages] = React.useState<ContactMessageDTO[]>([]);
  const [testimonials, setTestimonials] = React.useState<TestimonialDTO[]>([]);
  const [productReviews, setProductReviews] = React.useState<ProductReviewDTO[]>(
    []
  );
  const [reviewsSubTab, setReviewsSubTab] = React.useState<
    "testimonials" | "productReviews"
  >("testimonials");
  const [reviewStatusFilter, setReviewStatusFilter] = React.useState<
    "ALL" | ReviewStatusType
  >("ALL");

  // Testimonial & Product Review modals
  const [testimonialModalOpen, setTestimonialModalOpen] = React.useState(false);
  const [editingTestimonial, setEditingTestimonial] =
    React.useState<TestimonialDTO | null>(null);
  const [reviewModalOpen, setReviewModalOpen] = React.useState(false);
  const [editingReview, setEditingReview] =
    React.useState<ProductReviewDTO | null>(null);

  const [orderSearch, setOrderSearch] = React.useState("");
  const [orderStatusFilter, setOrderStatusFilter] = React.useState<string>("");

  // Product Add/Edit modal
  const [productModalOpen, setProductModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] =
    React.useState<ProductDTO | null>(null);

  // Category Add/Edit modal
  const [categoryModalOpen, setCategoryModalOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] =
    React.useState<CategoryDTO | null>(null);

  // Add Coupon Dialog state
  const [couponModalOpen, setCouponModalOpen] = React.useState(false);
  const [newCoupon, setNewCoupon] = React.useState({
    code: "",
    discountType: "PERCENT" as "PERCENT" | "FIXED",
    discountValue: "15",
    minOrderAmount: "800",
  });
  const [couponErrors, setCouponErrors] = React.useState<
    Record<string, string>
  >({});

  const loadDashboardData = React.useCallback(async () => {
    try {
      const [anRes, ordRes, prodRes, catRes, coupRes, msgRes, testRes, revRes] =
        await Promise.all([
          fetch("/api/admin/analytics"),
          fetch("/api/admin/orders?limit=50"),
          fetch("/api/admin/products?limit=50"),
          fetch("/api/categories"),
          fetch("/api/admin/coupons"),
          fetch("/api/admin/messages"),
          fetch("/api/admin/testimonials"),
          fetch("/api/admin/reviews"),
        ]);

      const [an, ord, prod, cat, coup, msg, testJson, revJson] =
        await Promise.all([
          anRes.json(),
          ordRes.json(),
          prodRes.json(),
          catRes.json(),
          coupRes.json(),
          msgRes.json(),
          testRes.json(),
          revRes.json(),
        ]);

      if (an?.success) setAnalytics(an.data);
      if (ord?.success) setOrders(ord.data);
      if (prod?.success) setProducts(prod.data);
      if (cat?.success) setCategories(cat.data);
      if (coup?.success) setCoupons(coup.data);
      if (msg?.success) setMessages(msg.data);
      if (testJson?.success) setTestimonials(testJson.data);
      if (revJson?.success) setProductReviews(revJson.data);
    } catch {
      toast.error(t.admin.toastRefreshFailed);
    }
  }, [t.admin.toastRefreshFailed]);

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
    const schema = createAdminLoginFormSchema(locale);
    const parsed = schema.safeParse({
      email: loginEmail,
      password: loginPassword,
    });
    if (!parsed.success) {
      setLoginErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    setLoginErrors({});
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json?.error?.message ?? t.admin.toastLoginFailed);
        return;
      }
      setAdminUser(json.data.admin);
      toast.success(t.admin.toastWelcome);
      await loadDashboardData();
    } catch {
      toast.error(t.admin.toastLoginFailed);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAdminUser(null);
    toast.success(t.admin.toastSignedOut);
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
      toast.error(t.admin.toastSaveFailed);
      return;
    }
    toast.success(
      `${t.admin.toastOrderUpdated}: ${json.data.orderNumber} → ${localizeOrderStatus(status, locale)}`
    );
    loadDashboardData();
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error(t.admin.toastDeleteFailed);
      return;
    }
    toast.success(`${t.admin.toastProductDeleted}: ${name}`);
    loadDashboardData();
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json?.error?.message ?? t.admin.toastDeleteFailed);
      return;
    }
    toast.success(`${t.admin.toastCategoryDeleted}: ${name}`);
    loadDashboardData();
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema = createAdminCouponFormSchema(locale);
    const parsed = schema.safeParse(newCoupon);
    if (!parsed.success) {
      setCouponErrors(formatZodFieldErrors(parsed.error));
      toast.error(t.validation.checkFields);
      return;
    }

    setCouponErrors({});
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: parsed.data.code.toUpperCase(),
        discountType: parsed.data.discountType,
        discountValue: parsed.data.discountValue,
        minOrderAmount: parsed.data.minOrderAmount,
        isActive: true,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      toast.error(json?.error?.message ?? t.admin.toastSaveFailed);
      return;
    }
    toast.success(`${t.admin.toastCouponCreated}: ${json.data.code}`);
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
      toast.success(`${t.admin.toastCouponUpdated}: ${coupon.code}`);
      loadDashboardData();
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t.admin.toastCouponDeleted);
      loadDashboardData();
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessageDTO) => {
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    if (res.ok) {
      toast.success(t.admin.toastMessageUpdated);
      loadDashboardData();
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t.admin.toastMessageDeleted);
      loadDashboardData();
    }
  };

  const handleToggleTestimonialActive = async (item: TestimonialDTO) => {
    const res = await fetch(`/api/admin/testimonials/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if (res.ok) {
      toast.success(t.admin.toastTestimonialUpdated);
      loadDashboardData();
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    const res = await fetch(`/api/admin/testimonials/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success(t.admin.toastTestimonialDeleted);
      loadDashboardData();
    }
  };

  const handleReviewStatusChange = async (
    id: string,
    status: ReviewStatusType
  ) => {
    const res = await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(t.admin.toastReviewUpdated);
      loadDashboardData();
    }
  };

  const handleDeleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success(t.admin.toastReviewDeleted);
      loadDashboardData();
    }
  };

  const logoSrc = settings.logoUrl || "/images/sidr-logo.svg";
  const defaultThreshold =
    settings.siteConfig?.defaultLowStockThreshold ?? 5;
  const unreadMessagesCount = messages.filter((m) => !m.isRead).length;
  const pendingReviewsCount = productReviews.filter(
    (r) => r.status === "PENDING"
  ).length;
  const filteredReviews = productReviews.filter(
    (r) => reviewStatusFilter === "ALL" || r.status === reviewStatusFilter
  );

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <p className="font-editorial text-2xl text-ink">{t.admin.brandTitle}...</p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
        <Card className="w-full max-w-md bg-surface p-8 sm:p-10">
          <div className="flex items-center justify-between">
            <img src={logoSrc} alt={t.admin.brandTitle} className="h-9 w-9 object-contain" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setLocale(locale === "en" ? "ar" : "en")}
            >
              {locale === "en" ? "عربي | EN" : "EN | عربي"}
            </Button>
          </div>
          <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
            {t.admin.brandSub}
          </p>
          <h1 className="mt-2 font-editorial text-3xl text-ink">
            {t.admin.loginTitle}
          </h1>
          <p className="mt-2 text-xs text-ink-muted">{t.admin.loginSubtitle}</p>

          <form noValidate onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="admin-email" className="mb-1.5">
                {t.admin.emailLabel}
              </Label>
              <Input
                id="admin-email"
                type="email"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (loginErrors.email)
                    setLoginErrors((p) => ({ ...p, email: "" }));
                }}
                dir="ltr"
                className={cn(loginErrors.email && "border-danger")}
              />
              {loginErrors.email && (
                <p className="mt-1 text-[11px] text-danger">
                  {loginErrors.email}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="admin-password" className="mb-1.5">
                {t.admin.passwordLabel}
              </Label>
              <Input
                id="admin-password"
                type="password"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (loginErrors.password)
                    setLoginErrors((p) => ({ ...p, password: "" }));
                }}
                dir="ltr"
                className={cn(loginErrors.password && "border-danger")}
              />
              {loginErrors.password && (
                <p className="mt-1 text-[11px] text-danger">
                  {loginErrors.password}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" disabled={loggingIn} className="w-full">
              {loggingIn ? t.admin.signingIn : t.admin.signInBtn}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-ink-muted">
            <span>{t.admin.demoCredentialsHint}</span>
            <Link href="/" className="underline hover:text-ink">
              {t.admin.backToStore}
            </Link>
          </div>
        </Card>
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
    { id: "categories", label: t.admin.categories, Icon: FolderTree },
    { id: "coupons", label: t.admin.coupons, Icon: Tag },
    {
      id: "messages",
      label: t.admin.messages,
      Icon: Mail,
      badge: unreadMessagesCount,
    },
    {
      id: "reviews",
      label: t.admin.reviewsTab,
      Icon: MessageSquareQuote,
      badge: pendingReviewsCount,
    },
    { id: "settings", label: t.admin.settings, Icon: Settings },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink lg:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-border bg-surface-pure lg:w-64 lg:border-b-0 lg:border-e">
        <div>
          <div className="flex items-center gap-3 border-b border-border px-6 py-5">
            <img src={logoSrc} alt={t.admin.brandTitle} className="h-9 w-9 object-contain" />
            <div>
              <p className="font-editorial text-xl tracking-[0.06em] text-ink">
                {t.admin.brandTitle}
              </p>
              <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                {t.admin.brandSub}
              </p>
            </div>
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

        <div className="hidden space-y-3 border-t border-border p-5 lg:block">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 text-xs text-ink-muted hover:text-danger"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t.admin.logout}
          </button>
          <a
            href="https://north-code-web.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-ink-muted hover:text-gold"
          >
            {t.admin.poweredBy}
            <ArrowUpRight className="h-3 w-3 text-gold" />
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        {/* Top Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="font-editorial text-3xl font-normal text-ink sm:text-4xl">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">
              {locale === "ar" ? settings.brandNameAr : settings.brandNameEn} •{" "}
              {adminUser.email}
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
              {locale === "en" ? "EN | عربي" : "عربي | EN"}
            </Button>

            {activeTab === "categories" ? (
              <Button
                type="button"
                size="md"
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryModalOpen(true);
                }}
              >
                {t.admin.addCategory}
              </Button>
            ) : (
              <Button
                type="button"
                size="md"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
              >
                {t.admin.addFragrance}
              </Button>
            )}
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && analytics && (
          <div className="space-y-8">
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
                  {t.admin.totalOrdersCount.replace(
                    "{count}",
                    String(analytics.totalOrders)
                  )}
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
                  {t.admin.awaitingDispatch}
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
                  {t.admin.avgOrder}:{" "}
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
                  {t.admin.variantsCount.replace(
                    "{count}",
                    String(analytics.lowStockVariants.length)
                  )}
                </p>
                <p className="mt-1 line-clamp-1 text-[11px] text-gold">
                  {analytics.lowStockVariants[0]
                    ? `${locale === "ar" ? analytics.lowStockVariants[0].productNameAr : analytics.lowStockVariants[0].productNameEn} — ${t.admin.leftQty
                        .replace(
                          "{count}",
                          String(analytics.lowStockVariants[0].stockQty)
                        )
                        .replace(
                          "{min}",
                          String(analytics.lowStockVariants[0].lowStockThreshold)
                        )}`
                    : t.admin.allStocked}
                </p>
              </div>
            </div>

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
                    {t.admin.viewAll}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-start text-xs">
                    <thead>
                      <tr className="border-b border-border text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
                        <th className="py-3 pe-4 text-start">{t.admin.colOrder}</th>
                        <th className="py-3 pe-4 text-start">{t.admin.colCustomer}</th>
                        <th className="py-3 pe-4 text-start">{t.admin.colCity}</th>
                        <th className="py-3 pe-4 text-start">{t.admin.colTotal}</th>
                        <th className="py-3 pe-4 text-start">{t.admin.colPayment}</th>
                        <th className="py-3 text-start">{t.admin.colStatus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {analytics.recentOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="whitespace-nowrap py-3.5 pe-4 font-medium">
                            #{ord.orderNumber}
                          </td>
                          <td className="py-3.5 pe-4">{ord.customerName}</td>
                          <td className="py-3.5 pe-4 text-ink-muted">
                            {ord.city}
                          </td>
                          <td className="whitespace-nowrap py-3.5 pe-4 font-medium">
                            {formatCurrency(
                              ord.total,
                              currency,
                              settings.currencyRates,
                              locale
                            )}
                          </td>
                          <td className="py-3.5 pe-4 text-ink-muted">
                            {localizePaymentMethod(ord.paymentMethod, locale)}
                          </td>
                          <td className="whitespace-nowrap py-3.5">
                            <Badge variant={statusBadgeVariant(ord.status)}>
                              {localizeOrderStatus(ord.status, locale)}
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
                          {t.admin.soldUnits.replace(
                            "{count}",
                            String(tp.unitsSold)
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-border bg-surface p-6">
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-gold">
                    {t.admin.brandSub}
                  </p>
                  <h3 className="mt-1 font-editorial text-2xl text-ink">
                    {t.admin.brandThemeCard}
                  </h3>
                  <p className="mt-2 text-xs text-ink-muted" dir="ltr">
                    {t.contact.whatsappLabel}: +{settings.whatsappNumber}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted" dir="ltr">
                    {t.admin.instapayHandleLabel}: {settings.instapayHandle}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab("settings")}
                    className="mt-4 w-full"
                  >
                    {t.admin.configureSettings}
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
                placeholder={t.admin.searchOrdersPlaceholder}
                className="max-w-xs"
              />
              <Select
                value={orderStatusFilter || "ALL"}
                onValueChange={(val) =>
                  setOrderStatusFilter(val === "ALL" ? "" : val)
                }
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger className="w-[180px] text-xs uppercase tracking-[0.1em]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">{t.admin.allStatuses}</SelectItem>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {localizeOrderStatus(s, locale)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-3 pe-4 text-start">{t.admin.colOrder}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colCustomer}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colItems}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colTotal}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colPayment}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colStatus}</th>
                    <th className="py-3 text-start">{t.admin.colUpdate}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="whitespace-nowrap py-3.5 pe-4 font-medium">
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
                              `${i.productNameSnapshot} (${localizeVariantLabel(i.variantLabelSnapshot, locale)}) ×${i.quantity}`
                          )
                          .join(", ")}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pe-4 font-medium">
                        {formatCurrency(
                          ord.total,
                          currency,
                          settings.currencyRates,
                          locale
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pe-4 text-ink-muted">
                        {localizePaymentMethod(ord.paymentMethod, locale)}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pe-4">
                        <Badge variant={statusBadgeVariant(ord.status)}>
                          {localizeOrderStatus(ord.status, locale)}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap py-3.5">
                        <Select
                          value={ord.status}
                          onValueChange={(val) =>
                            handleUpdateOrderStatus(
                              ord.id,
                              val as OrderStatusType
                            )
                          }
                          dir={locale === "ar" ? "rtl" : "ltr"}
                        >
                          <SelectTrigger className="h-8 w-[145px] px-2.5 text-[11px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ORDER_STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {localizeOrderStatus(s, locale)}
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
              <table className="w-full min-w-[820px] text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-3 pe-4 text-start">{t.admin.colFragrance}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colFamily}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colAudience}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colVariants}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colSales}</th>
                    <th className="py-3 text-end">{t.admin.colActions}</th>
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
                              {locale === "ar" ? prod.nameAr : prod.nameEn}
                            </p>
                            <p className="text-[11px] text-ink-muted">
                              {locale === "ar" ? prod.nameEn : prod.nameAr}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pe-4 text-ink-muted">
                        {locale === "ar"
                          ? prod.categoryNameAr
                          : prod.categoryNameEn}
                      </td>
                      <td className="py-3.5 pe-4">
                        <Badge variant="outline">
                          {t.shop.audiences[prod.audience]}
                        </Badge>
                      </td>
                      <td className="py-3.5 pe-4">
                        <div className="flex flex-wrap gap-1.5">
                          {prod.variants.map((v) => {
                            const threshold =
                              v.lowStockThreshold ?? defaultThreshold;
                            const isLow = v.stockQty <= threshold;
                            return (
                              <Badge
                                key={v.id}
                                variant={isLow ? "gold" : "outline"}
                              >
                                {localizeVariantLabel(v.label, locale)}:{" "}
                                {formatCurrency(
                                  v.price,
                                  currency,
                                  settings.currencyRates,
                                  locale
                                )}{" "}
                                ({v.stockQty}/{threshold})
                              </Badge>
                            );
                          })}
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-3.5 pe-4 font-medium text-ink">
                        {t.admin.soldUnits.replace(
                          "{count}",
                          String(prod.soldCount ?? 0)
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3.5 text-end">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingProduct(prod);
                              setProductModalOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleDeleteProduct(
                                prod.id,
                                locale === "ar" ? prod.nameAr : prod.nameEn
                              )
                            }
                            className="text-danger hover:bg-danger/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === "categories" && (
          <div className="border border-border bg-surface-pure p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-muted">
                {t.admin.manageCategoriesDesc}
              </p>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryModalOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                {t.admin.addCategory}
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-3 pe-4 text-start">
                      {t.admin.colCategoryName}
                    </th>
                    <th className="py-3 pe-4 text-start">{t.admin.colSlug}</th>
                    <th className="py-3 pe-4 text-start">
                      {t.admin.colProductsCount}
                    </th>
                    <th className="py-3 pe-4 text-start">
                      {t.admin.colSortOrder}
                    </th>
                    <th className="py-3 text-end">{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="py-3.5 pe-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              cat.imageUrl ||
                              "/images/categories/oud-oriental.jpg"
                            }
                            alt={cat.nameEn}
                            className="h-11 w-11 border border-border bg-surface object-cover"
                          />
                          <div>
                            <p className="font-editorial text-lg text-ink">
                              {locale === "ar" ? cat.nameAr : cat.nameEn}
                            </p>
                            <p className="text-[11px] text-ink-muted">
                              {locale === "ar" ? cat.nameEn : cat.nameAr}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pe-4 font-mono text-[11px] text-ink-muted">
                        {cat.slug}
                      </td>
                      <td className="py-3.5 pe-4">
                        <Badge variant="outline">
                          {cat.productCount ??
                            products.filter((p) => p.categoryId === cat.id)
                              .length}
                        </Badge>
                      </td>
                      <td className="py-3.5 pe-4">{cat.sortOrder}</td>
                      <td className="whitespace-nowrap py-3.5 text-end">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingCategory(cat);
                              setCategoryModalOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleDeleteCategory(
                                cat.id,
                                locale === "ar" ? cat.nameAr : cat.nameEn
                              )
                            }
                            className="text-danger hover:bg-danger/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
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
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-muted">
                {t.admin.manageCouponsDesc}
              </p>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setCouponErrors({});
                  setCouponModalOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                {t.admin.newCoupon}
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-start text-xs">
                <thead>
                  <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="py-3 pe-4 text-start">{t.admin.colCode}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colDiscount}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colMinOrder}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colUsed}</th>
                    <th className="py-3 pe-4 text-start">{t.admin.colStatus}</th>
                    <th className="py-3 text-end">{t.admin.colActions}</th>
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
                          : formatCurrency(
                              c.discountValue,
                              currency,
                              settings.currencyRates,
                              locale
                            )}
                      </td>
                      <td className="py-3.5 pe-4">
                        {formatCurrency(
                          c.minOrderAmount,
                          currency,
                          settings.currencyRates,
                          locale
                        )}
                      </td>
                      <td className="py-3.5 pe-4">{c.usedCount}</td>
                      <td className="py-3.5 pe-4">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(c)}
                        >
                          <Badge variant={c.isActive ? "gold" : "muted"}>
                            {c.isActive
                              ? t.admin.activeBadge
                              : t.admin.pausedBadge}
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

        {/* MESSAGES TAB */}
        {activeTab === "messages" && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <Card className="bg-surface-pure p-10 text-center text-xs text-ink-muted">
                {t.admin.messagesEmpty}
              </Card>
            ) : (
              messages.map((msg) => {
                const cleanMsgPhone = (msg.phone || "").replace(/\D/g, "");
                return (
                  <Card
                    key={msg.id}
                    className={cn(
                      "bg-surface-pure p-6 transition-colors",
                      !msg.isRead && "border-gold/60 bg-gold-soft/15"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-editorial text-xl text-ink">
                            {msg.name}
                          </h3>
                          <Badge variant={msg.isRead ? "outline" : "gold"}>
                            {msg.isRead ? t.admin.readBadge : t.admin.unreadBadge}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">
                          {msg.email}
                          {msg.phone ? ` • ${msg.phone}` : ""} •{" "}
                          {new Date(msg.createdAt).toLocaleDateString(
                            locale === "ar" ? "ar-EG" : "en-US"
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleMessageRead(msg)}
                        >
                          {msg.isRead ? t.admin.markUnread : t.admin.markRead}
                        </Button>
                        {cleanMsgPhone && (
                          <Button asChild variant="outline" size="sm">
                            <a
                              href={`https://wa.me/${cleanMsgPhone}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <MessageCircle className="h-3.5 w-3.5 text-gold" />
                              {t.admin.replyWhatsapp}
                            </a>
                          </Button>
                        )}
                        <Button asChild variant="outline" size="sm">
                          <a href={`mailto:${msg.email}`}>
                            <Mail className="h-3.5 w-3.5" />
                            {t.admin.replyEmail}
                          </a>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-danger"
                          onClick={() => handleDeleteMessage(msg.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {msg.subject && (
                      <p className="mt-3 text-xs font-medium text-ink">
                        {msg.subject}
                      </p>
                    )}
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                      {msg.message}
                    </p>
                  </Card>
                );
              })
            )}
          </div>
        )}

        {/* REVIEWS & HOME TESTIMONIALS TAB */}
        {activeTab === "reviews" && (
          <div className="space-y-6">
            {/* Sub-tab Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface-pure p-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={
                    reviewsSubTab === "testimonials" ? "primary" : "outline"
                  }
                  onClick={() => setReviewsSubTab("testimonials")}
                >
                  {t.admin.subTabTestimonials} ({testimonials.length})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={
                    reviewsSubTab === "productReviews" ? "primary" : "outline"
                  }
                  onClick={() => setReviewsSubTab("productReviews")}
                >
                  {t.admin.subTabProductReviews} ({productReviews.length})
                  {pendingReviewsCount > 0 && (
                    <span className="ms-1.5 bg-gold px-1.5 py-0.5 text-[10px] text-white">
                      {pendingReviewsCount}
                    </span>
                  )}
                </Button>
              </div>

              {reviewsSubTab === "testimonials" ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setEditingTestimonial(null);
                    setTestimonialModalOpen(true);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.admin.addTestimonial}
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setEditingReview(null);
                    setReviewModalOpen(true);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.admin.addAdminReview}
                </Button>
              )}
            </div>

            {reviewsSubTab === "testimonials" ? (
              <div className="border border-border bg-surface-pure p-6">
                {testimonials.length === 0 ? (
                  <p className="py-6 text-center text-xs text-ink-muted">
                    {t.admin.noTestimonialsYet}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-start text-xs">
                      <thead>
                        <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colCustomer}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colRating}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colComment}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colSortOrder}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colStatus}
                          </th>
                          <th className="py-3 text-end">{t.admin.colActions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {testimonials.map((item) => (
                          <tr key={item.id}>
                            <td className="py-3.5 pe-4">
                              <div className="flex items-center gap-3">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.name}
                                    className="h-9 w-9 rounded-full border border-border object-cover"
                                  />
                                ) : (
                                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-xs font-semibold text-gold">
                                    {item.name.slice(0, 1).toUpperCase()}
                                  </div>
                                )}
                                <span className="font-medium text-ink">
                                  {item.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 pe-4">
                              <div className="flex items-center gap-0.5 text-gold">
                                {Array.from({ length: item.rating }).map(
                                  (_, i) => (
                                    <Star
                                      key={i}
                                      className="h-3 w-3 fill-gold text-gold"
                                    />
                                  )
                                )}
                              </div>
                            </td>
                            <td className="max-w-sm py-3.5 pe-4 text-ink-muted">
                              <p className="line-clamp-2">
                                {locale === "ar"
                                  ? item.commentAr
                                  : item.commentEn || item.commentAr}
                              </p>
                            </td>
                            <td className="py-3.5 pe-4">{item.sortOrder}</td>
                            <td className="py-3.5 pe-4">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleTestimonialActive(item)
                                }
                              >
                                <Badge
                                  variant={item.isActive ? "gold" : "muted"}
                                >
                                  {item.isActive
                                    ? t.admin.activeBadge
                                    : t.admin.pausedBadge}
                                </Badge>
                              </button>
                            </td>
                            <td className="whitespace-nowrap py-3.5 text-end">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setEditingTestimonial(item);
                                    setTestimonialModalOpen(true);
                                  }}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    handleDeleteTestimonial(item.id)
                                  }
                                  className="text-danger hover:bg-danger/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-border bg-surface-pure p-6">
                <div className="mb-4 flex flex-wrap gap-2">
                  {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map(
                    (st) => (
                      <Button
                        key={st}
                        type="button"
                        size="sm"
                        variant={
                          reviewStatusFilter === st ? "primary" : "outline"
                        }
                        onClick={() => setReviewStatusFilter(st)}
                      >
                        {st === "ALL"
                          ? t.shop.all
                          : st === "PENDING"
                          ? t.admin.statusPending
                          : st === "APPROVED"
                          ? t.admin.statusApproved
                          : t.admin.statusRejected}
                      </Button>
                    )
                  )}
                </div>

                {filteredReviews.length === 0 ? (
                  <p className="py-6 text-center text-xs text-ink-muted">
                    {t.admin.noProductReviewsYet}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-start text-xs">
                      <thead>
                        <tr className="border-b border-border text-[10px] uppercase tracking-[0.12em] text-ink-muted">
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colCustomer}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colFragrance}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colRating}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colComment}
                          </th>
                          <th className="py-3 pe-4 text-start">
                            {t.admin.colStatus}
                          </th>
                          <th className="py-3 text-end">{t.admin.colActions}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredReviews.map((rev) => (
                          <tr key={rev.id}>
                            <td className="py-3.5 pe-4 font-medium text-ink">
                              {rev.customerName}
                            </td>
                            <td className="py-3.5 pe-4 text-ink-muted">
                              {locale === "ar"
                                ? rev.productNameAr ?? rev.productId
                                : rev.productNameEn ?? rev.productId}
                            </td>
                            <td className="py-3.5 pe-4">
                              <div className="flex items-center gap-0.5 text-gold">
                                {Array.from({ length: rev.rating }).map(
                                  (_, i) => (
                                    <Star
                                      key={i}
                                      className="h-3 w-3 fill-gold text-gold"
                                    />
                                  )
                                )}
                              </div>
                            </td>
                            <td className="max-w-sm py-3.5 pe-4 text-ink-muted">
                              <p className="line-clamp-2">{rev.comment}</p>
                            </td>
                            <td className="py-3.5 pe-4">
                              <Badge
                                variant={
                                  rev.status === "APPROVED"
                                    ? "dark"
                                    : rev.status === "PENDING"
                                    ? "gold"
                                    : "muted"
                                }
                              >
                                {rev.status === "APPROVED"
                                  ? t.admin.statusApproved
                                  : rev.status === "PENDING"
                                  ? t.admin.statusPending
                                  : t.admin.statusRejected}
                              </Badge>
                            </td>
                            <td className="whitespace-nowrap py-3.5 text-end">
                              <div className="inline-flex items-center gap-1">
                                {rev.status !== "APPROVED" && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleReviewStatusChange(
                                        rev.id,
                                        "APPROVED"
                                      )
                                    }
                                    title={t.admin.approveBtn}
                                    className="text-gold"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </Button>
                                )}
                                {rev.status !== "REJECTED" && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleReviewStatusChange(
                                        rev.id,
                                        "REJECTED"
                                      )
                                    }
                                    title={t.admin.rejectBtn}
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </Button>
                                )}
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setEditingReview(rev);
                                    setReviewModalOpen(true);
                                  }}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteReview(rev.id)}
                                  className="text-danger hover:bg-danger/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SITE SETTINGS TAB (Full Width) */}
        {activeTab === "settings" && (
          <SiteSettingsForm
            locale={locale}
            settings={settings}
            onUpdated={(next) => setSettings(next)}
          />
        )}
      </main>

      {/* Add / Edit Fragrance Dialog */}
      <ProductFormDialog
        open={productModalOpen}
        onOpenChange={setProductModalOpen}
        locale={locale}
        categories={categories}
        editingProduct={editingProduct}
        defaultLowStockThreshold={defaultThreshold}
        onSaved={loadDashboardData}
      />

      {/* Add / Edit Category Dialog */}
      <CategoryFormDialog
        open={categoryModalOpen}
        onOpenChange={setCategoryModalOpen}
        locale={locale}
        editingCategory={editingCategory}
        nextSortOrder={categories.length + 1}
        onSaved={loadDashboardData}
      />

      {/* Add / Edit Home Testimonial Dialog */}
      <TestimonialFormDialog
        open={testimonialModalOpen}
        onOpenChange={setTestimonialModalOpen}
        locale={locale}
        editingTestimonial={editingTestimonial}
        onSaved={loadDashboardData}
      />

      {/* Add / Edit Product Review Dialog */}
      <ReviewFormDialog
        open={reviewModalOpen}
        onOpenChange={setReviewModalOpen}
        locale={locale}
        products={products}
        editingReview={editingReview}
        onSaved={loadDashboardData}
      />

      {/* Add Coupon Dialog */}
      <Dialog open={couponModalOpen} onOpenChange={setCouponModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.admin.createPromoTitle}</DialogTitle>
          </DialogHeader>
          <form noValidate onSubmit={handleCreateCoupon} className="space-y-4">
            <div>
              <Input
                placeholder={t.admin.couponCodePlaceholder}
                value={newCoupon.code}
                onChange={(e) => {
                  setNewCoupon({
                    ...newCoupon,
                    code: e.target.value.toUpperCase(),
                  });
                  if (couponErrors.code)
                    setCouponErrors((p) => ({ ...p, code: "" }));
                }}
                dir="ltr"
                className={cn(
                  "uppercase",
                  couponErrors.code && "border-danger"
                )}
              />
              {couponErrors.code && (
                <p className="mt-1 text-[11px] text-danger">
                  {couponErrors.code}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Select
                value={newCoupon.discountType}
                onValueChange={(val) =>
                  setNewCoupon({
                    ...newCoupon,
                    discountType: val as "PERCENT" | "FIXED",
                  })
                }
                dir={locale === "ar" ? "rtl" : "ltr"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENT">
                    {t.admin.couponPercent}
                  </SelectItem>
                  <SelectItem value="FIXED">{t.admin.couponFixed}</SelectItem>
                </SelectContent>
              </Select>
              <div>
                <Input
                  type="number"
                  placeholder={t.admin.couponValuePlaceholder}
                  value={newCoupon.discountValue}
                  onChange={(e) => {
                    setNewCoupon({
                      ...newCoupon,
                      discountValue: e.target.value,
                    });
                    if (couponErrors.discountValue)
                      setCouponErrors((p) => ({ ...p, discountValue: "" }));
                  }}
                  className={cn(
                    couponErrors.discountValue && "border-danger"
                  )}
                />
                {couponErrors.discountValue && (
                  <p className="mt-1 text-[11px] text-danger">
                    {couponErrors.discountValue}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Input
                type="number"
                placeholder={t.admin.couponMinPlaceholder}
                value={newCoupon.minOrderAmount}
                onChange={(e) => {
                  setNewCoupon({
                    ...newCoupon,
                    minOrderAmount: e.target.value,
                  });
                  if (couponErrors.minOrderAmount)
                    setCouponErrors((p) => ({ ...p, minOrderAmount: "" }));
                }}
                className={cn(
                  couponErrors.minOrderAmount && "border-danger"
                )}
              />
              {couponErrors.minOrderAmount && (
                <p className="mt-1 text-[11px] text-danger">
                  {couponErrors.minOrderAmount}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full">
              {t.admin.saveCoupon}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
