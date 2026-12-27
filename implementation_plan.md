# خطة تنفيذ متجر شقوير تيك (Shoqair Tech)

## 1. ملخص المشروع والهوية البصرية
- **النشاط:** كتالوج إلكتروني للعرض فقط (بدون دفع أونلاين أو سلة دفع) مع تواصل مباشر عبر **واتساب**.
- **المرجع التصميمي والتنظيمي:** مستوحى من تقسيم متجر `abu-elnour.com` (أقسام واضحة، بنرات عروض، شريط ثقة، بحث وفلاتر، بطاقات منتجات)، مكيّف بالكامل لهوية **شقوير تيك** (`موبايلات` • `كاسيتات` • `إكسسوارات` • `جودة مضمونة` • `كل جديد في عالم التكنولوجيا`).
- **اللغة والاتجاه والعملة:** عربي بالكامل (`lang="ar" dir="rtl"`) — العملة: **ج.م**.
- **لوحة الألوان (مشتقة مباشرة من اليافطة):**
  - الخلفية الأساسية: أسود أوبسيديان `#05070D` وبطاقات `#0B1020` / `#10172A` مع حدود زجاجية شفافة دقيقة.
  - اللون الأساسي (CTA / العروض / الإبراز): ذهبي معدني `#F5B301` بتدرج `#FFD24C` -> `#C78B00`.
  - اللون التقني الثانوي (توهج / Focus / شارات): أزرق نيون `#0099FF` / `#00D4FF`.
  - النصوص: أبيض معدني `#F8FAFC`، ثانوي فضي `#94A3B8`.
  - حالات: متوفر `#10B981`، نفذت الكمية `#EF4444`، عرض خاص `#F5B301`.
- **الخط والأيقونات:** خط `Cairo` عبر `next/font/google` + مكتبة أيقونات `lucide-react` فقط (ممنوع استخدام الإيموجي كأيقونات نهائياً). حركات ناعمة ومضبوطة عبر `framer-motion` وانتقالات CSS.

---

## 2. التقنيات المختارة (Tech Stack)
- **Framework:** Next.js (App Router) + TypeScript (Strict Mode)
- **Styling:** Tailwind CSS + CSS Variables للهوية البصرية
- **Icons & Motion:** `lucide-react` + `framer-motion`
- **Validation:** `zod` (على العميل والخادم)
- **Forms:** `react-hook-form` + `@hookform/resolvers`
- **Backend / Database / Auth / Storage:** Supabase (PostgreSQL + Row Level Security + Auth بحساب أدمن واحد + Storage للصور)
- **Image Optimization:** ضغط وتحويل الصور تلقائياً إلى `WebP` قبل الرفع من الموبايل أو الكمبيوتر + `next/image`
- **Hosting:** Vercel (الواجهة) + Supabase (البيانات والملفات)

---

## 3. معمارية النظام (Strict Clean Architecture)
الالتزام التام بملفات صغيرة ذات مسؤولية واحدة (مفضل 20–50 سطراً لكل ملف)، مفصولة إلى 4 طبقات واضحة، مع توثيق الشجرة الكاملة باستمرار في ملف `project_architecture.md`:

```text
src/
├── domain/                 # الكيانات والقواعد التجارية (بدون أي اعتماد على Next أو Supabase)
│   ├── entities/           # Category, Product, Offer, Banner, StoreSettings, ProductImage
│   ├── repositories/       # واجهات (Interfaces) للتعامل مع البيانات
│   ├── services/           # منطق حساب الخصم/قبل وبعد، والتحقق من حالة العرض، وبناء رسائل واتساب
│   └── types/              # الأنواع المشتركة (StockStatus, ProductCondition, ProductTag, Filters)
├── application/            # حالات الاستخدام (Use Cases) والتحقق (Zod Schemas) والـ DTOs
│   ├── schemas/            # categorySchema, productSchema, bannerSchema, settingsSchema, authSchema
│   └── use-cases/          # categories/, products/, banners/, settings/
├── infrastructure/         # التنفيذ الفعلي للبيانات والتخزين والمصادقة
│   ├── supabase/           # client.ts, server.ts, adminGuard.ts, database.types.ts
│   ├── repositories/       # supabaseCategoryRepo, supabaseProductRepo, supabaseBannerRepo, supabaseSettingsRepo
│   └── storage/            # imageCompressor.ts (WebP), supabaseStorageUploader.ts
├── presentation/           # مكونات الواجهة (UI/UX Pro)
│   ├── theme/              # tokens, fonts, animation presets
│   ├── ui/                 # Button, Card, Badge, Input, Select, Modal, ConfirmDialog, Skeleton, EmptyState
│   ├── layout/             # Header, Navbar, Footer, MobileDrawer, FloatingWhatsApp
│   ├── storefront/         # HeroSlider, TrustBar, CategoryGrid, OffersSection, ProductCard, PriceBeforeAfter, FiltersBar, Gallery, SpecsTable
│   └── admin/              # AdminShell, Sidebar, StatsGrid, CategoryForm, ProductForm, OfferPricingFields, ImageUploader, SpecsEditor, BannerForm, SettingsForm
└── app/                    # مسارات Next.js App Router (رقيقة - تستدعي use-cases وتمرر البيانات فقط)
    ├── (store)/            # /, /offers, /search, /categories/[slug], /products/[slug]
    ├── admin/              # /admin/login, /admin, /admin/categories, /admin/products, /admin/banners, /admin/settings
    └── api/                # مسارات مساعدة عند الحاجة (مثل revalidation)
```

