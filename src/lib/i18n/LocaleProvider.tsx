import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { applyLocale, getLocale, setLocale, subscribeLocale } from "./locale";
import { defaultLocale, localeDir, translate, type Locale, type MessageKey } from "./messages";

type LocaleContextValue = {
  locale: Locale;
  dir: "rtl" | "ltr";
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  n: (value: number) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

const faDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

function formatNumber(locale: Locale, value: number) {
  const raw = String(value);
  return locale === "fa" ? raw.replace(/\d/g, (digit) => faDigits[Number(digit)] ?? digit) : raw;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, getLocale, () => defaultLocale);

  useEffect(() => {
    applyLocale(locale);
  }, [locale]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: localeDir(locale),
      setLocale,
      t: (key, vars) => translate(locale, key, vars),
      n: (number) => formatNumber(locale, number),
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("useI18n must be used within LocaleProvider");
  return value;
}
