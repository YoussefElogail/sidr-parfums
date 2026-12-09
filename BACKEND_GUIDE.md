# دليل الـ Backend لمشروع SIDR PARFUMS (North Code Core)

تم بناء الباك إند بمعمارية واضحة جداً ومقسّمة طبقات بنفس أسلوب **Express + Prisma + PostgreSQL** اللي إنت متعود عليه، عشان تقدر تفهمه وتعدّل عليه وتنسخه لأي عميل جديد في دقائق.

---

## 1. مقارنة سريعة: كيف يطابق هذا المشروع أسلوب Express؟

| في Express العادي | في هذا المشروع (`src/`) | الوظيفة |
|---|---|---|
| `routes/*.routes.ts` | `src/app/api/**/route.ts` | مجرد نقاط دخول رفيعة (5–10 سطور) تحوّل الطلب للـ Controller |
| `controllers/*.controller.ts` | `src/server/controllers/*.controller.ts` | استقبال الـ Request، فحص المدخلات بـ `Zod`، واستدعاء الـ Service |
| `middlewares/auth.ts` | `src/server/auth/require-admin.ts` | حماية مسارات `/api/admin/*` عبر JWT (`HttpOnly Cookie` أو `Bearer Token`) |
| `services/*.service.ts` | `src/server/services/*.service.ts` | منطق البيزنس: حساب الأسعار، الشحن المجاني، الكوبونات، رسائل واتساب |
| `models / prisma` | `prisma/schema.prisma` + `src/server/repositories/` | التعامل مع قاعدة البيانات بنمط **Dual-Mode** (`Demo` ↔ `PostgreSQL`) |
| `validators/*.ts` | `src/lib/validators/*.schema.ts` | قواعد التحقق باستخدام `Zod` |
| `errorHandler` | `src/lib/http/errors.ts` + `api-response.ts` | أخطاء موحدة (`BadRequestError`, `NotFoundError`, `UnauthorizedError`) |

---

## 2. ميزة الـ Dual-Mode (التشغيل المزدوج)

المشروع يشتغل فوراً بدون تثبيت أي قاعدة بيانات:
- **`DATA_PROVIDER="demo"` (الافتراضي):** يستخدم `DemoStoreRepository` مع بيانات جاهزة من `src/config/store.defaults.ts` ويحفظ الطلبات والتعديلات في `data/demo-db.json` (مع fallback للذاكرة على Serverless).
- **`DATA_PROVIDER="prisma"` (للعملاء الحقيقيين):** يستخدم `PrismaStoreRepository` وقاعدة بيانات **PostgreSQL** حقيقية عبر `PrismaClient`.

### التبديل إلى PostgreSQL (Neon / Supabase / Local) في دقيقتين:
1. افتح `.env.local` (أو إعدادات البيئة في Vercel) وغيّر:
   ```env
   DATA_PROVIDER="prisma"
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DB_NAME?sslmode=require"
   ```
2. نفّذ الأوامر التالية:
   ```bash
   npm.cmd run db:generate
   npm.cmd run db:push
   npm.cmd run db:seed
   ```

---

## 3. بيانات دخول الأدمن التجريبية (Demo Admin)

- **Email:** `admin@sidrparfums.com`
- **Password:** `SidrAdmin2026!`
*(يتم قراءتها من `.env.local` — غيّرها لأي عميل جديد).*

---

## 4. مرجع الـ API Endpoints

### واجهات المتجر العامة (Public)
- `GET /api/health` — فحص حالة السيرفر والـ Provider النشط.
- `GET /api/store/settings` — إعدادات الهوية، الألوان، العملات، الشحن، رقم الواتساب.
- `GET /api/categories` — التصنيفات مرتبة.
- `GET /api/products` — جلب العطور مع دعم الفلاتر:
  - `?category=oud-oriental`
  - `?audience=UNISEX|MEN|WOMEN`
  - `?note=Oud`
  - `?minPrice=1000&maxPrice=4000`
  - `?search=Royal`
  - `?featured=true`
  - `?sort=featured|best-sellers|price-asc|price-desc|newest`
  - `?page=1&limit=12`
- `GET /api/products/[slug]` — تفاصيل العطر + الأحجام + 4 عطور مقترحة.
- `POST /api/coupons/validate` — التحقق من الكوبون (`{ code, subtotalEgp, currency }`). الكوبونات الجاهزة: `SIDR10`، `WELCOME250`.
- `POST /api/orders` — إنشاء طلب جديد (حساب السعر والخصم والشحن على السيرفر + خصم المخزون + توليد رابط واتساب).
- `GET /api/orders/track?orderNumber=SDR-10482&phone=01002345678` — تتبع الطلب بأمان.

### واجهات لوحة التحكم (Admin — تتطلب Cookie أو Bearer Token)
- `POST /api/admin/auth/login` — تسجيل الدخول.
- `POST /api/admin/auth/logout` — تسجيل الخروج.
- `GET /api/admin/auth/me` — بيانات الأدمن الحالي.
- `GET /api/admin/analytics` — إحصائيات المبيعات، الطلبات الجديدة، تنبيهات المخزون المنخفض، والأكثر مبيعاً.
- `GET /api/admin/orders` — قائمة الطلبات مع بحث وفلتر بالحالة.
- `PATCH /api/admin/orders/[id]` — تحديث حالة الطلب (`NEW | PREPARING | SHIPPED | DELIVERED | CANCELLED`).
- `GET /api/admin/products` & `POST /api/admin/products` — استعراض وإضافة عطر جديد بأحجامه.
- `PATCH /api/admin/products/[id]` & `DELETE /api/admin/products/[id]` — تعديل أو حذف عطر.
- `GET /api/admin/coupons` & `POST /api/admin/coupons` — استعراض وإضافة كوبون.
- `PATCH /api/admin/coupons/[id]` & `DELETE /api/admin/coupons/[id]` — تعديل أو حذف كوبون.
- `PATCH /api/admin/settings` — تحديث اسم البراند، الألوان، الشحن، أو رقم الواتساب.

---

## 5. اختبار الـ API أوتوماتيكياً

شغّل السيرفر (`npm.cmd run dev`) وفي تيرمينال تاني نفّذ:
```bash
npm.cmd run test:api
```
