import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

import type { Language } from "./i18n";

// RU: Структура материала.
// EN: Content item structure.
export type LibraryItem = {
  slug: string;
  title: string;
  description: string;
  language: Language;
  folder: string;
  order: number;
  content: string;
};

type ParsedItem = LibraryItem & {
  published: boolean;
};

// RU: Корневой каталог материалов.
// EN: Root content directory.
const CONTENT_DIR = path.join(process.cwd(), "content");

// RU: Чтение Markdown-файла.
// EN: Read a Markdown file.
function readMarkdown(
  filePath: string,
  language: Language,
  folder: string,
  order: number,
): ParsedItem {
  const raw = fs
    .readFileSync(filePath, "utf8")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n");

  // RU: Отделяем YAML от Markdown.
  // EN: Separate YAML from Markdown.
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    throw new Error(`${filePath}: missing YAML frontmatter`);
  }

  const meta = parse(match[1]);

  if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
    throw new Error(`${filePath}: invalid YAML`);
  }

  // RU: Проверяем slug.
  // EN: Validate slug.
  if (
    typeof meta.slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.slug)
  ) {
    throw new Error(`${filePath}: invalid slug`);
  }

  // RU: Проверяем заголовок.
  // EN: Validate title.
  if (typeof meta.title !== "string" || !meta.title.trim()) {
    throw new Error(`${filePath}: missing title`);
  }

  // RU: Проверяем статус публикации.
  // EN: Validate publication status.
  if (meta.status !== "published" && meta.status !== "draft") {
    throw new Error(`${filePath}: invalid status`);
  }

  // RU: Проверяем язык.
  // EN: Validate language.
  if (meta.language != null && meta.language !== language) {
    throw new Error(`${filePath}: language mismatch`);
  }

  return {
    slug: meta.slug,
    title: meta.title,
    description: typeof meta.description === "string" ? meta.description : "",
    language,
    folder,
    order,
    content: match[2].trim(),
    published: meta.status === "published",
  };
}

// RU: Загружаем материалы раздела.
// EN: Load section materials.
export function getLibraryContent(
  section: string,
  lang: Language,
  subsection?: string,
): LibraryItem[] {
  const directory = subsection
    ? path.join(CONTENT_DIR, section, subsection)
    : path.join(CONTENT_DIR, section);

  if (!fs.existsSync(directory)) {
    return [];
  }

  const items: LibraryItem[] = [];
  const seen = new Set<string>();

  const folders = fs.readdirSync(directory, {
    withFileTypes: true,
  });

  for (const folder of folders) {
    if (!folder.isDirectory()) {
      continue;
    }

    // RU: Получаем номер папки.
    // EN: Extract folder order.
    const match = folder.name.match(/^(\d+)_.+$/);

    if (!match) {
      continue;
    }

    const order = Number(match[1]);

    const folderPath = path.join(directory, folder.name);

    const translations = new Map<Language, string>();

    // RU: Ищем языковые версии Markdown.
    // EN: Find Markdown language versions.
    for (const file of fs.readdirSync(folderPath, {
      withFileTypes: true,
    })) {
      if (!file.isFile()) {
        continue;
      }

      const languageMatch = file.name.match(/_(RU|EN|ES)\.md$/i);

      if (!languageMatch) {
        continue;
      }

      const language = languageMatch[1].toLowerCase() as Language;

      if (translations.has(language)) {
        throw new Error(`${folderPath}: duplicate ${language} file`);
      }

      translations.set(language, path.join(folderPath, file.name));
    }

    if (translations.size === 0) {
      continue;
    }

    // RU: Русский оригинал обязателен.
    // EN: Russian original is required.
    const russianPath = translations.get("ru");

    if (!russianPath) {
      throw new Error(`${folderPath}: missing Russian original`);
    }

    const russian = readMarkdown(russianPath, "ru", folder.name, order);

    if (!russian.published) {
      continue;
    }

    let selected = russian;

    const localizedPath = translations.get(lang);

    // RU: Используем опубликованный перевод.
    // EN: Use a published translation.
    if (lang !== "ru" && localizedPath) {
      const localized = readMarkdown(localizedPath, lang, folder.name, order);

      if (localized.slug !== russian.slug) {
        throw new Error(`${localizedPath}: translation slug mismatch`);
      }

      if (localized.published) {
        selected = localized;
      }
    }

    // RU: Проверяем уникальность slug.
    // EN: Validate slug uniqueness.
    if (seen.has(selected.slug)) {
      throw new Error(`Duplicate slug: ${selected.slug}`);
    }

    seen.add(selected.slug);
    items.push(selected);
  }

  // RU: Числовая сортировка по номеру папки.
  // EN: Numeric sorting by folder number.
  return items.sort(
    (a, b) => a.order - b.order || a.slug.localeCompare(b.slug),
  );
}

// RU: Получаем отдельный материал по slug.
// EN: Retrieve an individual material by slug.
export function getLibraryItem(
  section: string,
  lang: Language,
  slug: string,
  subsection?: string,
): LibraryItem | undefined {
  return getLibraryContent(section, lang, subsection).find(
    (item) => item.slug === slug,
  );
}
