# SEO and search-answer improvements

Implemented November 7, 2026 for formadpb.com.

## Changes

- Preserve the permanent www-to-non-www redirect and existing canonical URLs.
- Give each service a concise, specific search title and description; align Open Graph and Twitter metadata with each page rather than the homepage.
- Clarify San Jose service headings and the services hub heading.
- Expand the four existing service pages with practical scope guidance and relevant questions. No invented prices, construction durations, reviews or completed projects.
- Publish `/remodeling-planning-guide` with scope, proposal, permit, materials and consultation checklists, linked to services and official public resources.
- Add the guide to navigation, footer and sitemap; link city cards to the matching service-area section rather than generating repetitive city pages.
- Preserve existing service/FAQ structured data and clarify service identity/provider references. The guide has WebPage and BreadcrumbList markup. Markup does not guarantee search features or AI citations.
- Replace internal navigation anchors with framework Links. Public URLs and crawlable rendered links remain intact.

## Validation

- `npm run lint`
- `npm run build`
- `npx tsc --noEmit`
- `node tests/seo-http.mjs http://127.0.0.1:3100` against a local production server
- `python tests/seo-crawl.py http://127.0.0.1:3100` (or the production origin)
- Existing mocked consultation unit and DOM tests. No live inquiries sent.

## Measurement and remaining work

No Search Console performance dataset was available during implementation. There is no verified clicks, impressions, CTR or position baseline in this change. Compare equivalent periods after recrawling, separating branded and non-branded queries and checking individual service pages. A title change is a hypothesis, not a promise of higher CTR; search engines can rewrite snippets.

The published site contains conflicting 323 and 408 phone numbers. No number was changed without owner clarification. Confirm the current number before standardizing site content, schema and business profiles.

External authority requires genuine business evidence: authorized profile updates, real project examples and authentic customer reviews. This change does not buy links, create external listings, submit reviews or guarantee Google/AI placement.


## November 10, 2026 follow-up

### Implemented

- Put the San Jose remodeling topic first in the homepage title and visible H1 while preserving the existing design and inquiry flow.
- Add substantial kitchen and bathroom scope guidance: layout choices, coordinated selections, wet-area preparation, daily access and consultation checklists. These are planning considerations, not prices, duration promises or permit determinations.
- Link the kitchen and bathroom guidance to the existing official City of San Jose Building Division resource.
- Add service-page contents links to scope, planning, proposal preparation and questions. Keep the same ten indexable URLs; do not create repetitive city landing pages.
- Add explicit WebPage/CollectionPage identities connected to the website, business and services, with visible breadcrumbs on the service and area hubs.
- Centralize safe JSON-LD serialization and test that escaping closing script tags preserves the actual structured-data values.
- Match the gallery side-image responsive sizes to their smaller display columns, avoiding unnecessarily wide image requests. No measured Core Web Vitals improvement is claimed.
- Provide one keyboard skip link and a matching main-content target on all ten public pages.
- Expand SEO regression coverage for unique metadata, indexability, page/service relationships, keyboard targets, detailed content and true noindex 404s.

### Verified locally

- Production Next.js build, TypeScript check and ESLint.
- 39 unit tests covering structured data and existing consultation validation, diagnostics and sending adapter behavior.
- Mocked form DOM regressions covering repeat clicks, retained answers, navigation, explicit retries, unavailable/malformed outcomes and lead-event behavior.
- All ten sitemap URLs; 357 internal links and fragments; one H1, canonical URL and unique title/description per page; social metadata alignment; robots/sitemap; permanent www redirects preserving paths/queries; unknown routes return 404 and noindex.
- No external inquiry or live email sent. No phone, address, license, claims, payment, tracking configuration or delivery-provider settings changed.

### Verification limits and remaining priorities

Local Chromium launch is blocked by runtime socket restrictions. The included optional `tests/seo-ui.mjs` has not passed locally; do not report a browser or visual QA pass without a separate completed check. Rich Results Test and Search Console recrawling are separate from JSON syntax/entity regression tests. Schema cannot guarantee a rich result, ranking or AI citation.

The 323/408 phone discrepancy was resolved in the November 19 update: the confirmed public phone is (323) 975-5574. Obtain current Search Console and analytics data before reporting traffic gains, search positions or conversion changes. Genuine project examples, permitted client testimonials and authorized business-profile updates remain external follow-up work.


