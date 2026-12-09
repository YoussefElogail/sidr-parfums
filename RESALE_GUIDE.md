# دليل إعادة البيع والاستنساخ لعملاء North Code (`RESALE_GUIDE.md`)

تم تصميم هذا المتجر كـ **أصل برمجي قابل لإعادة البيع (White-Label Core)** — تقدر تاخد نسخة منه لأي براند **عطور، ملابس، إكسسوارات، أو مستحضرات تجميل** في مصر والخليج وتطلّعه لايف في أقل من 30 دقيقة.

---

## الخطوة 1: استنساخ المشروع للعميل الجديد
1. انسخ المجلد بالكامل باسم براند العميل (مثلاً `al-noor-apparel`).
2. نفّذ:
   ```bash
   npm.cmd install
   ```

## الخطوة 2: تغيير الهوية البصرية والألوان (White-Label Tokens)
كل ألوان المتجر مربوطة في مكانين بس:
- **من لوحة التحكم مباشرة (`/admin` ← `Store Settings`):** تغيّر اسم البراند عربي وإنجليزي، شريط الإعلانات، رقم الواتساب، وحد الشحن المجاني ومصاريف الشحن لكل دولة.
- **للتغيير الدائم في الكود:**
  - افتح [store.defaults.ts](file:///C:/Users/ymohamed/.gemini/antigravity/scratch/sidr-parfums/src/config/store.defaults.ts) وعدّل `DEFAULT_STORE_SETTINGS` و`themeTokens` (`background`, `surface`, `primary`, `accent`, `border`).
  - أو عدّل المتغيرات في [globals.css](file:///C:/Users/ymohamed/.gemini/antigravity/scratch/sidr-parfums/src/app/globals.css).

## الخطوة 3: تحويل المتجر من «عطور» إلى «ملابس» (في دقائق)
الـ Database Schema مصممة أصلاً لدعم القطاعات المتعددة:
- في `ProductVariant`: بدل `50ml / 100ml` حط `S / M / L / XL` أو `M - Black`.
- في `Product.attributes`: بدل `topNotes / heartNotes / baseNotes` خزّن `{ fabric: "100% Egyptian Cotton", fit: "Oversized", care: "Cold Wash" }`.
- بدّل الصور داخل `public/images/products/` بصور منتجات العميل.

## الخطوة 4: التبديل لقاعدة بيانات حقيقية (PostgreSQL)
1. أنشئ قاعدة بيانات مجانية على **Neon** أو **Supabase**.
2. في `.env.local` (أو إعدادات Vercel) حط:
   ```env
   DATA_PROVIDER="prisma"
   DATABASE_URL="postgresql://..."
   JWT_SECRET="strong-random-32-char-secret"
   ADMIN_EMAIL="owner@clientbrand.com"
   ADMIN_PASSWORD="StrongPassword123!"
   ```
3. نفّذ:
   ```bash
   npm.cmd run db:generate
   npm.cmd run db:push
   npm.cmd run db:seed
   ```

## الخطوة 5: النشر على Vercel بضغطة زر
1. ارفع المشروع على GitHub Repo خاص بالعميل.
2. اربطه على Vercel، وضيف متغيرات البيئة (`.env`).
3. اربط دومين العميل (مثل `www.clientbrand.com`) — مبروك، المتجر لايف!
