import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import { pageHead } from "@/lib/site";
import {
  AccountError,
  loginAccount,
  logoutAccount,
  registerAccount,
  useSession,
  type AccountErrorCode,
} from "@/lib/account";
import { btnGold } from "@/components/site/Page";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { useLocalizedHead } from "@/lib/i18n/useLocalizedHead";
import type { MessageKey } from "@/lib/i18n/messages";

const errorKey: Record<AccountErrorCode, MessageKey> = {
  name: "auth.nameError",
  email: "auth.emailError",
  password: "auth.passwordError",
  exists: "auth.existsError",
  credentials: "auth.credentialsError",
};

export const Route = createFileRoute("/auth")({
  head: () => pageHead("ورود / ثبت‌نام", "ورود یا ساخت حساب کاربری در آکادمی KHATIRTRADER."),
  component: Auth,
});

function Auth() {
  const session = useSession();
  const { t } = useI18n();
  useLocalizedHead(t("auth.title"), t("auth.description"));
  const [mode, setMode] = useState<"in" | "up">("up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      if (mode === "up") await registerAccount({ name, email, password });
      else await loginAccount({ email, password });
      setPassword("");
    } catch (caught) {
      setError(caught instanceof AccountError ? t(errorKey[caught.code]) : t("auth.generic"));
    } finally {
      setPending(false);
    }
  }

  if (session) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10 sm:py-16">
        <div className="card-lux flex flex-col items-center border-primary/50 px-6 py-12 text-center shadow-[0_0_48px_color-mix(in_oklab,var(--primary)_22%,transparent)] sm:px-10 sm:py-16">
          <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-primary/80 bg-accent shadow-[0_0_32px_color-mix(in_oklab,var(--primary)_60%,transparent)]">
            <BadgeCheck className="h-10 w-10 text-primary" strokeWidth={1.5} />
          </span>
          <h1 className="text-2xl font-extrabold text-primary sm:text-3xl">{t("auth.done")}</h1>
          <div className="mt-5 flex w-full max-w-xs items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-primary" />
            <span className="h-2.5 w-2.5 rotate-45 bg-primary" />
            <span className="h-px flex-1 bg-primary" />
          </div>
          <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            {t("auth.doneDesc")}
          </p>
          <dl className="mt-8 grid w-full gap-3 text-start">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-primary/40 px-4 py-3">
              <dt className="text-sm text-muted-foreground">{t("auth.name")}</dt>
              <dd className="min-w-0 break-words text-base font-bold">{session.name}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg border border-primary/40 px-4 py-3">
              <dt className="shrink-0 text-sm text-muted-foreground">{t("auth.email")}</dt>
              <dd dir="ltr" className="min-w-0 break-all text-sm">
                {session.email}
              </dd>
            </div>
          </dl>
          <p className="mt-6 text-sm leading-7 text-muted-foreground">{t("auth.again")}</p>
          <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/" className={btnGold}>
              {t("auth.home")}
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => logoutAccount()}
              className="h-auto min-h-12 rounded-lg border-primary/50 px-6 py-3 font-bold text-primary"
            >
              {t("auth.logout")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="card-lux p-5 sm:p-8">
        <div className="mb-6 grid grid-cols-2 rounded-lg border border-border p-1">
          {(["up", "in"] as const).map((item) => (
            <Button
              variant="ghost"
              aria-pressed={mode === item}
              key={item}
              onClick={() => {
                setMode(item);
                setError("");
              }}
              className={`h-auto min-h-11 rounded-md py-2 text-sm ${mode === item ? "bg-gold-gradient font-bold text-primary-foreground" : "text-muted-foreground"}`}
            >
              {item === "in" ? t("auth.login") : t("auth.register")}
            </Button>
          ))}
        </div>
        <form className="grid gap-4" onSubmit={submit}>
          {mode === "up" && (
            <Field
              id="name"
              label={t("auth.name")}
              value={name}
              onChange={setName}
              autoComplete="name"
            />
          )}
          <Field
            id="email"
            label={t("auth.email")}
            type="email"
            ltr
            value={email}
            onChange={setEmail}
            autoComplete="email"
          />
          <Field
            id="password"
            label={t("auth.password")}
            type="password"
            ltr
            value={password}
            onChange={setPassword}
            autoComplete={mode === "up" ? "new-password" : "current-password"}
          />
          {error && (
            <p role="alert" className="text-sm leading-7 text-destructive">
              {error}
            </p>
          )}
          <Button
            type="submit"
            disabled={pending}
            className="h-auto min-h-12 rounded-lg bg-gold-gradient py-3 font-bold text-primary-foreground"
          >
            {mode === "in" ? t("auth.login") : t("auth.create")}
          </Button>
        </form>
        <p className="mt-6 text-sm leading-7 text-muted-foreground">{t("auth.note")}</p>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  type = "text",
  ltr,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  type?: string;
  ltr?: boolean;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}) {
  return (
    <label htmlFor={id} className="grid gap-1 text-sm">
      {label}
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        dir={ltr ? "ltr" : undefined}
        className="min-w-0 w-full rounded-lg border border-input bg-background px-4 py-3 text-base outline-none focus:border-primary sm:text-sm"
      />
    </label>
  );
}
