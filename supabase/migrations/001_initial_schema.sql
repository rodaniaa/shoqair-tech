-- Shoqair Tech Initial Schema (PostgreSQL / Supabase)
create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type product_condition as enum ('new', 'used', 'refurbished');
exception when duplicate_object then null; end $$;

do $$ begin
  create type stock_status as enum ('in_stock', 'out_of_stock', 'hidden');
exception when duplicate_object then null; end $$;

-- Single-admin email config (update row with your real admin email)
create table if not exists public.admin_config (
  id int primary key default 1 check (id = 1),
  admin_email text not null
);

alter table public.admin_config enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_config
    where lower(admin_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Categories (hierarchical: main + subcategories)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete restrict,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique,
  description text,
  image_url text,
  icon_name text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_parent on public.categories(parent_id);
create index if not exists idx_categories_sort on public.categories(sort_order);

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

-- Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  subcategory_id uuid references public.categories(id) on delete set null,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique,
  brand text,
  description text,
  condition product_condition not null default 'new',
  price numeric(10, 2) not null check (price > 0),
  has_offer boolean not null default false,
  price_before numeric(10, 2),
  price_after numeric(10, 2),
  stock_status stock_status not null default 'in_stock',
  tags text[] not null default '{}',
  specs jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_offer_prices check (
    (has_offer = false and price_before is null and price_after is null)
    or
    (
      has_offer = true
      and price_before is not null
      and price_after is not null
      and price_before > 0
      and price_after > 0
      and price_after < price_before
    )
  )
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_subcategory on public.products(subcategory_id);
create index if not exists idx_products_offers on public.products(has_offer) where has_offer = true;
create index if not exists idx_products_status on public.products(stock_status);
create index if not exists idx_products_price on public.products(price);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  image_url text not null,
  storage_path text not null default '',
  is_primary boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_product_images_product on public.product_images(product_id);

-- Banners
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_url text not null,
  cta_label text,
  cta_href text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Store Settings (single row)
create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'شقوير تيك',
  tagline text not null default 'كل جديد في عالم التكنولوجيا',
  whatsapp_number text not null default '201000000000',
  phone_number text,
  address text,
  working_hours text,
  facebook_url text,
  instagram_url text,
  tiktok_url text,
  map_url text
);

-- Enable Row Level Security
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.banners enable row level security;
alter table public.store_settings enable row level security;

-- Public read policies
create policy "Public read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Public read visible products"
  on public.products for select
  using (stock_status <> 'hidden' or public.is_admin());

create policy "Public read product images"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_images.product_id
        and (p.stock_status <> 'hidden' or public.is_admin())
    )
  );

create policy "Public read active banners"
  on public.banners for select
  using (is_active = true or public.is_admin());

create policy "Public read store settings"
  on public.store_settings for select
  using (true);

-- Admin write policies
create policy "Admin manage categories"
  on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage products"
  on public.products for all
  using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage product images"
  on public.product_images for all
  using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage banners"
  on public.banners for all
  using (public.is_admin()) with check (public.is_admin());

create policy "Admin manage store settings"
  on public.store_settings for all
  using (public.is_admin()) with check (public.is_admin());

-- Storage Bucket for product & banner images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog', 'catalog', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "Public read catalog images"
  on storage.objects for select
  using (bucket_id = 'catalog');

create policy "Admin upload catalog images"
  on storage.objects for insert
  with check (bucket_id = 'catalog' and public.is_admin());

create policy "Admin update catalog images"
  on storage.objects for update
  using (bucket_id = 'catalog' and public.is_admin());

create policy "Admin delete catalog images"
  on storage.objects for delete
  using (bucket_id = 'catalog' and public.is_admin());
