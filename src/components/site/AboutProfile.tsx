import { Link } from "@tanstack/react-router";
import portrait from "@/assets/about-portrait.jpg";
import wordmark from "@/assets/khatirtrader-wordmark.png";
import skillScalping from "@/assets/skills/scalping.png";
import skillPrice from "@/assets/skills/price.png";
import skillRisk from "@/assets/skills/risk.png";
import skillMind from "@/assets/skills/mind.png";
import skillDiscipline from "@/assets/skills/discipline.png";
import { books } from "@/lib/books";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

const topics: { titleKey: MessageKey; image: string }[] = [
  { titleKey: "profile.scalping", image: skillScalping },
  { titleKey: "profile.price", image: skillPrice },
  { titleKey: "profile.risk", image: skillRisk },
  { titleKey: "profile.mind", image: skillMind },
  { titleKey: "profile.discipline", image: skillDiscipline },
];

export function AboutProfile({ showBooks = true }: { showBooks?: boolean }) {
  const { t, n } = useI18n();

  return (
    <>
      <section
        id="intro"
        className="scroll-mt-40 border-b border-border bg-surface"
        aria-labelledby="about-heading"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,22rem)] lg:gap-10">
          <div className="order-2 min-w-0 lg:order-1">
            <h1 id="about-heading" className="flex justify-center">
              <img
                src={wordmark}
                alt="KhatirTrader"
                width={1600}
                height={533}
                className="h-auto w-full max-w-md sm:max-w-lg"
              />
            </h1>
            <div className="mt-4 space-y-4 text-muted-foreground">
              <p>{t("profile.intro")}</p>
              <p>{t("profile.philosophy")}</p>
            </div>
          </div>
          <img
            src={portrait}
            alt={t("profile.portrait")}
            width={768}
            height={1024}
            fetchPriority="high"
            decoding="async"
            className="order-1 aspect-[3/4] w-full max-w-sm justify-self-center rounded-2xl object-cover object-[center_18%] lg:order-2 lg:max-w-none"
          />
          <div className="order-3 mx-auto grid w-full max-w-3xl grid-cols-1 justify-items-center gap-3 sm:grid-cols-2 lg:col-span-2 lg:max-w-4xl lg:grid-cols-5">
            {topics.map((topic) => (
              <img
                key={topic.titleKey}
                src={topic.image}
                alt={t(topic.titleKey)}
                width={387}
                height={438}
                className="h-auto w-full max-w-56 sm:max-w-none"
              />
            ))}
          </div>
        </div>
      </section>

      {showBooks && (
        <section id="books" className="scroll-mt-40 border-b border-border">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
            <h2 className="text-xl font-bold text-primary sm:text-2xl">{t("profile.books")}</h2>
            <div className="gold-rule mt-4 w-24" />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {books.map((book) => (
                <Link
                  key={book.id}
                  to="/books/$bookId"
                  params={{ bookId: book.id }}
                  className="card-lux flex h-full min-w-0 flex-col p-3 no-underline"
                >
                  <img
                    src={book.cover}
                    alt=""
                    width={1024}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                    className="aspect-square w-full rounded-lg bg-white object-contain"
                  />
                  <span className="mt-2 line-clamp-3 break-words text-sm font-bold leading-6">
                    {t(book.titleKey)}
                  </span>
                  <span className="mt-1 text-xs text-muted-foreground">
                    {t("profile.pages", { count: n(book.pages) })}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
