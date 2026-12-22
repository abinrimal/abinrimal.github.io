---
layout: case-study
title: "CourseStream for Australian RTO"
description: "Case study: CourseStream for Australian RTO, a published WordPress plugin connecting WordPress to RTO student management systems through their Open API, built end to end by Abin Rimal."
eyebrow: "Selected project · WordPress plugin · API integration"
standfirst: "A published WordPress plugin that connects WordPress sites to Australian RTO student management systems through their Open API, so course information can be displayed and kept current through shortcodes instead of manual page edits."
cover_image: /assets/images/blog/engineering-coursestream/cover.png
cover_alt: "CourseStream for Australian RTO banner — Open API integration, live course tickers, catalog grids and intake pricing tables — above its WordPress.org listing"
primary_label: "View on WordPress.org"
primary_url: "https://wordpress.org/plugins/coursestream-for-australian-rto/"
article_label: "Read the engineering article"
article_url: "/blog/engineering-coursestream-from-rto-apis-to-a-published-wordpress-plugin/"
glance:
  - label: "What it is"
    value: "WordPress plugin integrating RTO SMS portals via Open API"
  - label: "Published"
    value: "WordPress.org — CourseStream for Australian RTO"
  - label: "Surfaces"
    value: "Course ticker, course catalogue, intake pricing, course customisations, Control Center"
  - label: "For developers"
    value: "PHP data helpers plus hooks and filters for extending behaviour"
stack: ["PHP", "JavaScript", "WordPress APIs and hooks", "REST / Open API", "wp_remote_get", "Shortcodes", "wp_options"]
---

## Problem

RTO course information lives in the student management system, while marketing pages live in WordPress. The website needs to show current campus schedules, delivery modes and intake fees, but keeping the two in sync by hand means duplicated data, stale course details, and repetitive page edits whenever intakes or pricing change.

The common alternatives each have trade-offs. Manual duplication leads to stale dates, pricing mismatches and broken enrolment links whenever intakes roll over. Synchronisation imports mirror external catalogues into custom post types, which adds storage, cron synchronisation failures and stale cache windows. On top of that, the upstream JSON payloads provide raw operational schedules without the marketing presentation layer RTO websites need — category ribbons, hero images, class timings, remaining spot badges, course highlights and custom landing page routing.

## Constraints

- Work within WordPress conventions so the plugin behaves across themes and page builders — Divi, Elementor, Bricks, Gutenberg or custom HTML.
- Map external API data into presentation-ready course information without hard-coding one site's layout, and without duplicating upstream records into the WordPress database.
- Keep configuration manageable for site administrators through a Control Center, while still giving developers hooks, filters and data helpers.
- Meet WordPress.org plugin review requirements for a public release, including its automated checks and manual review.

## Architecture

Rather than duplicating upstream records into custom post types, the plugin is API-driven: it fetches live course data over WordPress's native HTTP layer, merges it with separately stored presentation overrides, and renders through shortcodes. Configuration and overrides live in `wp_options`, keyed by course code, so upstream data stays the source of truth.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-1-architecture.svg' | relative_url }}" alt="System architecture diagram showing the upstream RTO SMS portal connecting over HTTPS to the CourseStream plugin core, settings and shortcode renderers in WordPress, and the public frontend theme" width="1457" height="1066" loading="lazy" decoding="async">
  <figcaption>Figure 1: System Architecture Blueprint</figcaption>
</figure>

Every frontend render follows the same pipeline: a shortcode or PHP helper requests course data, the plugin fetches and validates the upstream payload, admin overrides are merged in, developer filters are applied, and escaped HTML is output.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-3-data-flow.svg' | relative_url }}" alt="Data flow sequence diagram from a visitor request through the shortcode or PHP helper, upstream API fetch, admin override merge, to escaped HTML output" width="785" height="966" loading="lazy" decoding="async">
  <figcaption>Figure 3: Data Flow Diagram</figcaption>
</figure>

## Key decisions

1. **Live API data instead of database duplication** — course data is fetched and processed dynamically from a single configured RTO base URL, so pages show current intakes and fees without import scripts or stale copies.
2. **Shortcodes as the integration surface** — site builders place the ticker, catalogue and pricing where they need them, in any theme or page builder.
3. **PHP data helpers instead of a rigid search shortcode** — a location-to-course search flow is better served by helpers such as `csar_get_location_course_map()`, which themes can style freely, than by a fixed form every site has to fight. URL resolution and client-side filtering come built in, without extra HTTP requests.
4. **Non-destructive presentation overrides** — hero images, category ribbons, delivery modes, class timings, spot counts, highlights and linked detail pages are stored separately and merged at runtime; blank fields fall back to upstream defaults.
5. **Publish on WordPress.org** — distribution, updates and review through the public plugin directory rather than one-off site installs.

