/** Мета-теги, hreflang и разметка schema.org для публичных страниц. */
export const SITE_URL = "https://moshearielganelin.com";
export const ARTIST = "Moshe Ariel Ganelin";

export type SeoLang = "en" | "es" | "pt";
export const seoLangs: SeoLang[] = ["en", "es", "pt"];

export function parseLang(value: unknown): SeoLang {
  return value === "es" || value === "pt" ? value : "en";
}

/** Языковая версия читается из ?lang=; у английской приставки нет. */
export function langFromMatches(matches: readonly { search?: unknown }[]): SeoLang {
  for (const match of matches) {
    const search = match.search as Record<string, unknown> | undefined;
    if (search && search["lang"] !== undefined) return parseLang(search["lang"]);
  }
  return "en";
}

export function langUrl(path: string, lang: SeoLang): string {
  return lang === "en" ? `${SITE_URL}${path}` : `${SITE_URL}${path}?lang=${lang}`;
}

export function absoluteImage(src: string | undefined): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//.test(src)) return src;
  return src.startsWith("/") ? `${SITE_URL}${src}` : undefined;
}

const locales: Record<SeoLang, string> = { en: "en_US", es: "es_ES", pt: "pt_BR" };

type L = Record<SeoLang, string>;
export type PageKey =
  | "home" | "about" | "concerts" | "contacts" | "gallery" | "music" | "musicConcerts"
  | "improvisations" | "transcriptions" | "poetry" | "press";

