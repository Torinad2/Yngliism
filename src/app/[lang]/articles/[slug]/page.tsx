import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ArticlePage from "@/components/ArticlePage";

import { languages, sectionUrl, type Language } from "@/lib/i18n";

import { getLibraryContent, getLibraryItem } from "@/lib/content-loader";

type PageProps = {
  params: Promise<{
    lang: Language;
    slug: string;
  }>;
};

// RU: Автоматическая генерация страниц статей.
// EN: Automatically generate article pages.
export function generateStaticParams() {
  return languages.flatMap((lang) =>
    getLibraryContent("articles", lang).map((item) => ({
      lang,
      slug: item.slug,
    })),
  );
}

// RU: SEO-метаданные статьи.
// EN: Article SEO metadata.
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang, slug } = await params;

  if (!languages.includes(lang)) {
    return {};
  }

  const item = getLibraryItem("articles", lang, slug);

  if (!item) {
    return {};
  }

  return {
    title: item.title,
    description: item.description,

    alternates: {
      canonical: sectionUrl(item.language, "articles") + `${slug}/`,
    },
  };
}

// RU: Страница отдельной статьи.
// EN: Individual article page.
export default async function ArticleRoute({ params }: PageProps) {
  const { lang, slug } = await params;

  if (!languages.includes(lang)) {
    notFound();
  }

  const item = getLibraryItem("articles", lang, slug);

  if (!item) {
    notFound();
  }

  return <ArticlePage lang={lang} item={item} />;
}
