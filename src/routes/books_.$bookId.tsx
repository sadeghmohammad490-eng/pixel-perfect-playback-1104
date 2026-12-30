import { createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/site";
import { getBook } from "@/lib/books";
import { Container } from "@/components/site/Page";
import { BookReader } from "@/components/site/BookReader";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { useLocalizedHead } from "@/lib/i18n/useLocalizedHead";

export const Route = createFileRoute("/books_/$bookId")({
  loader: ({ params }) => {
    const book = getBook(params.bookId);
    if (!book) throw notFound();
    return book;
  },
  head: ({ loaderData }) => pageHead(loaderData?.title ?? "کتاب", "مطالعه آنلاین کتاب آموزشی."),
  component: BookPage,
});

function BookPage() {
  const book = Route.useLoaderData();
  const { t } = useI18n();
  useLocalizedHead(t(book.titleKey), t("books.fallbackDesc"));

  return (
    <Container>
      <BookReader bookId={book.id} />
    </Container>
  );
}
