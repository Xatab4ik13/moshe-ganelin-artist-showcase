import { createContext, useContext, type ReactNode } from "react";

import { galleryPhotos, pressItems, publications, videos, workCategories, categoryOrder, type WorkCategoryId } from "./site-data";
import { useLanguage } from "./i18n";

export type ItemKind = "video" | "press" | "publication" | "work" | "poem" | "photo" | "social" | "contact" | "transcription" | "improvisation";


/** Запись из панели управления. Пустое значение поля означает «оставить как на сайте». */
export type ItemOverride = {
  kind: ItemKind;
  slug: string;
  data: Record<string, string>;
  position: number;
  hidden: boolean;
};

export type SiteItem = {
  kind: ItemKind;
  slug: string;
  data: Record<string, string>;
  isDefault: boolean;
};

function defaults(kind: ItemKind): SiteItem[] {
  if (kind === "video") {
    return videos.map((video) => ({
      kind,
      slug: video.id,
      data: { videoId: video.id, title: video.title, description: video.description ?? "" },
      isDefault: true,
    }));
  }
  if (kind === "press") {
    return pressItems.map((item) => ({
      kind,
      slug: item.slug,
      data: { outlet: item.outlet, title: item.title, date: item.date, quote: item.quote, url: "" },
      isDefault: true,
    }));
  }
  if (kind === "work") {
    return workCategories.flatMap((category) =>
      category.works.map((work) => ({
        kind,
        slug: work.slug,
        data: {
          category: category.id,
          title: work.title,
          year: work.year,
          duration: work.duration,
          scoring: work.scoring,
          premiere: work.premiere,
          videoId: work.videoId ?? "",
          description: "",
        },
        isDefault: true,
      })),
    );
  }
  if (kind === "transcription" || kind === "improvisation") {
    const list =
      kind === "transcription"
        ? videos.filter((video) => /transcription|Chopin|Scriabin|Rachmaninoff|Mosolov/i.test(video.title))
        : videos.filter((video) => /improvis/i.test(video.title)).concat(videos.slice(0, 3)).slice(0, 4);
    return list.map((video) => ({
      kind,
      slug: video.id,
      data: { title: video.title, videoId: video.id, description: "" },
      isDefault: true,
    }));
  }
  if (kind === "poem") {
    return [];
  }
  if (kind === "photo") {
    return galleryPhotos.map((photo) => ({
      kind,
      slug: photo.key,
      data: { caption: photo.alt, imageUrl: "", ratio: photo.ratio },
      isDefault: true,
    }));
  }
  if (kind === "social") {
    return [
      { kind, slug: "youtube", data: { network: "youtube", label: "YouTube", url: "https://youtube.com/@mosheganelin" }, isDefault: true },
      { kind, slug: "instagram", data: { network: "instagram", label: "Instagram", url: "https://www.instagram.com/moshearielganelin" }, isDefault: true },
      { kind, slug: "facebook", data: { network: "facebook", label: "Facebook", url: "https://www.facebook.com/mosheganelin/" }, isDefault: true },
    ];
  }
  if (kind === "contact") {
    return [
      { kind, slug: "booking", data: { email: "concerts@moshearielganelin.com", label: "" }, isDefault: true },
      { kind, slug: "press", data: { email: "press@moshearielganelin.com", label: "" }, isDefault: true },
      { kind, slug: "scores", data: { email: "scores@moshearielganelin.com", label: "" }, isDefault: true },
    ];
  }
  return publications.map((item, index) => ({
    kind,
    slug: `publication-${index + 1}`,
    data: { title: item.title, source: item.source, year: item.year },
    isDefault: true,
  }));
}

export const defaultItems: Record<ItemKind, SiteItem[]> = {
  video: defaults("video"),
  press: defaults("press"),
  publication: defaults("publication"),
  work: defaults("work"),
  poem: defaults("poem"),
  photo: defaults("photo"),
  social: defaults("social"),
  contact: defaults("contact"),
  transcription: defaults("transcription"),
  improvisation: defaults("improvisation"),
};

