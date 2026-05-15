# MEDIKOFARM-K Commerce

This is the phased ecommerce platform foundation for MEDIKOFARM-K.

## Current Phase

Phase 1 is implemented:

- Next.js App Router, TypeScript, TailwindCSS, ShadCN-style UI primitives
- English and Bulgarian locale routes
- Supabase browser/server clients
- Production-shaped PostgreSQL schema with RLS policies
- B2C, wholesale, admin, checkout, account, article, and architecture route shells
- Amazon-ready product data model with SKU, barcode, inventory, and category mapping support

## Getting Started

Create `.env.local` from `.env.example`, then run:

```bash
npm run dev
```

Open [http://localhost:3000/en](http://localhost:3000/en) to see the storefront foundation.

## Database

Apply `supabase/migrations/0001_initial_schema.sql` to a Supabase project. Enable email/password and Google OAuth in Supabase Auth before connecting production traffic.

Seed base categories with:

```bash
supabase db reset
```

or apply `supabase/seed.sql` manually in the Supabase SQL editor after the migration. Real product rows should be imported from `supabase/product-import-template.csv`.

## Transaction Flow

- `/en/cart` stores cart lines in localStorage.
- `/en/checkout` requires login and creates Supabase orders, order items, payments, shipping rows, and invoice records.
- `/en/account/orders` lists the signed-in customer's orders through RLS.
- `/en/admin/orders` lets admins update status and tracking numbers.

## Verification

```bash
npm run lint
npm run build
```

## Next Build Phase

The next milestone should connect Supabase Auth UI, product reads from Postgres, and protected admin/wholesale guards before adding cart and checkout writes.
