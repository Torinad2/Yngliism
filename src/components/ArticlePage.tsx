import Link from "next/link";
import ReactMarkdown from "react-markdown";

import SiteShell from "./SiteShell";

import { sectionUrl, type Language } from "@/lib/i18n";

import type { LibraryItem } from "@/lib/content-loader";

type ArticlePageProps = {
  lang: Language;
  item: LibraryItem;
};

// RU: Отображение отдельной статьи.
// EN: Display an individual article.
export default function ArticlePage({ lang, item }: ArticlePageProps) {
  const backText = {
    ru: "Все статьи",
    en: "All articles",
    es: "Todos los artículos",
  };

  const fallbackText = {
    ru: "Показан оригинал статьи.",
    en: "The original Russian version is displayed.",
    es: "Se muestra la versión original en ruso.",
  };

  // RU: Удаляем дублирующийся заголовок.
  // EN: Remove a duplicated title.
  const lines = item.content.split("\n");

  if (lines[0]?.trim() === `# ${item.title}`) {
    lines.shift();
  }

  const content = lines.join("\n").trim();

  return (
    <SiteShell lang={lang} active="articles" articleSlug={item.slug}>
      <article className="article-reading" lang={item.language}>
        <Link className="article-back" href={sectionUrl(lang, "articles")}>
          ← {backText[lang]}
        </Link>

        <h1>{item.title}</h1>

        {item.language !== lang && (
          <p className="article-fallback" lang={lang}>
            {fallbackText[lang]}
          </p>
        )}

        <div className="article-content">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </article>
    </SiteShell>
  );
}