---

## 4. تصميم قاعدة البيانات (Supabase PostgreSQL + RLS)

### 4.1 الجداول الأساسية
1. **`categories`** (أقسام رئيسية وفرعية بتسلسل شجري `parent_id`):
   - `id` (uuid PK), `parent_id` (uuid FK nullable -> categories.id)
   - `name` (text), `slug` (text unique), `description` (text nullable)
   - `image_url` (text nullable), `icon_name` (text nullable — اسم أيقونة Lucide)
   - `sort_order` (int default 0), `is_active` (bool default true)
   - `created_at`, `updated_at`
2. **`products`**:
   - `id` (uuid PK)
   - `category_id` (uuid FK -> categories.id — القسم الرئيسي)
   - `subcategory_id` (uuid FK nullable -> categories.id — القسم الفرعي)
   - `name` (text), `slug` (text unique), `brand` (text nullable)
   - `description` (text nullable)
   - `condition` (enum: `new` | `used` | `refurbished`)
   - `price` (numeric(10,2) — السعر الأساسي/الحالي للعرض والفرز)
   - `has_offer` (bool default false)
   - `price_before` (numeric(10,2) nullable — السعر قبل العرض يُدخله الأدمن يدوياً)
   - `price_after` (numeric(10,2) nullable — السعر بعد العرض يُدخله الأدمن يدوياً)
   - `stock_status` (enum: `in_stock` | `out_of_stock` | `hidden`)
   - `tags` (text[] — مثل `new_arrival`, `best_seller`, `guaranteed`)
   - `specs` (jsonb default `[]` — مصفوفة `{ label, value }`)
   - `is_featured` (bool default false)
   - `created_at`, `updated_at`
   - **قيد تكامل (DB Check):** إذا كان `has_offer = true` يجب أن يكون `price_before > 0` و `price_after > 0` و `price_after < price_before`، ويُحفظ `price = price_after` لتوحيد البحث والترتيب بالسعر.
3. **`product_images`**:
   - `id` (uuid PK), `product_id` (uuid FK -> products.id ON DELETE CASCADE)
   - `image_url` (text), `storage_path` (text), `is_primary` (bool), `sort_order` (int)
4. **`banners`** (سلايدر الرئيسية):
   - `id` (uuid PK), `title` (text), `subtitle` (text nullable), `image_url` (text), `cta_label` (text nullable), `cta_href` (text nullable), `sort_order` (int), `is_active` (bool)
5. **`store_settings`** (سجل واحد فقط للتحكم العام):
   - `id` (int PK default 1 CHECK id=1)
   - `store_name`, `tagline`, `whatsapp_number`, `phone_number`, `address`, `working_hours`, `facebook_url`, `instagram_url`, `tiktok_url`, `map_url`

### 4.2 قواعد الأمان والـ RLS
- **القراءة العامة (Anon):** مسموحة فقط للأقسام الفعّالة (`is_active = true`) والمنتجات غير المخفية (`stock_status <> 'hidden'`) والبنرات الفعّالة وإعدادات المتجر العامة.
- **الكتابة والتعديل والحذف (Admin Only):** محصورة بحساب الأدمن الواحد المعتمد (`auth.jwt() ->> 'email' = '<ADMIN_EMAIL>'` مع جدول/دالة `is_admin()`).
- **التخزين (Supabase Storage Bucket `catalog`):** قراءة عامة، ورفع/حذف للأدمن فقط، مع حد حجم أقصى (`5MB`) وامتدادات صور مسموحة (`webp`, `jpeg`, `png`).

---

## 5. منطق الأعمال والحالات الحدية (Business Rules & Edge Cases)

### 5.1 منطق العروض ("قبل وبعد")
- في لوحة الأدمن: الأدمن يفعّل خيار **"يوجد عرض على المنتج"** ويكتب يدوياً:
  - **السعر قبل العرض (`price_before`)**
  - **السعر بعد العرض (`price_after`)**
