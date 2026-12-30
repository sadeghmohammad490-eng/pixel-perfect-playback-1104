import {
  MessageCircleQuestion,
  PlayCircle,
  Video,
  Wrench,
  BookOpen,
  ShoppingBag,
  Award,
  GraduationCap,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react";
import type { MessageKey } from "@/lib/i18n/messages";

export type SectionPath =
  | "/faq"
  | "/courses"
  | "/online-sessions"
  | "/tools"
  | "/books"
  | "/shop"
  | "/students"
  | "/my-courses"
  | "/support";

export const sections: {
  to: SectionPath;
  titleKey: MessageKey;
  descKey: MessageKey;
  icon: LucideIcon;
}[] = [
  {
    to: "/faq",
    titleKey: "section.faq.title",
    descKey: "section.faq.desc",
    icon: MessageCircleQuestion,
  },
  {
    to: "/courses",
    titleKey: "section.courses.title",
    descKey: "section.courses.desc",
    icon: PlayCircle,
  },
  {
    to: "/online-sessions",
    titleKey: "section.sessions.title",
    descKey: "section.sessions.desc",
    icon: Video,
  },
  { to: "/tools", titleKey: "section.tools.title", descKey: "section.tools.desc", icon: Wrench },
  { to: "/books", titleKey: "section.books.title", descKey: "section.books.desc", icon: BookOpen },
  { to: "/shop", titleKey: "section.shop.title", descKey: "section.shop.desc", icon: ShoppingBag },
  {
    to: "/students",
    titleKey: "section.students.title",
    descKey: "section.students.desc",
    icon: Award,
  },
  {
    to: "/my-courses",
    titleKey: "section.myCourses.title",
    descKey: "section.myCourses.desc",
    icon: GraduationCap,
  },
  {
    to: "/support",
    titleKey: "section.support.title",
    descKey: "section.support.desc",
    icon: LifeBuoy,
  },
];

export const navGroups = [
  {
    labelKey: "nav.education" as const,
    items: sections.filter((s) => ["/courses", "/online-sessions", "/books"].includes(s.to)),
  },
  {
    labelKey: "nav.resources" as const,
    items: sections.filter((s) => ["/tools", "/faq", "/students"].includes(s.to)),
  },
  {
    labelKey: "nav.account" as const,
    items: sections.filter((s) => ["/my-courses", "/support"].includes(s.to)),
  },
];

export function pageHead(title: string, description: string) {
  const t = `${title} | KHATIRTRADER`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
