import { Link, createFileRoute, notFound } from "@tanstack/react-router";

import { PageShell } from "@/components/site/PageShell";
import { Reveal } from "@/components/site/Reveal";
import { localized, usePress, merge, type ItemOverride } from "@/lib/site-items";
import { useLanguage } from "@/lib/i18n";
import { useSiteImage } from "@/lib/site-images";
import { ARTIST, breadcrumbs, langFromMatches, pageSeo, personLd, rootLoaderData, seoHead } from "@/lib/seo";

export const Route = createFileRoute("/press/$slug")({
  head: ({ matches, params }) => {
    const lang = langFromMatches(matches);
    const root = rootLoaderData<{ items: ItemOverride[] }>(matches);
    const item = merge("press", root?.items ?? []).find((entry) => entry.slug === params.slug);
    const path = `/press/${params.slug}`;
    if (!item) return seoHead({ path, lang, title: `Press — ${ARTIST}`, description: "", noindex: true });
    const title = item.data["title"] ?? "";
    const outlet = item.data["outlet"] ?? "";
    const description = (localized(item.data, "quote", lang) || localized(item.data, "body", lang)).slice(0, 155);
    return seoHead({
      path,
      lang,
      type: "article",
      title: `${title}${outlet ? ` — ${outlet}` : ""} — ${ARTIST}`,
      description: description || `${title} — ${outlet}`,
      jsonLd: [
        {
          "@type": "Article",
          headline: title,
          about: personLd,
          ...(outlet ? { publisher: { "@type": "Organization", name: outlet } } : {}),
          ...(item.data["url"] ? { isBasedOn: item.data["url"] } : {}),
        },
        breadcrumbs(lang, [
          { name: ARTIST, path: "/" },
          { name: pageSeo.press.title[lang].split(" — ")[0] ?? "Press", path: "/press" },
          { name: title, path },
        ]),
      ],
    });
  },
  component: PressArticlePage,
});

function PressArticlePage() {
  const { slug } = Route.useParams();
  const { t, lang } = useLanguage();
  const stage = useSiteImage("stage");
  const item = usePress().find((entry) => entry.slug === slug);
  if (!item) throw notFound();

  const quote = localized(item.data, "quote", lang);
  const body = localized(item.data, "body", lang);

  return (
    <PageShell title={item.title} lead={[item.outlet, item.date].filter(Boolean).join(" · ")} image={stage}>
      <article className="mx-auto max-w-[1000px] px-5 py-20 md:px-10 lg:py-28">
        <Reveal>
          <Link to="/press" className="line-link text-lg text-petrol md:text-xl">
            {t("pressBack")}
          </Link>
        </Reveal>
        {quote ? (
          <Reveal>
            <blockquote className="mt-12 border-l-2 border-brass/70 pl-6 text-xl italic leading-relaxed text-muted-foreground md:text-2xl">
              {quote}
            </blockquote>
          </Reveal>
        ) : null}
        {body ? (
          <Reveal>
            <div className="mt-12 whitespace-pre-line text-lg leading-relaxed md:text-xl">{body}</div>
          </Reveal>
        ) : null}
        {item.url ? (
          <Reveal>
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="mt-12 inline-block break-all text-lg text-petrol underline underline-offset-4 hover:text-brass md:text-xl"
            >
              {t("pressSourceLink")}: {item.url}
            </a>
          </Reveal>
        ) : null}
      </article>
    </PageShell>
  );
}
