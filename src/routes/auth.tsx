import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { pageHead } from "@/lib/site";
import { loginAccount, logoutAccount, registerAccount, useSession } from "@/lib/account";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("ورود / ثبت‌نام", "ورود یا ساخت حساب کاربری در آکادمی KHATIRTRADER."),
  component: Auth,
});

function Auth() {
  const session = useSession();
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
      setError(caught instanceof Error ? caught.message : "انجام نشد. دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  }

  if (session) {
    return (
      <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
        <div className="card-lux p-5 sm:p-8">
          <h1 className="text-2xl font-extrabold text-primary">حساب اولیه</h1>
          <p className="mt-4 text-lg font-bold">{session.name}</p>
          <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{session.email}</p>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">این حساب فقط برای ثبت‌نام اولیه است و هیچ دوره‌ای را باز نمی‌کند.</p>
          <Button type="button" onClick={() => logoutAccount()} className="mt-6 h-auto min-h-12 w-full rounded-lg bg-gold-gradient py-3 font-bold text-primary-foreground">خروج</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="card-lux p-5 sm:p-8">
        <div className="mb-6 grid grid-cols-2 rounded-lg border border-border p-1">
          {(["up", "in"] as const).map((item) => (
            <Button variant="ghost" aria-pressed={mode === item} key={item} onClick={() => { setMode(item); setError(""); }} className={`h-auto min-h-11 rounded-md py-2 text-sm ${mode === item ? "bg-gold-gradient font-bold text-primary-foreground" : "text-muted-foreground"}`}>
              {item === "in" ? "ورود" : "ثبت‌نام"}
            </Button>
          ))}
        </div>
        <form className="grid gap-4" onSubmit={submit}>
          {mode === "up" && <Field id="name" label="نام و نام خانوادگی" value={name} onChange={setName} autoComplete="name" />}
          <Field id="email" label="ایمیل" type="email" ltr value={email} onChange={setEmail} autoComplete="email" />
          <Field id="password" label="رمز عبور" type="password" ltr value={password} onChange={setPassword} autoComplete={mode === "up" ? "new-password" : "current-password"} />
          {error && <p role="alert" className="text-sm leading-7 text-destructive">{error}</p>}
          <Button type="submit" disabled={pending} className="h-auto min-h-12 rounded-lg bg-gold-gradient py-3 font-bold text-primary-foreground">{mode === "in" ? "ورود" : "ساخت حساب"}</Button>
        </form>
        <p className="mt-6 text-sm leading-7 text-muted-foreground">ثبت‌نام اولیه فقط ساخت حساب است و دسترسی به دوره‌ها را باز نمی‌کند.</p>
      </div>
    </div>
  );
}

function Field({ id, label, type = "text", ltr, value, onChange, autoComplete }: { id: string; label: string; type?: string; ltr?: boolean; value: string; onChange: (value: string) => void; autoComplete: string }) {
  return (
    <label htmlFor={id} className="grid gap-1 text-sm">
      {label}
      <input id={id} type={type} value={value} autoComplete={autoComplete} onChange={(event) => onChange(event.target.value)} dir={ltr ? "ltr" : undefined} className="min-w-0 w-full rounded-lg border border-input bg-background px-4 py-3 text-base outline-none focus:border-primary sm:text-sm" />
    </label>
  );
}
