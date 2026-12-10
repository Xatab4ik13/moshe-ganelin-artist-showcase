import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { PageShell, Placeholder } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { useConcert } from "@/lib/site-concerts";
import { localized } from "@/lib/site-items";
import { useLanguage } from "@/lib/i18n";
import { useSiteImage } from "@/lib/site-images";
import { ARTIST, breadcrumbs, langFromMatches, langUrl, pageSeo, personLd, rootLoaderData, seoHead } from "@/lib/seo";
import { mergeConcerts, type ConcertOverride } from "@/lib/site-concerts";

export const Route = createFileRoute("/concerts/$slug")({
  head: ({ matches, params }) => {
    const lang = langFromMatches(matches);
    const root = rootLoaderData<{ concerts: ConcertOverride[] }>(matches);
    const concert = mergeConcerts(root?.concerts ?? []).all.find((item) => item.slug === params.slug);
    const path = `/concerts/${params.slug}`;
    if (!concert) return seoHead({ path, lang, title: `Concert — ${ARTIST}`, description: "", noindex: true });
    const text = { ...concert.extra, description: concert.description ?? "" };
    const when = `${concert.day} ${concert.month} ${concert.year}`;
    const description =
      localized(text, "description", lang).slice(0, 155) || `${concert.title}: ${when}, ${concert.venue}, ${concert.city}.`;
    const date = new Date(`${concert.month} ${concert.day}, ${concert.year}`);
    return seoHead({
      path,
      lang,
      type: "article",
      title: `${concert.title} — ${concert.city}, ${when} — ${ARTIST}`,
      description,
      image: concert.image,
      jsonLd: [
        {
          "@type": "MusicEvent",
          name: concert.title,
          ...(Number.isNaN(date.getTime()) ? {} : { startDate: date.toISOString().slice(0, 10) }),
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          location: { "@type": "Place", name: concert.venue, address: concert.city },
          performer: personLd,
          url: langUrl(path, lang),
          ...((concert.extra["ticketsUrl"] ?? "").trim()
            ? { offers: { "@type": "Offer", url: (concert.extra["ticketsUrl"] ?? "").trim() } }
            : {}),
        },
        breadcrumbs(lang, [
          { name: ARTIST, path: "/" },
          { name: pageSeo.concerts.title[lang].split(" — ")[0] ?? "Concerts", path: "/concerts" },
          { name: concert.title, path },
        ]),
      ],
    });
  },
  component: ConcertPage,
});

function ConcertPage() {
  const { slug } = Route.useParams();
  const { t, lang } = useLanguage();
  const cathedral = useSiteImage("venueCathedral");
  const concert = useConcert(slug);

  if (!concert) throw notFound();
  const text = { ...concert.extra, description: concert.description ?? "" };
  const description = localized(text, "description", lang);
  const programme = localized(text, "programme", lang);
  const tickets = localized(text, "tickets", lang);
  const ticketsUrl = (concert.extra["ticketsUrl"] ?? "").trim();

  return (
    <PageShell
      title={concert.title}
      lead={`${concert.day} ${concert.month} ${concert.year} — ${concert.city}, ${concert.venue}`}
      image={concert.image || cathedral}
    >
      <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 lg:px-16 lg:py-28">
        <Reveal>
          <Link to="/concerts" className="line-link text-lg text-petrol md:text-xl">
            {t("concertBack")}
          </Link>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_22rem]">
          <div>
            <Reveal>
              <h2 className="font-display text-3xl leading-tight md:text-5xl">{t("concertAbout")}</h2>
              <div className="mt-6 max-w-3xl whitespace-pre-line">
                <Placeholder>{description || t("concertDetailsText")}</Placeholder>
              </div>
            </Reveal>

            <Reveal>
              <h3 className="mt-14 font-display text-2xl leading-tight md:text-4xl">{t("concertProgram")}</h3>
              <p className="mt-5 max-w-3xl whitespace-pre-line text-lg leading-relaxed text-muted-foreground md:text-xl">
                {programme || t("programNote")}
              </p>
            </Reveal>

            <Reveal>
              <h3 className="mt-14 font-display text-2xl leading-tight md:text-4xl">{t("concertVideo")}</h3>
              <div className="mt-6 aspect-video w-full max-w-3xl overflow-hidden border border-border">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${concert.videoId ?? "WBZdF8B2wpU"}`}
                  title={concert.title}
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </Reveal>
          </div>

          <aside className="space-y-6 border border-border bg-card p-7 lg:self-start">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-petrol">{t("concertWhen")}</p>
              <p className="mt-2 font-display text-2xl md:text-3xl">
                {concert.day} {concert.month} {concert.year}
              </p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-petrol">{t("concertWhere")}</p>
              <p className="mt-2 text-lg md:text-xl">{concert.city}, {concert.venue}</p>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-petrol">{t("concertTickets")}</p>
              <p className="mt-2 whitespace-pre-line text-lg text-muted-foreground md:text-xl">{tickets || t("blockNote")}</p>
              {ticketsUrl ? (
                <a
                  href={ticketsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block break-all text-lg text-petrol underline underline-offset-4 hover:text-brass md:text-xl"
                >
                  {t("concertTickets")}
                </a>
              ) : null}
            </div>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