## Implementation

The plugin boots through a single entry point that exposes global PHP helpers (`csar_get_courses()`, `csar_get_locations()`, `csar_get_location_course_map()`), coordinates WordPress lifecycle hooks and versioned assets, and resolves its course service centrally. Requests run through `wp_remote_get()` with HTTPS-only origins, configurable timeouts and payload validation. Shortcode renderers consume the upstream streams, merge overrides keyed by course code, apply `csar_*` filter hooks, and output escaped HTML. Intake data is flattened into chronological rows with the lowest active fee summarised, so pricing tables stay accurate as campuses and intakes change.

The Control Center gives administrators one surface for connection settings, live upstream connection testing, course customisations and a Developer Hub with integration recipes.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-2-control-center.png' | relative_url }}" alt="CourseStream Control Center in WordPress admin showing upstream RTO platform configuration fields for base URL, provider ID and HTTP timeout" width="1280" height="950" loading="lazy" decoding="async">
  <figcaption>Figure 2: CourseStream Control Center</figcaption>
</figure>

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-4-customisations.png' | relative_url }}" alt="Course Customisations manager in WordPress admin with per-course presentation override fields such as category label, delivery mode, spots, class time and hero image" width="1280" height="624" loading="lazy" decoding="async">
  <figcaption>Figure 4: Course Customisations Manager</figcaption>
</figure>

On the frontend, the shortcodes render a scrolling course ticker, a responsive catalogue grid with campus intake tables, and chronological intake pricing.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-5-ticker.png' | relative_url }}" alt="Live ticker shortcode preview showing horizontally scrolling course cards with dates, campus, spots, class time and price" width="1280" height="583" loading="lazy" decoding="async">
  <figcaption>Figure 5: Course Ticker Marquee (`[csar_course_ticker]`) with horizontal marquee, dynamic scroll speed and course code filtering</figcaption>
</figure>

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-6-catalogue-grid.png' | relative_url }}" alt="Live catalogue grid shortcode preview showing responsive course cards with hero images, prices, class times and campus intake tables" width="1280" height="1010" loading="lazy" decoding="async">
  <figcaption>Figure 6: Course Catalogue Grid (`[csar_courses_grid]`): multi-column responsive course cards with live campus intake summary tables</figcaption>
</figure>

## Challenges

Taking a working integration through public WordPress.org review — automated Plugin Check analysis plus manual line-by-line review — surfaced issues that a private site install never would have:

- **Branding, prefixing and slug alignment.** The initial submission's slug was too generic, some documented filter hooks weren't yet wired into the execution path, and a REST endpoint exposed raw upstream configuration. I rebranded the plugin, migrated declarations, options and hooks to a unique `csar_` prefix, stripped sensitive settings from public endpoints, and wired `apply_filters()` across all data and HTML output paths.
- **Late escaping on extensibility filters.** Reviewers flagged filtered HTML being returned without sanitisation; all three output paths are now wrapped in `wp_kses_post()`, and the directory slug was aligned with the plugin's text domain. Approval followed.
- **Release hygiene.** The first production release had an unprocessable SVG icon and a stray `.git` directory inside the SVN trunk. I fixed the icon assets, purged the archive, and standardised the deployment copy process.
- **Real-world layout variance.** Live sites exposed uneven card heights, overlapping mobile table labels and filtering needs across large catalogues, addressed in the v1.1.1 release with aligned card footers, grid filtering, an admin shortcode builder and corrected mobile tables.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-7-review-timeline.svg' | relative_url }}" alt="Diagram of four WordPress.org review obstacles — generic naming, unescaped filter returns, SVG and SVN archive issues, grid layout problems — and their resolutions" width="470" height="494" loading="lazy" decoding="async">
  <figcaption>Figure 7: Review obstacles and resolutions</figcaption>
</figure>

## Outcome

CourseStream is published and publicly available on WordPress.org, currently at version 1.1.1. Course data from the SMS can be surfaced in WordPress through shortcodes and helpers, reducing manual duplication between systems while keeping presentation under the site's control. The project brought together external API integration, PHP application architecture, data normalisation, reusable frontend components and public software distribution in a single product — and the full build story is documented in the engineering article.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-8-wordpress-org-listing.png' | relative_url }}" alt="WordPress.org directory listing for CourseStream for Australian RTO showing the plugin banner, description and version details" width="1192" height="1010" loading="lazy" decoding="async">
  <figcaption>Figure 8: WordPress.org directory listing</figcaption>
</figure>

## My contribution

I built CourseStream end to end — from the initial concept and architecture through implementation, WordPress.org review, and publication in the Plugin Directory. That includes the API integration and data mapping, the shortcode interface and PHP helpers, the Control Center and customisations manager, the developer hooks and filters, and the release process through to the published plugin.
