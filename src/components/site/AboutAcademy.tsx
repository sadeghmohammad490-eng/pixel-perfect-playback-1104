import { Link } from "@tanstack/react-router";
import hall from "@/assets/about-academy-hall.jpg";
import mark from "@/assets/about-academy-mark.png";
import valueVision from "@/assets/about-value-vision.png";
import valueMission from "@/assets/about-value-mission.png";
import valuePrinciples from "@/assets/about-value-values.png";
import valuePhilosophy from "@/assets/about-value-philosophy.png";
import topicRisk from "@/assets/about-topic-risk.png";
import topicPrice from "@/assets/about-topic-price.png";
import topicScalping from "@/assets/about-topic-scalping.png";
import topicStrategy from "@/assets/about-topic-strategy.png";
import topicDiscipline from "@/assets/about-topic-discipline.png";
import topicMind from "@/assets/about-topic-mind.png";
import serviceCourses from "@/assets/about-service-courses.png";
import serviceSessions from "@/assets/about-service-sessions.png";
import serviceLibrary from "@/assets/about-service-library.png";
import serviceTools from "@/assets/about-service-tools.png";
import serviceFaq from "@/assets/about-service-faq.png";
import serviceSupport from "@/assets/about-service-support.png";
import { btnGold } from "@/components/site/Page";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { useLocalizedHead } from "@/lib/i18n/useLocalizedHead";
import type { MessageKey } from "@/lib/i18n/messages";

const values: { titleKey: MessageKey; textKey: MessageKey; image: string }[] = [
  { titleKey: "about.vision", textKey: "about.visionText", image: valueVision },
  { titleKey: "about.mission", textKey: "about.missionText", image: valueMission },
  { titleKey: "about.values", textKey: "about.valuesText", image: valuePrinciples },
  { titleKey: "about.philosophy", textKey: "about.philosophyText", image: valuePhilosophy },
];

const topics: { titleKey: MessageKey; image: string }[] = [
  { titleKey: "profile.risk", image: topicRisk },
  { titleKey: "profile.price", image: topicPrice },
  { titleKey: "profile.scalping", image: topicScalping },
  { titleKey: "about.strategy", image: topicStrategy },
  { titleKey: "profile.discipline", image: topicDiscipline },
  { titleKey: "profile.mind", image: topicMind },
];

const steps: MessageKey[] = [
  "about.step1",
  "about.step2",
  "about.step3",
  "about.step4",
  "about.step5",
];

const services: { titleKey: MessageKey; image: string }[] = [
  { titleKey: "about.serviceCourses", image: serviceCourses },
  { titleKey: "about.serviceSessions", image: serviceSessions },
  { titleKey: "about.serviceLibrary", image: serviceLibrary },
  { titleKey: "about.serviceTools", image: serviceTools },
  { titleKey: "about.serviceFaq", image: serviceFaq },
  { titleKey: "about.serviceSupport", image: serviceSupport },
];

function Heading({ children }: { children: string }) {
  return <h2 className="text-center text-xl font-bold text-primary sm:text-2xl">{children}</h2>;
}

function Rule() {
  return <div className="gold-rule" />;
}

export function AboutAcademy() {
  const { t } = useI18n();
  useLocalizedHead(t("about.title"), t("about.description"));
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:py-12">
      <section className="rounded-2xl border border-primary/30 bg-card px-4 py-8 sm:px-8 sm:py-10">
        <h1 className="mx-auto max-w-3xl">
          <img
            src={mark}
            alt={t("about.markAlt")}
            width={1600}
            height={533}
            className="h-auto w-full"
          />
        </h1>
        <img
          src={hall}
          alt={t("about.hallAlt")}
          width={842}
          height={348}
          className="mt-8 w-full rounded-2xl object-cover"
        />
        <div className="mx-auto mt-8 max-w-3xl text-center">
          <Heading>{t("about.heading")}</Heading>
          <p className="mt-4 leading-8 text-muted-foreground">{t("about.body")}</p>
        </div>
      </section>

      <section aria-label={t("about.principles")} className="grid gap-4 sm:grid-cols-2">
        {values.map((item) => (
          <img
            key={item.titleKey}
            src={item.image}
            alt={`${t(item.titleKey)}. ${t(item.textKey)}`}
            width={900}
            height={295}
            className="h-auto w-full"
          />
        ))}
      </section>

      <section aria-labelledby="topics-heading">
        <h2 id="topics-heading" className="text-center text-xl font-bold text-primary sm:text-2xl">
          {t("about.topics")}
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((item) => (
            <li key={item.titleKey}>
              <img
                src={item.image}
                alt={t(item.titleKey)}
                width={690}
                height={315}
                className="h-auto w-full"
              />
            </li>
          ))}
        </ul>
      </section>

      <Rule />

      <section aria-labelledby="path-heading">
        <h2 id="path-heading" className="text-center text-xl font-bold text-primary sm:text-2xl">
          {t("about.path")}
        </h2>
        <ol className="mx-auto mt-8 w-full max-w-2xl">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-4 border-b border-primary/35 py-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary text-base font-bold text-primary shadow-[0_0_16px_color-mix(in_oklab,var(--primary)_55%,transparent)]">
                {index + 1}
              </span>
              <span className="h-2 w-2 shrink-0 rotate-45 bg-primary" aria-hidden="true" />
              <span className="flex-1 text-start text-lg font-bold text-primary">{t(step)}</span>
            </li>
          ))}
        </ol>
      </section>

      <Rule />

      <section aria-labelledby="services-heading">
        <h2
          id="services-heading"
          className="text-center text-xl font-bold text-primary sm:text-2xl"
        >
          {t("about.services")}
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {services.map((item) => (
            <li key={item.titleKey}>
              <img
                src={item.image}
                alt={t(item.titleKey)}
                width={900}
                height={262}
                className="h-auto w-full"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="text-center">
        <p className="text-lg font-bold text-primary sm:text-xl">{t("about.motto")}</p>
        <Link to="/courses" className={`${btnGold} mt-5`}>
          {t("about.viewCourses")}
        </Link>
      </section>

      <Rule />
    </div>
  );
}