/** Текст поля на выбранном языке: field_es / field_pt, иначе английский вариант. */
export function localized(data: Record<string, string>, field: string, lang: string): string {
  if (lang === "es" || lang === "pt") {
    const value = (data[`${field}_${lang}`] ?? "").trim();
    if (value.length > 0) return value;
  }
  return data[field] ?? "";
}


export function merge(kind: ItemKind, overrides: ItemOverride[]): SiteItem[] {
  const rows = overrides.filter((row) => row.kind === kind);
  const bySlug = new Map(rows.map((row) => [row.slug, row]));
  const result: SiteItem[] = [];

  for (const base of defaultItems[kind]) {
    const row = bySlug.get(base.slug);
    bySlug.delete(base.slug);
    if (row?.hidden) continue;
    const data = { ...base.data };
    for (const [key, value] of Object.entries(row?.data ?? {})) {
      if (typeof value === "string" && value.trim().length > 0) data[key] = value;
    }
    result.push({ kind, slug: base.slug, data, isDefault: true });
  }

  const added = [...bySlug.values()]
    .filter((row) => !row.hidden)
    .sort((a, b) => a.position - b.position)
    .map((row) => ({ kind, slug: row.slug, data: { ...row.data }, isDefault: false }));

  const all = [...result, ...added];
  // Порядок, заданный кнопками «Выше/Ниже» в панели (служебная запись __order).
  if (!rows.some((row) => row.slug === ORDER_MARKER)) return all;
  const positions = new Map(rows.map((row) => [row.slug, row.position]));
  return all
    .map((item, index) => ({ item, pos: positions.get(item.slug) ?? index }))
    .sort((a, b) => a.pos - b.pos)
    .map(({ item }) => item);
}

export const ORDER_MARKER = "__order";

const ItemsContext = createContext<ItemOverride[]>([]);

export function ItemsProvider({
  overrides,
  children,
}: {
  overrides?: ItemOverride[];
  children: ReactNode;
}) {
  return <ItemsContext.Provider value={overrides ?? []}>{children}</ItemsContext.Provider>;
}

export function useItems(kind: ItemKind): SiteItem[] {
  return merge(kind, useContext(ItemsContext));
}

export type SiteVideo = { id: string; title: string; description?: string | undefined };

export function useVideos(): SiteVideo[] {
  return useItems("video")
    .map((item) => ({
      id: (item.data["videoId"] ?? "").trim(),
      title: item.data["title"] ?? "",
      description: item.data["description"] || undefined,
    }))
    .filter((video) => video.id.length > 0);
}

export type SitePressItem = {
  slug: string;
  outlet: string;
  title: string;
  date: string;
  quote: string;
  url?: string | undefined;
  data: Record<string, string>;
};

export function usePress(): SitePressItem[] {
  return useItems("press").map((item) => ({
    slug: item.slug,
    outlet: item.data["outlet"] ?? "",
    title: item.data["title"] ?? "",
    date: item.data["date"] ?? "",
    quote: item.data["quote"] ?? "",
    url: item.data["url"] || undefined,
    data: item.data,
  }));
}

export type SiteVideoEntry = { slug: string; title: string; videoId: string; data: Record<string, string> };

/** Транскрипции и импровизации из панели управления. */
export function useVideoEntries(kind: "transcription" | "improvisation"): SiteVideoEntry[] {
  return useItems(kind).map((item) => ({
    slug: item.slug,
    title: item.data["title"] ?? "",
    videoId: (item.data["videoId"] ?? "").trim(),
    data: item.data,
  }));
}

export type SitePublication = { title: string; source: string; year: string; data: Record<string, string> };

/** Хронология в биографии: title — дата, source — текст события, year — город. */
export function usePublications(): SitePublication[] {
  return useItems("publication").map((item) => ({
    title: item.data["title"] ?? "",
    source: item.data["source"] ?? "",
    year: item.data["year"] ?? "",
    data: item.data,
  }));
}

