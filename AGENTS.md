<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Reuse PageShell's Placeholder for ruled introductory prose; it keeps full-width text and the gold paragraph line consistent across sections.
- Gallery lightbox figures center their image separately from caption width; long editable captions must never shift the photo.
- Keep work category order in site-data and reuse it for grouping and category validation so new categories remain selectable and visible consistently.
- Resolve translated work titles through site-items' workTitle helper for detail pages and useWorks for lists/search; retain the original slug so switching language never changes the work address.
- SEO language versions use the `?lang=es|pt` search param (English has none); build page head tags through src/lib/seo.ts `pageHead`/`seoHead` so canonical, hreflang and og tags stay consistent. Why: each language needs its own crawlable URL without changing page slugs.
- /sitemap.xml lists static public paths explicitly plus panel records (concerts, works, transcriptions, press); add new public routes to STATIC_PATHS. Why: admin pages must stay out of the sitemap.
