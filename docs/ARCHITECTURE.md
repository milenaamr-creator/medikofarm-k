# MEDIKOFARM-K Platform Architecture

## Phase Plan

1. Database and authentication
   - Supabase Auth for email/password and Google OAuth.
   - Postgres schema, RLS, profile roles, wholesale approval records.
   - Locale-aware Next.js app shell.

2. Core ecommerce
   - Catalog, product pages, filters, cart, checkout order creation, account area.
   - Retail and wholesale price visibility based on profile approval.

3. Admin dashboard
   - Product CRUD, image uploads, inventory, customers, order statuses, invoices, CSV exports.

4. Payments and shipping
   - Stripe cards, PayPal, cash on delivery, bank transfer approval.
   - ACS and Box Now provider adapters with country-based shipping and free shipping over EUR 35.

5. SEO content and multilingual growth
   - Blog/article workflow, localized metadata, clean URLs, sitemap generation.

6. AI workflows
   - Admin-only product description drafts, blog drafts, and support chatbot.

## Current File Structure

- `src/app/[locale]` - English/Bulgarian routed app surfaces.
- `src/components/layout` - shared header and language controls.
- `src/components/ui` - small ShadCN-style primitives.
- `src/lib/supabase` - server and browser Supabase clients.
- `src/lib/catalog.ts` - initial catalog model and money formatting.
- `supabase/migrations` - production-shaped schema and RLS policies.

## Architecture Notes

- Prices are stored in cents and rendered as EUR.
- Product and article translations are normalized into translation tables for SEO-friendly slugs and expandable languages.
- Admin/staff authorization is database-backed through `profiles.role` and enforced by RLS helpers.
- Amazon readiness is handled through required SKU/barcode fields, inventory logs, and category mapping records.
- Manual payment methods create pending payments and require admin approval before fulfillment.
