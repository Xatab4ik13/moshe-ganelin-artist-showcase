import { Link, createFileRoute, notFound } from "@tanstack/react-router";


import { PageShell, Placeholder } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { getItemOverrides } from "@/lib/items.functions";
import { worksFrom, workTitle } from "@/lib/site-items";
import { useLanguage } from "@/lib/i18n";
import { ARTIST, breadcrumbs, langFromMatches, pageSeo, personLd, seoHead, videoLd } from "@/lib/seo";

export const Route = createFileRoute("/music/works/$slug")({
  loader: async ({ params }) => {
    const overrides = await getItemOverrides();
    const work = worksFrom(overrides).find((item) => item.slug === params.slug);
    if (!work) throw notFound();
    return { work };
  },
  head: ({ loaderData, matches, params }) => {
    const lang = langFromMatches(matches);
    const path = `/music/works/${params.slug}`;
    if (!loaderData) return seoHead({ path, lang, title: `Not found — ${ARTIST}`, description: "", noindex: true });
    const work = loaderData.work;
    const name = workTitle(work, lang);
    const descriptionText = lang === "es" ? work.descriptionEs : lang === "pt" ? work.descriptionPt : undefined;
    const description =
      (descriptionText || work.description || "").slice(0, 155) ||
      `${name}${work.year ? ` (${work.year})` : ""}${work.scoring ? `, ${work.scoring}` : ""} — ${ARTIST}.`;
    return seoHead({
      path,
      lang,
      type: "article",
      title: `${name}${work.year ? ` (${work.year})` : ""} — ${ARTIST}`,
      description,
      ...(work.videoId ? { image: `https://i.ytimg.com/vi/${work.videoId}/hqdefault.jpg` } : {}),
      jsonLd: [
        {
          "@type": "MusicComposition",
          name,
          composer: personLd,
          ...(work.year ? { dateCreated: work.year } : {}),
          ...(work.scoring ? { musicalInstrument: work.scoring } : {}),
        },
        ...(work.videoId ? [videoLd(work.videoId, name, description, loaderData.work.uploadDate)] : []),
        breadcrumbs(lang, [
          { name: ARTIST, path: "/" },
          { name: pageSeo.music.title[lang].split(" — ")[0] ?? "Compositions", path: "/music" },
          { name, path },
        ]),
      ],
    });
  },
  notFoundComponent: WorkNotFound,
  component: WorkPage,
});

function WorkNotFound() {
  const { t } = useLanguage();
  return (
    <PageShell title="—" lead={t("searchNoResults")}>
      <div className="mx-auto max-w-[1400px] px-5 pb-24 md:px-10 lg:px-16">
        <Link to="/music" className="line-link text-petrol">
          {t("workBack")}
        </Link>
      </div>
    </PageShell>
  );
}

function WorkPage() {
  const { t, lang } = useLanguage();
  const { work: baseWork } = Route.useLoaderData();
  const localized =
    (lang === "es" ? baseWork.descriptionEs : lang === "pt" ? baseWork.descriptionPt : undefined) ||
    baseWork.description;
  const quote =
    (lang === "es" ? baseWork.quoteEs : lang === "pt" ? baseWork.quotePt : undefined) || baseWork.quote;
  const work = { ...baseWork, title: workTitle(baseWork, lang), description: localized };

  return (
    <PageShell title={work.title} lead={`${work.year} · ${work.duration}`}>
      <div className="mx-auto max-w-[1400px] px-5 pb-28 md:px-10 lg:px-16">
        <div className="grid gap-16 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            <Reveal>
              <h2 className="font-display text-2xl uppercase tracking-[0.14em] text-petrol md:text-3xl">{t("workAbout")}</h2>
              <div className="mt-6 space-y-5">
                {work.description ? (
                  <div className="whitespace-pre-line"><Placeholder>{work.description}</Placeholder></div>
                ) : (
                  <>
                    <Placeholder>{t("sectionDescription")}</Placeholder>
                    <Placeholder>{t("blockNote")}</Placeholder>
                  </>
                )}
              </div>
            </Reveal>

            {quote ? (
            <Reveal>
              <h2 className="mt-20 font-display text-2xl uppercase tracking-[0.14em] text-petrol md:text-3xl">{t("workQuotes")}</h2>
              <blockquote className="mt-6 border-l-2 border-brass/70 pl-6 text-lg italic leading-relaxed text-muted-foreground md:text-xl">
                <span className="whitespace-pre-line">{quote}</span>
                {work.quoteSource ? (
                  <footer className="mt-4 text-sm not-italic uppercase tracking-[0.28em]">{work.quoteSource}</footer>
                ) : null}
              </blockquote>
            </Reveal>
            ) : null}

            {work.videoId ? (
              <Reveal>
                <h2 className="mt-20 font-display text-2xl uppercase tracking-[0.14em] text-petrol md:text-3xl">{t("workVideo")}</h2>
                <div className="mt-6 aspect-video w-full overflow-hidden border border-border bg-card">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${work.videoId}`}
                    title={work.title}
                    loading="lazy"
                    allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              </Reveal>
            ) : null}
          </div>

          <aside>
            <Reveal>
              <h2 className="font-display text-2xl uppercase tracking-[0.14em] text-petrol">{t("workDetails")}</h2>
              
              <dl className="mt-8 space-y-6 text-lg md:text-xl">
                <div>
                  <dt className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{t("workDuration")}</dt>
                  <dd className="mt-1 font-body text-2xl">{work.duration}</dd>
                </div>
                <div>
                  <dt className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{t("workScoring")}</dt>
                  <dd className="mt-1 font-deco text-2xl">{work.scoring}</dd>
                </div>
                <div>
                  <dt className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{t("workPremiere")}</dt>
                  <dd className="mt-1 font-deco text-2xl">{work.premiere}</dd>
                </div>
              </dl>

              <Link to="/music" className="line-link mt-12 inline-block text-petrol">
                {t("workBack")}
              </Link>
            </Reveal>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
