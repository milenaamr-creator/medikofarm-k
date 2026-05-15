# MEDIKOFARM-K Security Final Pass

## Frontend Secrets

- Only `NEXT_PUBLIC_*` values are available in the browser.
- Stripe secret, webhook secret, Supabase service role, email provider keys, PayPal secrets, ACS, and Box Now keys must remain server-only.

## Route Protection

- `/account`, `/wholesale`, and `/admin` routes are protected by middleware and server-side profile checks.
- Admin APIs call `requireAdmin()` before mutating or exporting data.
- Product reviews require an authenticated verified purchase.

## RLS Expectations

- Customers can read their own profile, orders, order items, payments, shipping, invoices, wishlist, and loyalty data.
- Admin can manage operational data.
- Wholesale prices are isolated in `product_wholesale_prices` and are not exposed through public product catalog queries.
- Reviews are public only after approval.

## Launch Review

- Run `/en/admin/launch-check`.
- Run `npm run lint` and `npm run build`.
- Verify Supabase RLS is enabled in the dashboard for every business table.
- Test with a customer user and an admin user before production traffic.
