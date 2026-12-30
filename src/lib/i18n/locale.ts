import { defaultLocale, isLocale, localeDir, type Locale } from "./messages";

export const LOCALE_STORAGE_KEY = "khatirtrader.locale";
export const LOCALE_COOKIE = "khatirtrader.locale";

const listeners = new Set<() => void>();
let cachedLocale: Locale | null = null;

function emit() {
  listeners.forEach((listener) => listener());
}

export function parseLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : defaultLocale;
}

export function readStoredLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale;
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* ignore quota / private mode */
  }
  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LOCALE_COOKIE}=`));
  return parseLocale(cookie?.slice(LOCALE_COOKIE.length + 1));
}

export function getLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale;
  if (cachedLocale) return cachedLocale;
  cachedLocale = readStoredLocale();
  return cachedLocale;
}

export function applyLocale(locale: Locale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  document.documentElement.dir = localeDir(locale);
  document.documentElement.dataset["locale"] = locale;
}

export function setLocale(locale: Locale) {
  cachedLocale = locale;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* ignore quota / private mode */
  }
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  applyLocale(locale);
  emit();
}

export function subscribeLocale(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const localeBootScript = `(function(){try{var k=${JSON.stringify(LOCALE_STORAGE_KEY)};var l=localStorage.getItem(k);if(l!=="fa"&&l!=="de"&&l!=="en"){var m=document.cookie.match(/(?:^|; )${LOCALE_COOKIE}=([^;]*)/);l=m?decodeURIComponent(m[1]):"fa";}if(l==="de"||l==="en"){document.documentElement.lang=l;document.documentElement.dir="ltr";document.documentElement.dataset.locale=l;}}catch(e){}})();`;