## November 24, 2026: technical SEO, service, city and guide pages

### Implemented

- www to non-www redirect now returns 301 (was 308). `/services/roofing` 301s to `/services`.
- Self-referencing canonical on every page; `/privacy-policy` and `/terms-of-use` are `noindex, follow` and removed from the sitemap.
- Sitewide `GeneralContractor` + `WebSite` JSON-LD in `<head>` from `app/business.ts` (single source for name, address, phone, license).
- Service pages rebuilt with 1,200+ words each; `/services/home-additions` added.
- `/service-areas/[city]` for all eight cities; `/guides` with five articles; planning guide expanded.
- Custom 404 with service links. Images converted to WebP with explicit dimensions.

### Owner TODOs (search the code for `TODO(owner)`)

- `app/business.ts`: local phone number, Google Business Profile URL, business hours, map pin, rating and review count.
- `app/proof.ts`: real reviews and real projects (photos, city, scope). Sections stay hidden while empty.
- `app/service-content.ts` and `app/guide-content.ts`: price ranges; review timeline ranges.
- `app/city-content.ts`: confirm permit office details; replace "projects that suit" with real demand by city.
- `next.config.ts`: confirm roofing is not offered.

### Validation

- `node --import ./node_modules/tsx/dist/loader.mjs --test tests/*.test.ts`
- `npm run build && npx next start -p 3100`, then `node tests/seo-http.mjs http://127.0.0.1:3100 --report` and `python3 tests/seo-crawl.py http://127.0.0.1:3100`


## November 28, 2026: SEO report follow-up

Most of the report's schema items (sitewide `GeneralContractor`, `FAQPage`, `BreadcrumbList`, `VideoObject`) were already live from the November 24 change. This update closes the remaining gaps that can be closed in code.

### Implemented

- One primary CTA wording, "Book a free consultation", in the hero, header, mobile menu and footer. The header hides its three secondary links up to 1340px (was 1240px) so the longer button fits on one row.
- Homepage title `Home Remodeling Contractor San Jose | Design-Build | FORMA` and a shorter description that matches the page.
- Service meta descriptions carry the CTA inside the first 120 characters. Homepage and service pages have their own Open Graph description; search and Twitter keep the meta description.
- Homepage service thumbnails have descriptive alt text. Inspiration photos describe the photo first and are still labeled as inspiration.
- The homepage and San Jose page show the full office address, Unit 1707 included.
- Triangle linking: each service page links to all eight city pages, to San Jose from its copy and to every guide for that service; each city page links to all guides; each guide links to all eight city pages.
- City pages: a three-question local FAQ built from that city's own permit office and neighborhood content, with matching `FAQPage` markup. A project gallery and client quote appear only where a real one exists for that city (San Jose today).
- Service page H2s for timeline, permits, cost and materials are phrased as the questions people search.
- Guides show a visible author and published/updated dates that match the `Article` markup.
- The business node carries `hasOfferCatalog` sitewide (moved from a homepage-only node).

### Second pass, same day

- Two new guides: `/guides/remodeling-permits-south-bay-cities` and `/guides/eichler-remodeling-south-bay`. Both are written from the city facts already published in `app/city-content.ts` and are hedged the same way. TODO(owner): review both for accuracy.
- The testimonial video has a visible transcript under the player, also published in `VideoObject`. It is a machine transcription, lightly edited. TODO(owner): check it against the video, names included.
- A city page whose city has a completed project uses a real project photo in its hero (San Jose today).
- The homepage links to every guide.
- The sitemap carries `lastmod` for every page (`contentUpdated` in `app/sitemap.ts`; update it when service, city or hub pages change).
- `/llms.txt` summarizes the business, services, cities and guides for AI assistants.

Lighthouse was not run in this environment. A local check of the mobile homepage showed no layout shift; field Core Web Vitals should be read from Search Console or PageSpeed Insights after deployment.

### Still needs the owner

- Dollar price ranges for service pages and cost guides (`priceRange` in `app/service-content.ts` and `app/guide-content.ts`).
- A project and a review from each of the seven other cities; fuller case studies with scope, duration and budget (`app/proof.ts`).
- Google Business Profile URL and business hours (`app/business.ts`).
