insert into public.categories (id, slug, amazon_category_hint, sort_order)
values
  ('10000000-0000-0000-0000-000000000001', 'vitamins', 'Health & Personal Care > Vitamins', 10),
  ('10000000-0000-0000-0000-000000000002', 'minerals', 'Health & Personal Care > Minerals', 20),
  ('10000000-0000-0000-0000-000000000003', 'bundles', 'Health & Personal Care > Supplements', 30)
on conflict (slug) do update set amazon_category_hint = excluded.amazon_category_hint;

insert into public.category_translations (category_id, locale, name, description, meta_title, meta_description)
values
  ('10000000-0000-0000-0000-000000000001', 'en', 'Vitamins', 'Daily vitamin support.', 'Vitamins', 'MEDIKOFARM-K vitamin supplements.'),
  ('10000000-0000-0000-0000-000000000001', 'bg', 'Витамини', 'Ежедневна витаминна подкрепа.', 'Витамини', 'Витаминни добавки MEDIKOFARM-K.'),
  ('10000000-0000-0000-0000-000000000002', 'en', 'Minerals', 'Essential mineral formulas.', 'Minerals', 'MEDIKOFARM-K mineral supplements.'),
  ('10000000-0000-0000-0000-000000000002', 'bg', 'Минерали', 'Основни минерални формули.', 'Минерали', 'Минерални добавки MEDIKOFARM-K.'),
  ('10000000-0000-0000-0000-000000000003', 'en', 'Bundles', 'Curated supplement bundles.', 'Bundles', 'MEDIKOFARM-K supplement bundles.'),
  ('10000000-0000-0000-0000-000000000003', 'bg', 'Комплекти', 'Подбрани комплекти добавки.', 'Комплекти', 'Комплекти добавки MEDIKOFARM-K.')
on conflict (category_id, locale) do update set
  name = excluded.name,
  description = excluded.description,
  meta_title = excluded.meta_title,
  meta_description = excluded.meta_description;

-- Production products must be imported from supabase/product-import-template.csv
-- with official MEDIKOFARM-K names, prices, dosages, ingredients, images, SKUs,
-- barcodes, and bilingual SEO fields. No product rows are seeded by default.
