import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import heading from "@/assets/faq-heading.png";
import { pageHead } from "@/lib/site";
import { Container, btnGold } from "@/components/site/Page";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { useLocalizedHead } from "@/lib/i18n/useLocalizedHead";
import type { MessageKey } from "@/lib/i18n/messages";

const cats = ["all", "trading", "courses", "tools", "risk", "account", "general"] as const;
type FaqCat = (typeof cats)[number];

const faqs: { c: Exclude<FaqCat, "all">; q: MessageKey; a: MessageKey }[] = [
  { c: "courses", q: "faq.q1", a: "faq.a1" },
  { c: "risk", q: "faq.q2", a: "faq.a2" },
  { c: "tools", q: "faq.q3", a: "faq.a3" },
  { c: "account", q: "faq.q4", a: "faq.a4" },
];

const catKey: Record<FaqCat, MessageKey> = {
  all: "faq.all",
  trading: "faq.trading",
  courses: "faq.courses",
  tools: "faq.tools",
  risk: "faq.risk",
  account: "faq.account",
  general: "faq.general",
};

export const Route = createFileRoute("/faq")({
  head: () =>
    pageHead("سوال و پاسخ", "پرسش‌های پرتکرار درباره آموزش ترید، دوره‌ها، ابزارها و حساب کاربری."),
  component: Faq,
});

function Faq() {
  const { t } = useI18n();
  useLocalizedHead(t("faq.title"), t("faq.description"));
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<FaqCat>("all");
  const list = useMemo(
    () =>
      faqs.filter((f) => (cat === "all" || f.c === cat) && (t(f.q) + t(f.a)).includes(q.trim())),
    [q, cat, t],
  );
  return (
    <>
      <section className="border-b border-border bg-surface">
        <h1 className="mx-auto max-w-4xl px-4 py-2 sm:py-3">
          <img
            src={heading}
            alt={t("faq.headingAlt")}
            width={1400}
            height={270}
            className="h-auto w-full"
          />
        </h1>
      </section>
      <Container>
        <div className="relative mb-6">
          <Search className="absolute start-4 top-4 h-5 w-5 text-primary" />
          <input
            aria-label={t("faq.search")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("faq.searchPlaceholder")}
            className="w-full rounded-2xl border border-primary/50 bg-card py-4 pe-4 ps-12 text-base outline-none shadow-[0_0_24px_color-mix(in_oklab,var(--primary)_14%,transparent)] focus:border-primary focus:shadow-[0_0_32px_color-mix(in_oklab,var(--primary)_40%,transparent)] sm:text-lg"
          />
        </div>
        <div className="mb-8 flex flex-wrap gap-2">
          {cats.map((c) => (
            <Button
              variant="ghost"
              aria-pressed={cat === c}
              key={c}
              onClick={() => setCat(c)}
              className={`h-auto min-h-11 rounded-full border px-5 py-2 text-base font-bold transition-colors ${cat === c ? "border-primary bg-primary text-primary-foreground shadow-gold hover:bg-primary hover:text-primary-foreground" : "border-primary/45 text-primary hover:border-primary hover:bg-accent"}`}
            >
              {t(catKey[c])}
            </Button>
          ))}
        </div>
        {list.length ? (
          <Accordion type="single" collapsible className="flex flex-col gap-3">
            {list.map((f) => (
              <AccordionItem
                key={f.q}
                value={f.q}
                className="card-lux border-primary/45 px-4 data-[state=open]:border-primary/80 data-[state=open]:shadow-[0_0_28px_color-mix(in_oklab,var(--primary)_28%,transparent)] sm:px-6"
              >
                <AccordionTrigger className="py-5 text-start text-base font-extrabold hover:no-underline sm:text-lg [&>svg]:h-5 [&>svg]:w-5 [&>svg]:text-primary">
                  <span className="flex items-center gap-3">
                    <span className="h-2 w-2 shrink-0 rotate-45 bg-primary" aria-hidden="true" />
                    {t(f.q)}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-base leading-8 text-muted-foreground sm:text-lg">
                  <span className="mb-3 inline-flex rounded-full border border-primary/50 px-3 py-1 text-sm font-medium text-primary">
                    {t(catKey[f.c])}
                  </span>
                  <p>{t(f.a)}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <p className="card-lux border-primary/45 px-6 py-10 text-center text-lg font-bold text-primary">
            {t("faq.empty")}
          </p>
        )}
        <div className="card-lux mt-10 flex flex-col items-center border-primary/50 px-6 py-10 text-center shadow-[0_0_48px_color-mix(in_oklab,var(--primary)_22%,transparent)] sm:px-10 sm:py-12">
          <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">{t("faq.missing")}</h2>
          <div className="mt-5 flex w-full max-w-xs items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-primary" />
            <span className="h-2.5 w-2.5 rotate-45 bg-primary" />
            <span className="h-px flex-1 bg-primary" />
          </div>
          <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            {t("faq.missingDesc")}
          </p>
          <Button asChild className={`mt-6 h-auto ${btnGold}`}>
            <Link to="/auth">{t("faq.ask")}</Link>
          </Button>
        </div>
      </Container>
    </>
  );
}
