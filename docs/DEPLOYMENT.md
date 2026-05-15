# MEDIKOFARM-K Production Deployment Checklist

## Environments

- Development: local `.env.local`, Supabase development project, Stripe test keys.
- Staging: Vercel preview branch, Supabase staging project, Stripe test keys, email sandbox.
- Production: Vercel production, Supabase production project, Stripe live keys, verified email domain.

## Required Environment Variables

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `EMAIL_FROM`
- `RESEND_API_KEY` or `SENDGRID_API_KEY`
- `ADMIN_NOTIFICATION_EMAIL`
- Optional: `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`
- Optional: `ACS_API_KEY`, `BOX_NOW_API_KEY`

## Stripe Live Validation

- Production must use `sk_live_` keys only. The app blocks `sk_test_` keys when `NODE_ENV=production`.
- Configure webhook endpoint: `/api/webhooks/stripe`.
- Enable `checkout.session.completed`.
- Confirm paid Stripe orders are created only from the webhook.

## Supabase

- Apply `supabase/migrations/0001_initial_schema.sql`.
- Apply real product seed data in `supabase/seed.sql`.
- Verify RLS is enabled on every business table.
- Create the private `invoices` storage bucket if migration was not run end-to-end.

## Real Product Data

- Replace seed rows with official MEDIKOFARM-K names, dosages, ingredients, prices, barcodes, and image paths.
- Use SKU format: `MK-{CATEGORY}-{PRODUCT}-{SIZE}-EU`.
- Use EAN/UPC-ready numeric barcodes, 8 to 14 digits.
- Add EN and BG translations for every active product.
- Use `supabase/product-import-template.csv` for bulk preparation. Do not promote demo seed rows into production.

## Go-Live Test

- Create product in `/en/admin/products`.
- Verify it appears in `/en/products`.
- Place COD or bank-transfer order.
- Verify order history and invoice download.
- Update order status/tracking in `/en/admin/orders`.
- Export products and inventory CSVs.
- Complete a live Stripe payment with a low-value real product.
