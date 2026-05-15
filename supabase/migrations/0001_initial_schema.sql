create extension if not exists pgcrypto;

create type public.app_role as enum ('customer', 'wholesale_pending', 'wholesale_approved', 'admin');
create type public.wholesale_status as enum ('pending', 'approved', 'rejected');
create type public.product_type as enum ('liquid', 'powder', 'capsule', 'bundle');
create type public.order_status as enum ('draft', 'pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
create type public.payment_provider as enum ('stripe', 'paypal', 'cash_on_delivery', 'bank_transfer');
create type public.payment_status as enum ('pending', 'authorized', 'paid', 'failed', 'refunded', 'manual_review');
create type public.shipping_provider as enum ('acs', 'box_now', 'manual');
create type public.inventory_reason as enum ('purchase', 'refund', 'manual_adjustment', 'expiry', 'restock');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role public.app_role not null default 'customer',
  wholesale_status public.wholesale_status not null default 'pending',
  loyalty_points integer not null default 0 check (loyalty_points >= 0),
  gdpr_deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Default',
  recipient_name text not null,
  phone text,
  line1 text not null,
  line2 text,
  city text not null,
  region text,
  postal_code text not null,
  country_code char(2) not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete set null,
  slug text not null unique,
  amazon_category_hint text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.category_translations (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  locale text not null check (locale in ('en', 'bg')),
  name text not null,
  description text,
  meta_title text,
  meta_description text,
  unique (category_id, locale)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  type public.product_type not null,
  sku text not null unique,
  barcode text not null,
  retail_price_cents integer not null check (retail_price_cents >= 0),
  vat_rate numeric(5, 2) not null default 20.00,
  dosage_info text,
  usage_info text,
  ingredients text,
  key_benefits text[] not null default array[]::text[],
  expiration_date date,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  weight_grams integer check (weight_grams is null or weight_grams > 0),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_wholesale_prices (
  product_id uuid primary key references public.products(id) on delete cascade,
  price_cents integer not null check (price_cents >= 0),
  minimum_quantity integer not null default 1 check (minimum_quantity > 0),
  updated_at timestamptz not null default now()
);

create table public.product_translations (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  locale text not null check (locale in ('en', 'bg')),
  name text not null,
  slug text not null,
  short_description text,
  description text,
  meta_title text,
  meta_description text,
  unique (locale, slug),
  unique (product_id, locale)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  order_number text not null unique,
  status public.order_status not null default 'draft',
  currency char(3) not null default 'EUR' check (currency = 'EUR'),
  subtotal_cents integer not null default 0,
  vat_cents integer not null default 0,
  shipping_cents integer not null default 0,
  discount_cents integer not null default 0,
  loyalty_points_used integer not null default 0,
  total_cents integer not null default 0,
  tracking_number text,
  tracking_url text,
  customer_email text not null,
  shipping_address jsonb not null,
  billing_address jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  sku text not null,
  name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  vat_rate numeric(5, 2) not null,
  total_cents integer not null check (total_cents >= 0)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider public.payment_provider not null,
  status public.payment_status not null default 'pending',
  amount_cents integer not null check (amount_cents >= 0),
  provider_reference text,
  manual_instructions text,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.checkout_intents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  provider public.payment_provider not null,
  provider_reference text,
  status public.payment_status not null default 'pending',
  payload jsonb not null,
  order_id uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.shipping (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider public.shipping_provider not null,
  country_code char(2) not null,
  cost_cents integer not null default 0 check (cost_cents >= 0),
  tracking_number text,
  tracking_url text,
  locker_id text,
  provider_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  title text,
  body text,
  is_approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.wishlist (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, product_id)
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  invoice_number text not null unique,
  pdf_storage_path text,
  company_details jsonb not null,
  vat_breakdown jsonb not null,
  issued_at timestamptz not null default now()
);

create table public.wholesale_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  vat_number text,
  pharmacy_license_number text,
  document_storage_path text,
  status public.wholesale_status not null default 'pending',
  admin_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  category_slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.blog_post_translations (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  locale text not null check (locale in ('en', 'bg')),
  title text not null,
  slug text not null,
  excerpt text,
  body text,
  meta_title text,
  meta_description text,
  unique (locale, slug),
  unique (post_id, locale)
);

create table public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  reason public.inventory_reason not null,
  quantity_delta integer not null,
  quantity_after integer not null check (quantity_after >= 0),
  note text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  points_delta integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit integer,
  is_first_purchase_only boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  order_id uuid not null references public.orders(id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  unique (coupon_id, order_id)
);

create table public.amazon_category_mappings (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  amazon_browse_node_id text,
  amazon_product_type text,
  export_template jsonb not null default '{}'::jsonb,
  unique (category_id)
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_products_category on public.products(category_id);
create index idx_products_sku on public.products(sku);
create index idx_product_translations_locale_slug on public.product_translations(locale, slug);
create index idx_orders_profile on public.orders(profile_id);
create index idx_orders_status on public.orders(status);
create index idx_blog_translations_locale_slug on public.blog_post_translations(locale, slug);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();

create trigger products_touch_updated_at before update on public.products
for each row execute function public.touch_updated_at();

create trigger product_wholesale_prices_touch_updated_at before update on public.product_wholesale_prices
for each row execute function public.touch_updated_at();

create trigger orders_touch_updated_at before update on public.orders
for each row execute function public.touch_updated_at();

create trigger checkout_intents_touch_updated_at before update on public.checkout_intents
for each row execute function public.touch_updated_at();

create trigger blog_posts_touch_updated_at before update on public.blog_posts
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role = 'admin'
    and gdpr_deleted_at is null
  );
$$;

create or replace function public.current_user_role()
returns public.app_role
language sql
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_wholesale_status()
returns public.wholesale_status
language sql
security definer
set search_path = public
as $$
  select wholesale_status from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_loyalty_points()
returns integer
language sql
security definer
set search_path = public
as $$
  select loyalty_points from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff_or_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role = 'admin'
    and gdpr_deleted_at is null
  );
$$;

create or replace function public.has_wholesale_access()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role in ('wholesale_approved', 'admin')
    and gdpr_deleted_at is null
  );
$$;

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.category_translations enable row level security;
alter table public.products enable row level security;
alter table public.product_wholesale_prices enable row level security;
alter table public.product_translations enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.checkout_intents enable row level security;
alter table public.shipping enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlist enable row level security;
alter table public.invoices enable row level security;
alter table public.wholesale_requests enable row level security;
alter table public.blog_posts enable row level security;
alter table public.blog_post_translations enable row level security;
alter table public.inventory_logs enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;
alter table public.amazon_category_mappings enable row level security;
alter table public.admin_audit_logs enable row level security;

create policy "profiles_select_own_or_staff" on public.profiles
for select using (id = auth.uid() or public.is_staff_or_admin());

create policy "profiles_update_own_basic" on public.profiles
for update using (id = auth.uid()) with check (
  id = auth.uid()
  and role = public.current_user_role()
  and wholesale_status = public.current_user_wholesale_status()
  and loyalty_points = public.current_user_loyalty_points()
);

create policy "profiles_admin_manage" on public.profiles
for all using (public.is_admin()) with check (public.is_admin());

create policy "addresses_owner_manage" on public.addresses
for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "addresses_staff_read" on public.addresses
for select using (public.is_staff_or_admin());

create policy "catalog_public_read_categories" on public.categories
for select using (is_active or public.is_staff_or_admin());

create policy "catalog_staff_manage_categories" on public.categories
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "catalog_public_read_category_translations" on public.category_translations
for select using (true);

create policy "catalog_staff_manage_category_translations" on public.category_translations
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "catalog_public_read_products" on public.products
for select using (is_active or public.is_staff_or_admin());

create policy "catalog_staff_manage_products" on public.products
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "wholesale_prices_approved_read" on public.product_wholesale_prices
for select using (public.has_wholesale_access());

create policy "wholesale_prices_admin_manage" on public.product_wholesale_prices
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "catalog_public_read_product_translations" on public.product_translations
for select using (true);

create policy "catalog_staff_manage_product_translations" on public.product_translations
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "catalog_public_read_product_images" on public.product_images
for select using (true);

create policy "catalog_staff_manage_product_images" on public.product_images
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "orders_owner_or_staff_read" on public.orders
for select using (profile_id = auth.uid() or public.is_staff_or_admin());

create policy "orders_owner_insert" on public.orders
for insert with check (profile_id = auth.uid() or profile_id is null);

create policy "orders_staff_manage" on public.orders
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "order_items_owner_or_staff_read" on public.order_items
for select using (
  public.is_staff_or_admin()
  or exists (select 1 from public.orders where orders.id = order_items.order_id and orders.profile_id = auth.uid())
);

create policy "order_items_owner_insert" on public.order_items
for insert with check (
  exists (select 1 from public.orders where orders.id = order_items.order_id and orders.profile_id = auth.uid())
);

create policy "order_items_staff_manage" on public.order_items
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "payments_owner_or_staff_read" on public.payments
for select using (
  public.is_staff_or_admin()
  or exists (select 1 from public.orders where orders.id = payments.order_id and orders.profile_id = auth.uid())
);

create policy "payments_owner_insert" on public.payments
for insert with check (
  exists (select 1 from public.orders where orders.id = payments.order_id and orders.profile_id = auth.uid())
);

create policy "payments_staff_manage" on public.payments
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "checkout_intents_owner_read" on public.checkout_intents
for select using (profile_id = auth.uid() or public.is_staff_or_admin());

create policy "checkout_intents_owner_insert" on public.checkout_intents
for insert with check (profile_id = auth.uid());

create policy "checkout_intents_admin_manage" on public.checkout_intents
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "shipping_owner_or_staff_read" on public.shipping
for select using (
  public.is_staff_or_admin()
  or exists (select 1 from public.orders where orders.id = shipping.order_id and orders.profile_id = auth.uid())
);

create policy "shipping_owner_insert" on public.shipping
for insert with check (
  exists (select 1 from public.orders where orders.id = shipping.order_id and orders.profile_id = auth.uid())
);

create policy "shipping_staff_manage" on public.shipping
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "reviews_public_approved_read" on public.reviews
for select using (is_approved or profile_id = auth.uid() or public.is_staff_or_admin());

create policy "reviews_owner_insert" on public.reviews
for insert with check (
  profile_id = auth.uid()
  and exists (
    select 1
    from public.orders
    join public.order_items on order_items.order_id = orders.id
    where orders.profile_id = auth.uid()
    and orders.status in ('paid', 'processing', 'shipped', 'delivered')
    and order_items.product_id = reviews.product_id
  )
);

create policy "reviews_staff_manage" on public.reviews
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "wishlist_owner_manage" on public.wishlist
for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy "invoices_owner_or_staff_read" on public.invoices
for select using (
  public.is_staff_or_admin()
  or exists (select 1 from public.orders where orders.id = invoices.order_id and orders.profile_id = auth.uid())
);

create policy "invoices_owner_insert" on public.invoices
for insert with check (
  exists (select 1 from public.orders where orders.id = invoices.order_id and orders.profile_id = auth.uid())
);

create policy "invoices_staff_manage" on public.invoices
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

insert into storage.buckets (id, name, public)
values ('invoices', 'invoices', false)
on conflict (id) do nothing;

create policy "invoice_files_owner_insert" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'invoices'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "invoice_files_owner_read" on storage.objects
for select to authenticated
using (
  bucket_id = 'invoices'
  and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff_or_admin())
);

