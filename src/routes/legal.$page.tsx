import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageHeader, Container, IntegrationNote } from "@/components/site/Page";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { useLocalizedHead } from "@/lib/i18n/useLocalizedHead";
import type { MessageKey } from "@/lib/i18n/messages";

const pages = {
  impressum: { title: "Impressum", bodyKey: "legal.impressum" },
  datenschutz: { title: "Datenschutzerklärung", bodyKey: "legal.datenschutz" },
  terms: {
    titleKey: "legal.termsTitle",
    bodyKey: "legal.terms",
    extraKeys: ["legal.copyright", "legal.rights"],
  },
  widerruf: { titleKey: "legal.withdrawalTitle", bodyKey: "legal.withdrawal" },
  risk: { titleKey: "legal.riskTitle", bodyKey: "legal.risk" },
} as const satisfies Record<
  string,
  { title?: string; titleKey?: MessageKey; bodyKey: MessageKey; extraKeys?: readonly MessageKey[] }
>;

type LegalPage = keyof typeof pages;

function isLegalPage(value: string): value is LegalPage {
  return value in pages;
}

export const Route = createFileRoute("/legal/$page")({
  loader: ({ params }) => {
    if (!isLegalPage(params.page)) throw notFound();
    return { page: params.page };
  },
  head: ({ loaderData }) => {
    const page = loaderData?.page;
    const fallbackTitle =
      page === "impressum"
        ? "Impressum"
        : page === "datenschutz"
          ? "Datenschutzerklärung"
          : "اطلاعات حقوقی";
    const t = `${fallbackTitle} | KHATIRTRADER`;
    const d = "اطلاعات حقوقی KHATIRTRADER";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: Legal,
});

function Legal() {
  const { page } = Route.useLoaderData();
  const { t } = useI18n();
  const entry = pages[page];
  const title = "title" in entry && entry.title ? entry.title : t(entry.titleKey!);
  useLocalizedHead(title, t(entry.bodyKey).slice(0, 150));
  return (
    <>
      <PageHeader eyebrow={t("legal.eyebrow")} title={title} />
      <Container>
        <div className="max-w-3xl space-y-6">
          <IntegrationNote>{t("legal.draft")}</IntegrationNote>
          <p className="text-muted-foreground">{t(entry.bodyKey)}</p>
          {"extraKeys" in entry &&
            entry.extraKeys?.map((key) => (
              <p key={key} className="text-base leading-8">
                {t(key)}
              </p>
            ))}
        </div>
      </Container>
    </>
  );
}
