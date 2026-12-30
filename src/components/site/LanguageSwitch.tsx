import { useI18n } from "@/lib/i18n/LocaleProvider";
import { locales, type Locale } from "@/lib/i18n/messages";

export function LanguageSwitch() {
  const { locale, setLocale, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t("lang.switch")}
      className="flex shrink-0 items-center rounded-lg border border-border p-0.5"
    >
      {locales.map((item: Locale) => (
        <button
          key={item}
          type="button"
          aria-pressed={locale === item}
          onClick={() => setLocale(item)}
          className={`min-h-9 rounded-md px-1.5 text-[11px] font-bold sm:px-2.5 sm:text-sm ${locale === item ? "bg-gold-gradient text-primary-foreground" : "text-muted-foreground hover:text-primary"}`}
        >
          {t(`lang.${item}`)}
        </button>
      ))}
    </div>
  );
}