export type SiteWork = {
  slug: string;
  category: WorkCategoryId;
  title: string;
  titleEs?: string | undefined;
  titlePt?: string | undefined;
  year: string;
  duration: string;
  scoring: string;
  premiere: string;
  videoId?: string | undefined;
  description?: string | undefined;
  descriptionEs?: string | undefined;
  descriptionPt?: string | undefined;
  quote?: string | undefined;
  quoteEs?: string | undefined;
  quotePt?: string | undefined;
  quoteSource?: string | undefined;
  uploadDate?: string | undefined;
};

function toWork(item: SiteItem): SiteWork {
  const category = (item.data["category"] ?? "").trim() as WorkCategoryId;
  return {
    slug: item.slug,
    category: categoryOrder.includes(category) ? category : "chamber",
    title: item.data["title"] ?? "",
    year: item.data["year"] ?? "",
    duration: item.data["duration"] ?? "",
    titleEs: item.data["title_es"] || undefined,
    titlePt: item.data["title_pt"] || undefined,
    scoring: item.data["scoring"] ?? "",
    premiere: item.data["premiere"] ?? "",
    videoId: item.data["videoId"] || undefined,
    description: item.data["description"] || undefined,
    descriptionEs: item.data["description_es"] || undefined,
    descriptionPt: item.data["description_pt"] || undefined,
    quote: item.data["quote"] || undefined,
    quoteEs: item.data["quote_es"] || undefined,
    quotePt: item.data["quote_pt"] || undefined,
    quoteSource: item.data["quoteSource"] || undefined,
    uploadDate: item.data["uploadDate"] || undefined,
  };
}

/** Сочинения с учётом изменений из панели (для загрузчиков маршрутов). */
export function worksFrom(overrides: ItemOverride[]): SiteWork[] {
  return merge("work", overrides).map(toWork);
}

export function workTitle(work: SiteWork, lang: string): string {
  const translation = lang === "es" ? work.titleEs : lang === "pt" ? work.titlePt : undefined;
  return translation?.trim() || work.title;
}

export function useWorks(): SiteWork[] {
  const { lang } = useLanguage();
  return useItems("work").map(toWork).map((work) => ({ ...work, title: workTitle(work, lang) }));
}

export function useWorkGroups(): { id: WorkCategoryId; works: SiteWork[] }[] {
  const works = useWorks();
  return categoryOrder.map((id) => ({ id, works: works.filter((work) => work.category === id) }));
}

/** Простой адрес записи из названия. */
export function makeItemSlug(prefix: string, title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug.length > 2 ? `${prefix}-${slug}`.slice(0, 80) : `${prefix}-${Date.now()}`;
}

export type SitePoem = { slug: string; lang: string; title: string; text: string };

export function usePoems(lang: string): SitePoem[] {
  return useItems("poem")
    .map((item) => ({
      slug: item.slug,
      lang: (item.data["lang"] ?? "").trim(),
      title: item.data["title"] ?? "",
      text: item.data["text"] ?? "",
    }))
    .filter((poem) => poem.lang === lang);
}

export type SitePhoto = { slug: string; caption: string; imageUrl: string; ratio: string; isDefault: boolean };

export function usePhotos(): SitePhoto[] {
  return useItems("photo").map((item) => ({
    slug: item.slug,
    caption: item.data["caption"] ?? "",
    imageUrl: item.data["imageUrl"] ?? "",
    ratio: item.data["ratio"] || "aspect-[4/3]",
    isDefault: item.isDefault,
  }));
}

export type SiteSocial = { slug: string; network: string; label: string; url: string };

/** Ссылки соцсетей (меню, подвал, страница контактов). */
export function useSocialLinks(): SiteSocial[] {
  return useItems("social")
    .map((item) => ({
      slug: item.slug,
      network: (item.data["network"] ?? "").trim().toLowerCase(),
      label: item.data["label"] ?? "",
      url: item.data["url"] ?? "",
    }))
    .filter((social) => social.url.length > 0);
}

export type SiteContact = { slug: string; email: string; label: string };

/** Почтовые адреса на странице контактов и в подвале. */
export function useContacts(): SiteContact[] {
  return useItems("contact")
    .map((item) => ({ slug: item.slug, email: item.data["email"] ?? "", label: item.data["label"] ?? "" }))
    .filter((contact) => contact.email.length > 0);
}
