import type { MetadataRoute } from "next";

import { languages } from "@/lib/i18n";

import { sectionPath, siteUrl } from "@/lib/seo";

import { getLibraryContent } from "@/lib/content-loader";

export const dynamic = "force-static";

// RU: Разделы с реализованными страницами.
// EN: Sections with implemented pages.
const publishedSections = ["home", "articles", "commandments"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  for (const lang of languages) {
    // RU: Основные разделы.
    // EN: Main website sections.
    for (const section of publishedSections) {
      pages.push({
        url: siteUrl + sectionPath(lang, section),
        changeFrequency: "weekly",
        priority: section === "home" ? 1 : 0.7,

        alternates: {
          languages: Object.fromEntries(
            languages.map((language) => [
              language,
              siteUrl + sectionPath(language, section),
            ]),
          ),
        },
      });
    }

    // RU: Отдельные статьи.
    // EN: Individual articles.
    const articles = getLibraryContent("articles", lang);

    for (const article of articles) {
      if (article.language !== lang) {
        continue;
      }

      pages.push({
        url: siteUrl + sectionPath(lang, "articles") + `${article.slug}/`,

        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return pages;
}
