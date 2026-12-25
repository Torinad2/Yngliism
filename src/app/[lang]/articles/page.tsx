import type { Metadata } from "next";
import { notFound } from "next/navigation";

import SiteShell from "@/components/SiteShell";
import ArticlesList from "@/components/ArticlesList";

import { languages, type Language } from "@/lib/i18n";

import { getLibraryContent } from "@/lib/content-loader";
import { localizedMetadata } from "@/lib/seo";

type PageProps = {
  params: Promise<{
    lang: Language;
  }>;
};

// RU: Генерация страниц всех языков.
// EN: Generate pages for all languages.
export function generateStaticParams() {
  return languages.map((lang) => ({
    lang,
  }));
}

// RU: SEO-метаданные.
// EN: SEO metadata.
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang } = await params;

  if (!languages.includes(lang)) {
    return {};
  }

  return localizedMetadata(lang, "articles");
}

// RU: Страница списка статей.
// EN: Articles list page.
export default async function ArticlesRoute({ params }: PageProps) {
  const { lang } = await params;

  if (!languages.includes(lang)) {
    notFound();
  }

  const items = getLibraryContent("articles", lang);

  return (
    <SiteShell lang={lang} active="articles">
      <ArticlesList lang={lang} items={items} />
    </SiteShell>
  );
}