export const pageSeo: Record<PageKey, { title: L; description: L }> = {
  home: {
    title: {
      en: "Moshe Ariel Ganelin — composer, organist and pianist",
      es: "Moshe Ariel Ganelin — compositor, organista y pianista",
      pt: "Moshe Ariel Ganelin — compositor, organista e pianista",
    },
    description: {
      en: "Official website of Moshe Ariel Ganelin: organ and piano concerts, compositions, transcriptions, improvisations, poetry and videos.",
      es: "Sitio oficial de Moshe Ariel Ganelin: conciertos de órgano y piano, obras, transcripciones, improvisaciones, poesía y vídeos.",
      pt: "Site oficial de Moshe Ariel Ganelin: concertos de órgão e piano, obras, transcrições, improvisações, poesia e vídeos.",
    },
  },
  about: {
    title: {
      en: "Biography — Moshe Ariel Ganelin, organist and composer",
      es: "Biografía — Moshe Ariel Ganelin, organista y compositor",
      pt: "Biografia — Moshe Ariel Ganelin, organista e compositor",
    },
    description: {
      en: "Biography and chronology of Moshe Ariel Ganelin: composer, concert organist and pianist.",
      es: "Biografía y cronología de Moshe Ariel Ganelin: compositor, organista de concierto y pianista.",
      pt: "Biografia e cronologia de Moshe Ariel Ganelin: compositor, organista de concerto e pianista.",
    },
  },
  concerts: {
    title: {
      en: "Concerts — Moshe Ariel Ganelin, organ recitals",
      es: "Conciertos — Moshe Ariel Ganelin, recitales de órgano",
      pt: "Concertos — Moshe Ariel Ganelin, recitais de órgão",
    },
    description: {
      en: "Upcoming organ and piano concerts by Moshe Ariel Ganelin and an archive of past performances.",
      es: "Próximos conciertos de órgano y piano de Moshe Ariel Ganelin y archivo de actuaciones anteriores.",
      pt: "Próximos concertos de órgão e piano de Moshe Ariel Ganelin e arquivo de apresentações anteriores.",
    },
  },
  contacts: {
    title: {
      en: "Contact and booking — Moshe Ariel Ganelin",
      es: "Contacto y contratación — Moshe Ariel Ganelin",
      pt: "Contato e contratação — Moshe Ariel Ganelin",
    },
    description: {
      en: "Book an organ or piano concert with Moshe Ariel Ganelin: contacts for organisers, festivals, churches and press.",
      es: "Contrate un concierto de órgano o piano con Moshe Ariel Ganelin: contacto para organizadores, festivales, iglesias y prensa.",
      pt: "Contrate um concerto de órgão ou piano com Moshe Ariel Ganelin: contato para organizadores, festivais, igrejas e imprensa.",
    },
  },
  gallery: {
    title: { en: "Gallery — Moshe Ariel Ganelin", es: "Galería — Moshe Ariel Ganelin", pt: "Galeria — Moshe Ariel Ganelin" },
    description: {
      en: "Photographs of Moshe Ariel Ganelin: concerts, organs and concert halls.",
      es: "Fotografías de Moshe Ariel Ganelin: conciertos, órganos y salas de concierto.",
      pt: "Fotografias de Moshe Ariel Ganelin: concertos, órgãos e salas de concerto.",
    },
  },
  music: {
    title: {
      en: "Compositions — Moshe Ariel Ganelin, list of works",
      es: "Obras — Moshe Ariel Ganelin, catálogo de composiciones",
      pt: "Obras — Moshe Ariel Ganelin, catálogo de composições",
    },
    description: {
      en: "List of works by composer Moshe Ariel Ganelin: symphonic, organ, piano, vocal, choir and chamber music.",
      es: "Catálogo del compositor Moshe Ariel Ganelin: música sinfónica, para órgano, piano, vocal, coral y de cámara.",
      pt: "Catálogo do compositor Moshe Ariel Ganelin: música sinfônica, para órgão, piano, vocal, coral e de câmara.",
    },
  },
  musicConcerts: {
    title: {
      en: "Concert videos — Moshe Ariel Ganelin",
      es: "Vídeos de conciertos — Moshe Ariel Ganelin",
      pt: "Vídeos de concertos — Moshe Ariel Ganelin",
    },
    description: {
      en: "Watch organ and piano concert recordings by Moshe Ariel Ganelin.",
      es: "Vea grabaciones de conciertos de órgano y piano de Moshe Ariel Ganelin.",
      pt: "Assista a gravações de concertos de órgão e piano de Moshe Ariel Ganelin.",
    },
  },
  improvisations: {
    title: {
      en: "Organ improvisations — Moshe Ariel Ganelin",
      es: "Improvisaciones al órgano — Moshe Ariel Ganelin",
      pt: "Improvisações ao órgão — Moshe Ariel Ganelin",
    },
    description: {
      en: "Videos of organ and piano improvisations by Moshe Ariel Ganelin.",
      es: "Vídeos de improvisaciones al órgano y al piano de Moshe Ariel Ganelin.",
      pt: "Vídeos de improvisações ao órgão e ao piano de Moshe Ariel Ganelin.",
    },
  },
  transcriptions: {
    title: {
      en: "Organ transcriptions — Moshe Ariel Ganelin",
      es: "Transcripciones para órgano — Moshe Ariel Ganelin",
      pt: "Transcrições para órgão — Moshe Ariel Ganelin",
    },
    description: {
      en: "Transcriptions for organ and piano by Moshe Ariel Ganelin, with performance videos.",
      es: "Transcripciones para órgano y piano de Moshe Ariel Ganelin, con vídeos de interpretación.",
      pt: "Transcrições para órgão e piano de Moshe Ariel Ganelin, com vídeos de interpretação.",
    },
  },
  poetry: {
    title: {
      en: "Ganelin's poetry — Moshe Ariel Ganelin",
      es: "Poesía de Ganelin — Moshe Ariel Ganelin",
      pt: "Poesia de Ganelin — Moshe Ariel Ganelin",
    },
    description: {
      en: "Poems by Moshe Ariel Ganelin in Russian, English, Spanish and Portuguese.",
      es: "Poemas de Moshe Ariel Ganelin en ruso, inglés, español y portugués.",
      pt: "Poemas de Moshe Ariel Ganelin em russo, inglês, espanhol e português.",
    },
  },
  press: {
    title: { en: "Press — Moshe Ariel Ganelin", es: "Prensa — Moshe Ariel Ganelin", pt: "Imprensa — Moshe Ariel Ganelin" },
    description: {
      en: "Reviews, articles and interviews about organist and composer Moshe Ariel Ganelin.",
      es: "Críticas, artículos y entrevistas sobre el organista y compositor Moshe Ariel Ganelin.",
      pt: "Críticas, artigos e entrevistas sobre o organista e compositor Moshe Ariel Ganelin.",
    },
  },
};