- يظهر للأدمن وللعميل فوراً **نسبة التوفير (%) وقيمة الخصم (ج.م)** كحساب تلقائي للعرض فقط.
- **التحقق ومنع الأخطاء:** رفض الحفظ إذا كان `price_after >= price_before` أو أي رقم `<= 0`.
- **أماكن الظهور:** أي منتج فعّال (`stock_status <> 'hidden'`) و `has_offer = true` يظهر تلقائياً في:
  1. قسم **"أقوى العروض"** في الصفحة الرئيسية.
  2. صفحة **`/offers`** المخصصة.
  3. نتائج **البحث (`/search`)**.
  4. **القسم الرئيسي والفرعي** الخاص به.

### 5.2 منطق رسائل واتساب
- **زر واتساب العائم / العام في الصفحة الرئيسية:** يفتح `https://wa.me/{number}?text=...` برسالة استفسار عامة:
  > "السلام عليكم، أستفسر عن طلب من متجر شقوير تيك"
- **زر واتساب من كارت أو صفحة المنتج:** يفتح برسالة جاهزة تحتوي على:
  > اسم المنتج + القسم (والفرعي إن وجد) + الحالة + السعر الحالي (أو "قبل: X ج.م — بعد العرض: Y ج.م") + رابط المنتج.
- **تنظيف الرقم:** إزالة المسافات والرموز الزائدة وتوحيد صيغة كود مصر `20...`.

### 5.3 حماية حذف الأقسام والمنتجات
- منع حذف قسم رئيسي مرتبط بأقسام فرعية أو منتجات مع رسالة واضحة توضح العدد، أو نقل/تأكيد واضح قبل الحذف.
- عند حذف منتج أو صورة: حذف الملف الفعلي من Supabase Storage لتجنب الملفات اليتيمة.

---

## 6. مراحل التنفيذ خطوة بخطوة (Phases)

### المرحلة 1: تهيئة المشروع والبنية الأساسية
1. إنشاء مشروع Next.js (App Router, TypeScript, Tailwind CSS) في مجلد العمل.
2. تثبيت الاعتماديات: `lucide-react`, `framer-motion`, `zod`, `react-hook-form`, `@hookform/resolvers`, `@supabase/supabase-js`, `@supabase/ssr`.
3. نسخ شعار **شقوير تيك** المرفق إلى `public/brand/logo.jpg`.
4. إعداد `src/app/layout.tsx` باتجاه RTL وخط `Cairo` ومتغيرات الهوية البصرية في `globals.css`.
5. إنشاء `project_architecture.md` لتوثيق شجرة الملفات ومسؤولية كل مجلد.

### المرحلة 2: طبقة Domain & Application (منطق الأعمال)
1. إنشاء الكيانات والأنواع (`entities/`, `types/`).
2. بناء دوال المجال النقية: `pricing.ts` (حساب قبل/بعد ونسبة الخصم والـ format بالـ ج.م)، `whatsapp.ts` (بناء رسائل واتساب العامة ورسائل المنتج)، `slug.ts` (توليد روابط نظيفة تدعم العربي/اللاتيني).
3. تعريف واجهات المستودعات (`repositories/`).
4. إنشاء مخططات `Zod` (`schemas/`) وحالات الاستخدام (`use-cases/`).

### المرحلة 3: طبقة Infrastructure وملف Database Migrations
1. كتابة ملف `supabase/migrations/001_initial_schema.sql` (الجداول، القيود، الفهارس، الدوال، الـ RLS، وـ Storage policies) + `supabase/seed.sql` (أقسام مبدئية: موبايلات، كاسيتات، إكسسوارات مع أقسام فرعية واقعية وإعدادات افتراضية).
2. إعداد عملاء Supabase (`client.ts`, `server.ts`, `middleware.ts`, `adminGuard.ts`).
3. بناء المستودعات الفعلية (`supabaseCategoryRepo`, `supabaseProductRepo`, `supabaseBannerRepo`, `supabaseSettingsRepo`).
4. بناء خدمة ضغط الصور `imageCompressor.ts` (WebP) ورافع الصور `supabaseStorageUploader.ts`.

