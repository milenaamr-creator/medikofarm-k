import Link from "next/link";
import { Globe2 } from "lucide-react";
import { locales, type Locale } from "@/lib/constants";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  activeLocale: Locale;
};

export function LanguageSwitcher({ activeLocale }: LanguageSwitcherProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white p-1">
      <Globe2 className="ml-2 h-4 w-4 text-stone-500" aria-hidden />
      {locales.map((locale) => (
        <Link
          key={locale}
          href={`/${locale}`}
          className={cn(
            "rounded px-2 py-1 text-xs font-semibold uppercase text-stone-600",
            locale === activeLocale && "bg-stone-950 text-white",
          )}
        >
          {locale}
        </Link>
      ))}
    </div>
  );
}
