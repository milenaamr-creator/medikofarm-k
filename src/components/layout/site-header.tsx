import Link from "next/link";
import { ShoppingBag, ShieldCheck } from "lucide-react";
import { getDictionary, isLocale } from "@/lib/i18n";
import { type Locale } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

type SiteHeaderProps = {
  locale: string;
};

export function SiteHeader({ locale }: SiteHeaderProps) {
  const activeLocale: Locale = isLocale(locale) ? locale : "en";
  const dictionary = getDictionary(activeLocale);
  const nav = dictionary.nav as Record<string, string>;

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-4 sm:px-6 lg:px-8">
        <Link href={`/${activeLocale}`} className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-emerald-950 text-white">
            <ShieldCheck className="h-5 w-5" aria-hidden />
          </span>
          <span>
            <span className="block text-sm font-black tracking-[0.18em] text-stone-950">
              MEDIKOFARM-K
            </span>
            <span className="block text-xs text-stone-500">EU supplements commerce</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-stone-700 md:flex">
          <Link href={`/${activeLocale}/products`}>{nav.shop}</Link>
          <Link href={`/${activeLocale}/wholesale`}>{nav.wholesale}</Link>
          <Link href={`/${activeLocale}/articles`}>{nav.articles}</Link>
          <Link href={`/${activeLocale}/admin`}>{nav.admin}</Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher activeLocale={activeLocale} />
          <Link
            href={`/${activeLocale}/account`}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            {nav.account}
          </Link>
          <Link
            href={`/${activeLocale}/cart`}
            className={buttonVariants({ size: "icon" })}
            aria-label="Cart"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
}