type HeadInput = {
  path: string;
  lang: SeoLang;
  title: string;
  description: string;
  image?: string | undefined;
  type?: string;
  jsonLd?: object[];
  noindex?: boolean;
};

export function seoHead(input: HeadInput) {
  const url = langUrl(input.path, input.lang);
  const image = absoluteImage(input.image ?? "/media/hero-poster.jpg");
  const meta: Record<string, string>[] = [
    { title: input.title },
    { name: "description", content: input.description },
    { property: "og:title", content: input.title },
    { property: "og:description", content: input.description },
    { property: "og:type", content: input.type ?? "website" },
    { property: "og:url", content: url },
    { property: "og:locale", content: locales[input.lang] },
    { name: "twitter:title", content: input.title },
    { name: "twitter:description", content: input.description },
  ];
  if (image) {
    meta.push({ property: "og:image", content: image }, { name: "twitter:image", content: image });
  }
  if (input.noindex) meta.push({ name: "robots", content: "noindex" });
  const links = input.noindex
    ? []
    : [
        { rel: "canonical", href: url },
        ...seoLangs.map((lang) => ({ rel: "alternate", hrefLang: lang, href: langUrl(input.path, lang) })),
        { rel: "alternate", hrefLang: "x-default", href: langUrl(input.path, "en") },
      ];
  const scripts = (input.jsonLd ?? []).map((data) => ({
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...data }),
  }));
  return { meta, links, scripts };
}

export function pageHead(key: PageKey, path: string, lang: SeoLang, extra: Partial<HeadInput> = {}) {
  const page = pageSeo[key];
  return seoHead({ path, lang, title: page.title[lang], description: page.description[lang], ...extra });
}

export function breadcrumbs(lang: SeoLang, items: { name: string; path: string }[]): object {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: langUrl(item.path, lang),
    })),
  };
}

export const personLd = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: ARTIST,
  url: SITE_URL,
  jobTitle: ["Composer", "Organist", "Pianist"],
  sameAs: ["https://www.youtube.com/@mosheganelin"],
};

export function videoLd(videoId: string, name: string, description: string, uploadDate?: string): object {
  const date = (uploadDate ?? "").trim();
  return {
    ...(/^\d{4}-\d{2}-\d{2}$/.test(date) ? { uploadDate: date } : {}),
    "@type": "VideoObject",
    name,
    description: description || name,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    contentUrl: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

/** Данные корневого загрузчика (тексты, концерты, записи) для head() дочерних страниц. */
export function rootLoaderData<T>(matches: readonly { routeId?: unknown; loaderData?: unknown }[]): T | undefined {
  return matches.find((match) => match.routeId === "__root__")?.loaderData as T | undefined;
}

/** Дата начала концерта для schema.org: точная дата из панели, иначе из полей день/месяц/год; время — если указано. */
export function concertStartDate(c: { day: string; month: string; year: string; extra: Record<string, string> }): string | undefined {
  const iso = (c.extra["isoDate"] ?? "").trim();
  let date = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : "";
  if (!date) {
    const parsed = new Date(`${c.month} ${c.day}, ${c.year} 12:00 UTC`);
    if (Number.isNaN(parsed.getTime())) return undefined;
    date = parsed.toISOString().slice(0, 10);
  }
  const time = (c.extra["startTime"] ?? "").trim();
  return /^\d{1,2}:\d{2}$/.test(time) ? `${date}T${time.padStart(5, "0")}` : date;
}

/** VideoObject для каждой записи с кодом YouTube (списки видео). */
export function videoListLd(items: { data: Record<string, string> }[], lang: SeoLang): object[] {
  return items
    .filter((item) => (item.data["videoId"] ?? "").trim())
    .map((item) => {
      const desc = lang === "en" ? "" : (item.data[`description_${lang}`] ?? "").trim();
      return videoLd(
        (item.data["videoId"] ?? "").trim(),
        item.data["title"] ?? "",
        desc || (item.data["description"] ?? ""),
        item.data["uploadDate"],
      );
    });
}
