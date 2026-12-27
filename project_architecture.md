# project_architecture.md — شقوير تيك (Shoqair Tech)

مرجع معماري شامل لشجرة ملفات المشروع ومسؤولية كل مجلد وطبقة (Clean Architecture).

## 1. ملخص الهوية والمعمارية
- **النشاط:** كتالوج عرض إلكتروني (بدون دفع أونلاين) + تواصل مباشر عبر واتساب.
- **الهوية:** عربي RTL (`Cairo` font)، ألوان أسود أوبسيديان `#05070D` + ذهبي معدني `#F5B301` + أزرق نيون `#0099FF`.
- **الأيقونات:** `lucide-react` فقط (بدون إيموجي).
- **البيانات:** Next.js 15 App Router + TypeScript + Tailwind CSS + Supabase (PostgreSQL + Auth + Storage)، مع وضع معاينة تلقائي للقراءة فقط عند غياب متغيرات البيئة في `.env.local`.

## 2. شجرة الملفات والمسؤوليات

```text
├── public/brand/logo.jpg                           # شعار ويافطة شقوير تيك المرفقة
├── supabase/
│   ├── migrations/001_initial_schema.sql           # الجداول والقيود والفهارس والـ RLS وـ Storage Bucket
│   └── seed.sql                                    # بيانات البداية (الأقسام الرئيسية/الفرعية + الإعدادات)
├── src/
│   ├── middleware.ts                               # تحديث جلسة Supabase وحماية مسارات /admin/*
│   ├── domain/                                     # طبقة القواعد والكيانات النقية
│   │   ├── types/catalog.ts                        # الأنواع والتسميات العربية للحالات والوسوم
│   │   ├── entities/                               # Category, Product, Banner, StoreSettings
│   │   ├── repositories/                           # واجهات المستودعات (Interfaces)
│   │   └── services/
│   │       ├── categoryTree.ts                     # تحويل الأقسام لقائمة شجرية (رئيسي/فرعي)
│   │       ├── pricing.ts                          # منطق قبل/بعد العرض وحساب نسبة الخصم وتنسيق ج.م
│   │       ├── slug.ts                             # توليد الروابط المختصرة وتأمين الروابط الداخلية
│   │       └── whatsapp.ts                         # بناء رسائل واتساب العامة ورسائل تفاصيل المنتج
│   ├── application/                                # حالات الاستخدام ومخططات التحقق
│   │   ├── schemas/                                # categorySchema, productSchema, banner/settings/login
│   │   └── use-cases/                              # categoryUseCases, productUseCases
│   ├── infrastructure/                             # الربط الخارجي (Supabase + Storage + Demo fallback)
│   │   ├── supabase/                               # config.ts, client.ts, server.ts, adminGuard.ts
│   │   ├── mappers/catalogMappers.ts               # تحويل صفوف PostgreSQL لكيانات Domain
│   │   ├── storage/                                # imageCompressor.ts (WebP), supabaseStorageUploader.ts
│   │   ├── repositories/                           # مستودعات Supabase + factory.ts
│   │   └── demo/                                   # بيانات ومستودعات معاينة للقراءة فقط عند غياب .env.local
│   ├── presentation/                               # واجهات المستخدم (UI/UX Pro)
│   │   ├── lib/                                    # cn.ts, categoryIcon.tsx (Lucide icon mapper)
│   │   ├── ui/                                     # Button, Badge, Input, Select, Textarea, Modal, EmptyState
│   │   ├── layout/                                 # Header, SearchInputForm, Footer, FloatingWhatsApp
│   │   ├── storefront/                             # HeroSlider, TrustBar, CategoryShowcase, ProductCard, PriceBeforeAfter, FiltersBar, ProductGallery
│   │   └── admin/                                  # AdminShell, LoginForm, CategoriesManager, ProductsManager, ProductFormModal, OfferPricingFields, ProductImageUploader, SpecsEditor, BannersManager, SettingsForm
│   └── app/                                        # مسارات Next.js App Router
│       ├── layout.tsx                              # الجذر (RTL + Cairo + Metadata)
│       ├── globals.css                             # متغيرات الهوية البصرية والطبقات الزجاجية
│       ├── sitemap.ts & robots.ts                  # SEO ديناميكي مع إخفاء /admin عن محركات البحث
│       ├── (store)/
│       │   ├── layout.tsx                          # هيكل المتجر (Header + Footer + FloatingWhatsApp)
│       │   ├── page.tsx                            # الصفحة الرئيسية (سلايدر، ثقة، أقسام، عروض، أحدث، CTA)
│       │   ├── offers/page.tsx                     # صفحة جميع العروض قبل وبعد
│       │   ├── search/page.tsx                     # صفحة البحث والفلاتر
│       │   ├── categories/[slug]/page.tsx          # الأقسام الرئيسية وتبويبات الأقسام الفرعية
│       │   └── products/[slug]/page.tsx            # تفاصيل المنتج + المعرض + قبل/بعد + زر واتساب محمّل بالتفاصيل
│       └── admin/
│           ├── login/page.tsx                      # تسجيل دخول الأدمن الواحد
│           └── (dashboard)/                        # مسارات محمية بـ requireAdminUser()
│               ├── layout.tsx                      # غلاف لوحة الإدارة (AdminShell)
│               ├── page.tsx                        # إحصائيات عامة
│               ├── categories/page.tsx             # إدارة الأقسام الرئيسية والفرعية
│               ├── products/page.tsx               # إدارة المنتجات والعروض والصور
│               ├── banners/page.tsx                # إدارة البنرات المتحركة
│               └── settings/page.tsx               # إدارة رقم الواتساب ومعلومات الفرع
└── tests/domain.test.ts                            # اختبارات وحدة لمنطق العروض والواتساب والتحقق
```

## 3. متغيرات البيئة المطلوبة للربط الكامل
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `ADMIN_EMAIL`
- `NEXT_PUBLIC_SITE_URL`
