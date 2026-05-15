import { defaultLocale, locales, type Locale } from "@/lib/constants";

const dictionaries = {
  en: {
    nav: {
      shop: "Shop",
      wholesale: "Wholesale",
      articles: "Articles",
      admin: "Admin",
      account: "Account",
    },
    home: {
      eyebrow: "MEDIKOFARM-K ecommerce platform",
      title: "Clean supplement commerce for retail customers and pharmacies.",
      description:
        "A scalable storefront foundation with multilingual catalog data, wholesale approval, VAT-ready checkout, loyalty, SEO content, and Amazon-ready product records.",
      primaryCta: "Explore foundation",
      secondaryCta: "Review architecture",
      b2c: "B2C storefront",
      b2b: "B2B pharmacy flow",
      admin: "Admin operations",
      amazon: "Amazon-ready catalog",
    },
    auth: {
      title: "Secure customer access",
      body: "Supabase Auth is the source of truth for email/password and OAuth sessions. Profiles, roles, and wholesale approvals live in Postgres behind RLS.",
    },
  },
  bg: {
    nav: {
      shop: "Магазин",
      wholesale: "На едро",
      articles: "Статии",
      admin: "Админ",
      account: "Профил",
    },
    home: {
      eyebrow: "MEDIKOFARM-K ecommerce платформа",
      title: "Изчистена търговия с добавки за клиенти и аптеки.",
      description:
        "Мащабируема основа за магазин с многоезичен каталог, одобрение за търговия на едро, VAT checkout, лоялност, SEO съдържание и Amazon-ready продуктови данни.",
      primaryCta: "Виж основата",
      secondaryCta: "Архитектура",
      b2c: "B2C магазин",
      b2b: "B2B аптеки",
      admin: "Админ операции",
      amazon: "Amazon каталог",
    },
    auth: {
      title: "Сигурен достъп",
      body: "Supabase Auth управлява email/password и OAuth сесиите. Профили, роли и одобрения за търговия на едро се пазят в Postgres с RLS.",
    },
  },
} satisfies Record<Locale, Record<string, unknown>>;

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function getDictionary(locale: string) {
  return dictionaries[isLocale(locale) ? locale : defaultLocale];
}
