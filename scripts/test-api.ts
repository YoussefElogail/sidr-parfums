import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3099";

async function requestJson(
  path: string,
  options: RequestInit = {}
): Promise<{ status: number; body: any; headers: Headers }> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body, headers: res.headers };
}

async function runTests() {
  console.log(`Running API integration tests against ${BASE_URL}...\n`);

  // 1. Health check
  const health = await requestJson("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.success, true);
  assert.ok(["demo", "prisma"].includes(health.body.data.provider));
  assert.equal(health.body.data.dbConnected, true);
  console.log(`✔ GET /api/health (provider=${health.body.data.provider})`);

  // 2. Store settings & categories
  const settingsRes = await requestJson("/api/store/settings");
  assert.equal(settingsRes.status, 200);
  assert.equal(settingsRes.body.data.brandNameEn, "SIDR PARFUMS");
  const originalAnnouncement = settingsRes.body.data.announcementEn;

  const categoriesRes = await requestJson("/api/categories");
  assert.equal(categoriesRes.status, 200);
  assert.equal(categoriesRes.body.data.length, 4);
  console.log("✔ GET /api/store/settings & /api/categories");

  // 3. Product listing & filters
  const allProducts = await requestJson("/api/products");
  assert.equal(allProducts.status, 200);
  assert.ok(allProducts.body.data.length >= 10);

  const filteredProducts = await requestJson(
    "/api/products?category=oud-oriental&note=Saffron&sort=price-asc"
  );
  assert.equal(filteredProducts.status, 200);
  assert.ok(filteredProducts.body.data.length >= 1);

  const royalOudRes = await requestJson("/api/products/royal-oud");
  assert.equal(royalOudRes.status, 200);
  assert.equal(royalOudRes.body.data.product.slug, "royal-oud");
  assert.ok(royalOudRes.body.data.related.length >= 1);
  console.log("✔ GET /api/products (filters + details + related)");

  // 4. Coupon validation
  const validCoupon = await requestJson("/api/coupons/validate", {
    method: "POST",
    body: JSON.stringify({
      code: "SIDR10",
      subtotalEgp: 2850,
      currency: "EGP",
    }),
  });
  assert.equal(validCoupon.status, 200);
  assert.equal(validCoupon.body.data.discountEgp, 285);

  const invalidCoupon = await requestJson("/api/coupons/validate", {
    method: "POST",
    body: JSON.stringify({
      code: "FAKE99",
      subtotalEgp: 2850,
      currency: "EGP",
    }),
  });
  assert.equal(invalidCoupon.status, 400);
  console.log("✔ POST /api/coupons/validate (valid + invalid)");

  // 5. Create order & verify server-side totals + stock decrement + WhatsApp URL
  const royalOudProduct = royalOudRes.body.data.product;
  const variant50ml = royalOudProduct.variants.find(
    (v: any) => v.label === "50ml"
  );
  assert.ok(variant50ml, "50ml variant must exist");
  const initialStock = variant50ml.stockQty;

  const createOrderRes = await requestJson("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      customerName: "Youssef Mohamed",
      customerPhone: "+201001234567",
      country: "EG",
      city: "Cairo",
      address: "15 El-Thawra St, Heliopolis",
      currency: "EGP",
      locale: "en",
      paymentMethod: "COD",
      couponCode: "SIDR10",
      items: [
        {
          productId: royalOudProduct.id,
          variantId: variant50ml.id,
          quantity: 1,
        },
      ],
    }),
  });
  assert.equal(createOrderRes.status, 201);
  const createdOrder = createOrderRes.body.data.order;
  assert.match(createdOrder.orderNumber, /^SDR-\d+$/);
  assert.equal(createdOrder.subtotal, 2850);
  assert.equal(createdOrder.discountAmount, 285);
  assert.equal(createdOrder.shippingFee, 0); // > 2000 EGP free shipping
  assert.equal(createdOrder.total, 2565);
  assert.ok(
    createOrderRes.body.data.whatsappUrl.startsWith("https://wa.me/"),
    "WhatsApp URL must be generated"
  );

  // Confirm stock decremented
  const afterOrderProduct = await requestJson("/api/products/royal-oud");
  const updated50ml = afterOrderProduct.body.data.product.variants.find(
    (v: any) => v.id === variant50ml.id
  );
  assert.equal(updated50ml.stockQty, initialStock - 1);
  console.log("✔ POST /api/orders (server pricing + stock decrement + WhatsApp URL)");

  // 6. Track order (valid + wrong phone)
  const trackOk = await requestJson(
    `/api/orders/track?orderNumber=${createdOrder.orderNumber}&phone=01001234567`
  );
  assert.equal(trackOk.status, 200);
  assert.equal(trackOk.body.data.order.id, createdOrder.id);

  const trackFail = await requestJson(
    `/api/orders/track?orderNumber=${createdOrder.orderNumber}&phone=01099999999`
  );
  assert.equal(trackFail.status, 404);
  console.log("✔ GET /api/orders/track");

  // 7. Admin auth guard check (401 without token)
  const unauthAnalytics = await requestJson("/api/admin/analytics");
  assert.equal(unauthAnalytics.status, 401);

  const loginRes = await requestJson("/api/admin/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: process.env.ADMIN_EMAIL ?? "admin@sidrparfums.com",
      password: process.env.ADMIN_PASSWORD ?? "SidrAdmin2026!",
    }),
  });
  assert.equal(loginRes.status, 200);
  const setCookie = loginRes.headers.get("set-cookie");
  const bearerToken = loginRes.body.data.token;
  assert.ok(setCookie?.includes("sidr_admin_token"), "HttpOnly cookie must be set");
  assert.ok(bearerToken, "JWT token must be returned");

  const authHeaders = {
    Cookie: setCookie!.split(";")[0],
    Authorization: `Bearer ${bearerToken}`,
  };

  const meRes = await requestJson("/api/admin/auth/me", { headers: authHeaders });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.data.email, "admin@sidrparfums.com");
  console.log("✔ Admin Auth (401 guard + login + cookie/JWT verification)");

  // 8. Admin Analytics & Order Status Update
  const analyticsRes = await requestJson("/api/admin/analytics", {
    headers: authHeaders,
  });
  assert.equal(analyticsRes.status, 200);
  assert.ok(analyticsRes.body.data.totalRevenueEgp > 0);
  assert.ok(analyticsRes.body.data.lowStockVariants.length >= 1);

  const statusUpdate = await requestJson(
    `/api/admin/orders/${createdOrder.id}`,
    {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify({ status: "PREPARING" }),
    }
  );
  assert.equal(statusUpdate.status, 200);
  assert.equal(statusUpdate.body.data.status, "PREPARING");
  console.log("✔ GET /api/admin/analytics & PATCH /api/admin/orders/[id]");

  // 9. Admin Product CRUD + Cleanup
  const createProd = await requestJson("/api/admin/products", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      categoryId: "cat-oud-oriental",
      slug: "test-amber-smoke",
      nameAr: "عنبر تجريبي",
      nameEn: "Test Amber Smoke",
      subtitleAr: "عنبر • دخان",
      subtitleEn: "Amber • Smoke",
      descriptionAr: "عطر تجريبي لاختبار الـ API",
      descriptionEn: "Temporary test fragrance for automated API verification.",
      concentration: "Extrait de Parfum",
      audience: "UNISEX",
      images: ["/images/products/royal-oud-1.jpg"],
      variants: [
        {
          label: "50ml",
          sku: "SDR-TEST-050",
          price: 2100,
          stockQty: 10,
          sortOrder: 1,
        },
      ],
    }),
  });
  assert.equal(createProd.status, 201);
  const createdProdId = createProd.body.data.id;

  const patchProd = await requestJson(`/api/admin/products/${createdProdId}`, {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({ nameEn: "Test Amber Smoke Updated" }),
  });
  assert.equal(patchProd.status, 200);
  assert.equal(patchProd.body.data.nameEn, "Test Amber Smoke Updated");

  const delProd = await requestJson(`/api/admin/products/${createdProdId}`, {
    method: "DELETE",
    headers: authHeaders,
  });
  assert.equal(delProd.status, 200);
  console.log("✔ Admin Products CRUD (create -> update -> delete)");

  // 10. Admin Coupon CRUD + Cleanup
  const createCoupon = await requestJson("/api/admin/coupons", {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      code: "TEST15",
      discountType: "PERCENT",
      discountValue: 15,
      minOrderAmount: 500,
      isActive: true,
    }),
  });
  assert.equal(createCoupon.status, 201);
  const createdCouponId = createCoupon.body.data.id;

  const delCoupon = await requestJson(`/api/admin/coupons/${createdCouponId}`, {
    method: "DELETE",
    headers: authHeaders,
  });
  assert.equal(delCoupon.status, 200);
  console.log("✔ Admin Coupons CRUD (create -> delete)");

  // 11. Admin Settings Patch + Restore
  const patchSettings = await requestJson("/api/admin/settings", {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({ announcementEn: "Updated Test Announcement" }),
  });
  assert.equal(patchSettings.status, 200);
  assert.equal(
    patchSettings.body.data.announcementEn,
    "Updated Test Announcement"
  );

  const restoreSettings = await requestJson("/api/admin/settings", {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({ announcementEn: originalAnnouncement }),
  });
  assert.equal(restoreSettings.status, 200);
  console.log("✔ PATCH /api/admin/settings (update + restore)");

  console.log("\nAll API tests passed successfully! ✅");
}

runTests().catch((err) => {
  console.error("\nAPI test suite failed ❌", err);
  process.exit(1);
});
