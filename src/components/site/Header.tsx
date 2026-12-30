import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { LanguageSwitch } from "./LanguageSwitch";
import { navGroups, sections } from "@/lib/site";
import { useSession } from "@/lib/account";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { Button } from "@/components/ui/button";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const session = useSession();
  const { t } = useI18n();
  const menuButton = useRef<HTMLButtonElement>(null);
  const accountLabel = session ? session.name : t("nav.login");
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 1536px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [open]);
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex min-h-14 w-full max-w-[90rem] items-center justify-between gap-2 px-3 py-1 sm:min-h-16 sm:gap-3 sm:px-4 2xl:min-h-18">
        <Link to="/" className="flex shrink-0 items-center" aria-label={t("brand.home")}>
          <Logo className="block h-12 w-auto max-w-none object-contain sm:h-14 2xl:h-18" />
        </Link>
        <nav
          aria-label={t("nav.main")}
          className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 2xl:flex"
        >
          <NavLink to="/">{t("nav.home")}</NavLink>
          {navGroups.map((g) => (
            <div key={g.labelKey} className="group relative">
              <Button
                variant="ghost"
                className="flex h-auto items-center gap-1 whitespace-nowrap rounded-md px-2 py-2 text-base font-normal text-muted-foreground transition-colors hover:text-primary xl:px-3 xl:text-lg"
              >
                {t(g.labelKey)} <ChevronDown className="h-4 w-4" />
              </Button>
              <div className="invisible absolute end-0 top-full w-64 pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="rounded-xl border border-border bg-popover p-2 shadow-gold">
                  {g.items.map((i) => (
                    <Link
                      key={i.to}
                      to={i.to}
                      className="flex items-start gap-3 rounded-lg p-2 hover:bg-accent"
                    >
                      <i.icon className="mt-1 h-4 w-4 text-primary" />
                      <span>
                        <span className="block text-sm">{t(i.titleKey)}</span>
                        <span className="block text-xs text-muted-foreground">{t(i.descKey)}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
          <NavLink to="/shop">{t("nav.shop")}</NavLink>
          <NavLink to="/about">{t("nav.about")}</NavLink>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitch />
          <Button
            asChild
            className="hidden h-auto max-w-44 rounded-lg bg-gold-gradient px-4 py-2 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5 sm:inline-flex 2xl:px-5"
          >
            <Link to="/auth" className="truncate">
              {accountLabel}
            </Link>
          </Button>
          <Button
            ref={menuButton}
            variant="ghost"
            size="icon"
            aria-label={open ? t("nav.closeMenu") : t("nav.menu")}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="h-11 w-11 shrink-0 rounded-md 2xl:hidden"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label={t("nav.mobile")}
          className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-border bg-surface px-4 py-4 sm:max-h-[calc(100dvh-4rem)] 2xl:hidden"
        >
          <div className="grid gap-1">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-md p-2 hover:bg-accent"
            >
              {t("nav.home")}
            </Link>
            {sections.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-md p-2 hover:bg-accent"
              >
                <s.icon className="h-4 w-4 shrink-0 text-primary" /> {t(s.titleKey)}
              </Link>
            ))}
            <Link
              to="/about"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-md p-2 hover:bg-accent"
            >
              {t("nav.about")}
            </Link>
            <Button
              asChild
              className="mt-2 h-auto min-h-11 rounded-lg bg-gold-gradient p-2 text-center font-bold text-primary-foreground"
            >
              <Link to="/auth" onClick={() => setOpen(false)}>
                {accountLabel}
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}

function NavLink({ to, children }: { to: "/" | "/about" | "/shop"; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      activeOptions={{ exact: true }}
      className="whitespace-nowrap rounded-md px-2 py-2 text-base text-muted-foreground transition-colors hover:text-primary data-[status=active]:text-primary xl:px-3 xl:text-lg"
    >
      {children}
    </Link>
  );
}
