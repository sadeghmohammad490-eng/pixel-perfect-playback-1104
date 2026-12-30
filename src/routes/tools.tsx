import { createFileRoute } from "@tanstack/react-router";
import { Wrench } from "lucide-react";
import heading from "@/assets/tools-heading.png";
import { pageHead } from "@/lib/site";
import { Container } from "@/components/site/Page";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { useLocalizedHead } from "@/lib/i18n/useLocalizedHead";
import type { MessageKey } from "@/lib/i18n/messages";

const cats: MessageKey[] = [
  "tools.indicators",
  "tools.oscillators",
  "tools.metatrader",
  "tools.riskTools",
  "tools.files",
];

export const Route = createFileRoute("/tools")({
  head: () =>
    pageHead("ابزارهای ترید", "کتابخانه اندیکاتورها و ابزارهای MetaTrader 5 و مدیریت ریسک."),
  component: ToolsPage,
});

function ToolsPage() {
  const { t } = useI18n();
  useLocalizedHead(t("tools.title"), t("tools.description"));
  return (
    <>
      <section className="border-b border-border bg-surface">
        <h1 className="mx-auto max-w-4xl px-4 py-2 sm:py-3">
          <img
            src={heading}
            alt={t("tools.headingAlt")}
            width={1400}
            height={270}
            className="h-auto w-full"
          />
        </h1>
      </section>
      <Container>
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {cats.map((c) => (
            <span
              key={c}
              className="inline-flex min-h-11 items-center rounded-full border border-primary/45 px-5 py-2 text-base font-bold text-primary"
            >
              {t(c)}
            </span>
          ))}
        </div>
        <div className="card-lux flex flex-col items-center border-primary/50 px-6 py-12 text-center shadow-[0_0_48px_color-mix(in_oklab,var(--primary)_22%,transparent)] sm:px-10 sm:py-16">
          <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-primary/80 bg-accent shadow-[0_0_32px_color-mix(in_oklab,var(--primary)_60%,transparent)]">
            <Wrench className="h-10 w-10 text-primary" strokeWidth={1.5} />
          </span>
          <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">{t("tools.empty")}</h2>
          <div className="mt-5 flex w-full max-w-xs items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-primary" />
            <span className="h-2.5 w-2.5 rotate-45 bg-primary" />
            <span className="h-px flex-1 bg-primary" />
          </div>
          <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            {t("tools.emptyDesc")}
          </p>
        </div>
      </Container>
    </>
  );
}