create policy "wholesale_owner_or_staff_read" on public.wholesale_requests
for select using (profile_id = auth.uid() or public.is_staff_or_admin());

create policy "wholesale_owner_insert" on public.wholesale_requests
for insert with check (profile_id = auth.uid());

create policy "wholesale_staff_manage" on public.wholesale_requests
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "blog_public_published_read" on public.blog_posts
for select using (status = 'published' or public.is_staff_or_admin());

create policy "blog_staff_manage" on public.blog_posts
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "blog_translations_public_read" on public.blog_post_translations
for select using (
  exists (select 1 from public.blog_posts where blog_posts.id = blog_post_translations.post_id and blog_posts.status = 'published')
  or public.is_staff_or_admin()
);

create policy "blog_translations_staff_manage" on public.blog_post_translations
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "inventory_staff_read" on public.inventory_logs
for select using (public.is_staff_or_admin());

create policy "inventory_staff_manage" on public.inventory_logs
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "loyalty_owner_or_staff_read" on public.loyalty_transactions
for select using (profile_id = auth.uid() or public.is_staff_or_admin());

create policy "loyalty_staff_manage" on public.loyalty_transactions
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "coupons_public_active_read" on public.coupons
for select using (is_active or public.is_staff_or_admin());

create policy "coupons_staff_manage" on public.coupons
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "coupon_redemptions_owner_or_staff_read" on public.coupon_redemptions
for select using (profile_id = auth.uid() or public.is_staff_or_admin());

create policy "coupon_redemptions_staff_manage" on public.coupon_redemptions
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "amazon_mapping_staff_read" on public.amazon_category_mappings
for select using (public.is_staff_or_admin());

create policy "amazon_mapping_staff_manage" on public.amazon_category_mappings
for all using (public.is_staff_or_admin()) with check (public.is_staff_or_admin());

create policy "admin_audit_logs_admin_read" on public.admin_audit_logs
for select using (public.is_staff_or_admin());

create policy "admin_audit_logs_admin_insert" on public.admin_audit_logs
for insert with check (public.is_staff_or_admin());
