import Link from "next/link";

import { sectionLabel, sectionUrl, type Language } from "@/lib/i18n";

import type { LibraryItem } from "@/lib/content-loader";

type ArticlesListProps = {
  lang: Language;
  items: LibraryItem[];
};

// RU: Отображение списка статей.
// EN: Display the articles list.
export default function ArticlesList({ lang, items }: ArticlesListProps) {
  const emptyText = {
    ru: "Статьи пока отсутствуют.",
    en: "No articles available.",
    es: "No hay artículos disponibles.",
  };

  return (
    <section className="articles-section">
      <h1>{sectionLabel(lang, "articles")}</h1>

      {items.length === 0 ? (
        <p className="empty">{emptyText[lang]}</p>
      ) : (
        <div className="articles-list">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={sectionUrl(lang, "articles") + `${item.slug}/`}
              className="article-card"
            >
              <span className="article-number">
                {String(item.order).padStart(2, "0")}
              </span>

              <div className="article-card-content">
                <h2>{item.title}</h2>

                {item.description && <p>{item.description}</p>}
              </div>

              <span className="article-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
