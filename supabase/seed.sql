-- Replace admin email with your real Supabase Auth admin user email
insert into public.admin_config (id, admin_email)
values (1, 'admin@shoqairtech.com')
on conflict (id) do nothing;

-- Default Store Settings
insert into public.store_settings (
  id, store_name, tagline, whatsapp_number, phone_number, address, working_hours
)
values (
  1,
  'شقوير تيك',
  'كل جديد في عالم التكنولوجيا',
  '201000000000',
  '01000000000',
  'أضف عنوان الفرع من لوحة التحكم',
  'يومياً من 12 ظهراً حتى 11 مساءً'
)
on conflict (id) do nothing;

-- Main Categories matching the store signage
insert into public.categories (name, slug, description, icon_name, sort_order, is_active)
values
  ('موبايلات', 'mobiles', 'أحدث الهواتف الذكية الأصلية بضمان وجودة مضمونة', 'Smartphone', 1, true),
  ('كاسيتات', 'car-audio', 'كاسيتات وشاشات أندرويد وسماعات وأنظمة صوت للسيارات', 'Disc3', 2, true),
  ('إكسسوارات', 'accessories', 'سماعات وشواحن وجرابات وكماليات أصلية لجميع الأجهزة', 'Headphones', 3, true)
on conflict (slug) do nothing;

-- Subcategories
insert into public.categories (parent_id, name, slug, icon_name, sort_order, is_active)
select id, sub.name, sub.slug, sub.icon_name, sub.sort_order, true
from public.categories
join (values
  ('mobiles', 'آيفون', 'iphones', 'Smartphone', 1),
  ('mobiles', 'سامسونج', 'samsung', 'Smartphone', 2),
  ('mobiles', 'شاومي وريدمي', 'xiaomi', 'Smartphone', 3),
  ('car-audio', 'شاشات أندرويد', 'android-screens', 'Monitor', 1),
  ('car-audio', 'كاسيتات سيارات', 'car-stereos', 'Radio', 2),
  ('car-audio', 'سماعات وصب ووفر', 'car-speakers', 'Speaker', 3),
  ('accessories', 'سماعات وهيدسيت', 'headphones', 'Headphones', 1),
  ('accessories', 'شواحن وكابلات', 'chargers-cables', 'Zap', 2),
  ('accessories', 'جرابات وحماية', 'cases-protection', 'ShieldCheck', 3)
) as sub(parent_slug, name, slug, icon_name, sort_order)
  on categories.slug = sub.parent_slug
on conflict (slug) do nothing;