### المرحلة 4: المكونات المشتركة (UI Kit + Layout)
1. بناء عناصر الواجهة الأساسية المتوافقة مع ثيم أسود/ذهبي/أزرق نيون: `Button`, `Badge`, `Card`, `Input`, `Select`, `Textarea`, `Switch`, `Modal`, `ConfirmDialog`, `Skeleton`, `EmptyState`, `Toast`.
2. بناء `Header` (لوجو شقوير تيك، شريط بحث سريع، روابط الأقسام الرئيسية والفرعية، رابط العروض، قائمة موبايل).
3. بناء `Footer` (شعار، روابط الأقسام، عنوان الفرع، أرقام التواصل، السوشيال ميديا، شارة الجودة).
4. بناء `FloatingWhatsApp` (زر عائم أنيق برسالة الاستفسار العامة).

### المرحلة 5: واجهة المتجر للعملاء (Storefront)
1. الصفحة الرئيسية (`/`):
   - `HeroSlider` (بنرات متحركة قابلة للإدارة من الأدمن + تصميم افتراضي فخم باللوجو إذا لم تُضف بنرات).
   - `TrustBar` (`جودة مضمونة`، `أحدث الموديلات`، `عروض متجددة`، `تواصل فوري عبر واتساب`).
   - `CategoryShowcase` (بطاقات الأقسام الرئيسية والفرعية بأسلوب `abu-elnour.com`).
   - `OffersSection` ("أقوى العروض" — بطاقات بسعر قبل/بعد وشارة نسبة الخصم).
   - `FeaturedProducts` (الأكثر مبيعاً / وصل حديثاً).
   - شريط CTA للواتساب ومعلومات الفرع.
2. صفحة القسم الرئيسي والفرعي (`/categories/[slug]`): تبويبات الأقسام الفرعية، فلاتر (السعر، الماركة، الحالة، العروض فقط)، الترتيب.
3. صفحة العروض (`/offers`) وصفحة البحث الفوري (`/search`) مع دمج السعر قبل/بعد في النتائج.
4. صفحة تفاصيل المنتج (`/products/[slug]`): معرض صور، السعر قبل/بعد مع قيمة ونسبة التوفير، الحالة والتوفر، المواصفات التقنية، وسوم التسويق، زر واتساب محمّل بتفاصيل المنتج كاملة، منتجات مشابهة.

### المرحلة 6: لوحة تحكم الأدمن (`/admin`)
1. صفحة تسجيل الدخول (`/admin/login`) بحساب الإيميل والباسورد الواحد + حماية كل مسارات `/admin/*` عبر Middleware وتحقق خادمي.
2. الهيكل العام للوحة (`AdminShell` متجاوب مع الموبايل والكمبيوتر + إحصائيات سريعة في `/admin`).
3. إدارة الأقسام (`/admin/categories`): إضافة/تعديل/حذف أقسام رئيسية وفرعية، ترتيب، أيقونة/صورة، تفعيل/تعطيل، حماية من الحذف عند وجود منتجات.
4. إدارة المنتجات (`/admin/products`): جدول مع بحث وفلترة، إضافة/تعديل/حذف، اختيار القسم الرئيسي ثم الفرعي ديناميكياً، رفع عدة صور مباشرة مع معاينة واختيار صورة رئيسية، قسم العرض (مفتاح تفعيل + إدخال السعر قبل وبعد + معاينة فورية لكارت السعر ونسبة الخصم)، حالة المخزون (متوفر/نفذت الكمية/مخفي)، وسوم (وصل حديثاً/الأكثر مبيعاً/جودة مضمونة)، محرر مواصفات ديناميكي.
5. إدارة البنرات (`/admin/banners`) وإعدادات المتجر (`/admin/settings`) لتعديل رقم الواتساب وبيانات التواصل والسوشيال ميديا بدون تعديل الكود.

### المرحلة 7: الاختبار، SEO، ومراجعة الجودة
1. اختبارات وحدة (`vitest`) لمنطق التسعير قبل/بعد، نسبة الخصم، ورسائل واتساب، والتحقق من Zod schemas.
2. إعداد SEO ديناميكي (`metadata`, OpenGraph, `sitemap.ts`, `robots.ts`).
3. فحص البناء (`npm run build` / TypeScript check / ESLint) والتأكد من خلوه من الأخطاء.
4. مراجعة التوافق مع الموبايل (Responsive RTL) والتأكد من عدم وجود أي إيموجي مبرمج أو ملفات متضخمة.
5. تحديث `project_architecture.md` بالحالة النهائية.

---

## 7. بيانات ستُلزم أثناء الربط مع Supabase والنشر
- `NEXT_PUBLIC_SUPABASE_URL` و `NEXT_PUBLIC_SUPABASE_ANON_KEY` (بعد إنشاء مشروع Supabase مجاني).
- `ADMIN_EMAIL` (الإيميل المعتمد الوحيد للوحة الأدمن).
- رقم الواتساب الحقيقي ومعلومات الفرع (يمكن تحديثها لاحقاً من صفحة `/admin/settings` مباشرة).
