---
layout: post
title: "Engineering CourseStream: From RTO APIs to a Published WordPress Plugin"
date: 2026-12-23
categories: [wordpress, backend]
tags: [wordpress, php, api-integration, plugin-development, coursestream]
description: "How I built CourseStream for Australian RTO — an API-driven WordPress plugin that streams live course data from .rto.net.au SMS portals through shortcodes, and what publishing it on WordPress.org taught me."
featured: true
toc: true
cover_image: /assets/images/blog/engineering-coursestream/cover.png
cover_alt: "CourseStream for Australian RTO banner — Open API integration, live course tickers, catalog grids and intake pricing tables — above its WordPress.org listing"
excerpt: "Displaying live course data from an RTO student management system on WordPress, without duplicating it — the architecture, decisions, and WordPress.org review behind CourseStream."
---

## 1. The Problem Worth Solving

The requirement that stood out to me was how to display course information from the .rto.net.au Student Management System (SMS) on an RTO's public-facing WordPress website. The website needed to show current campus schedules, delivery modes and intake fees without requiring the marketing team to maintain the same information in two places.

I considered two common approaches, each with its own trade-offs:

- **Manual Duplication:** Marketing staff manually copy course dates, campus locations, and registration fees into static WordPress pages, leading to stale dates, pricing mismatches, and broken enrolment links whenever intakes roll over.
- **Synchronisation-based approaches:** Heavy import scripts mirror external course catalogues into custom post types (`wp_posts` and `wp_postmeta`), require additional storage and maintenance, cron synchronisation failures, and stale cache windows.

Furthermore, upstream rto.net.au JSON payloads provide raw operational schedules but lack the marketing presentation layer RTO websites require, such as category ribbons, hero images, class timings, remaining spot badges, bulleted course highlights, and custom WordPress landing page routing.

I set out to develop a plugin which could be a lightweight integration plugin that fetches live course data over WordPress's native HTTP layer, merges it with admin presentation overrides, and ships cleanly through the official WordPress.org Plugin Directory.

## System Architecture & Data Modeling

Rather than duplicating upstream records into custom post types, I designed the plugin around an API-driven architecture with separately stored presentation overrides under the `CourseStream\AustralianRto` namespace (`declare(strict_types=1);`), storing configuration and presentation overrides separately in `wp_options`.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-1-architecture.svg' | relative_url }}" alt="System architecture diagram showing the upstream RTO SMS portal connecting over HTTPS to the CourseStream plugin core, settings and shortcode renderers in WordPress, and the public frontend theme" width="1457" height="1066" loading="lazy" decoding="async">
  <figcaption>Figure 1: System Architecture Blueprint</figcaption>
</figure>

Core Modules and Responsibilities:

- **`coursestream-for-australian-rto.php`:** Boots `Plugin::boot()` and exposes global PHP developer helpers (`csar_get_courses()`, `csar_get_locations()`, `csar_get_location_course_map()`).
- **`Plugin.php`:** Coordinates WordPress lifecycle hooks, versioned frontend and admin assets, and service resolution via `Plugin::get_course_service()`.
- **`Settings.php`:** Renders the CourseStream Control Center (`csar-dashboard`) with an inline SVG admin icon, synchronized sidebar submenus (`submenu_file` filter), live upstream connection testing via `wp_ajax_*`, a Course Customisations manager, and a Developer Hub.
- **Shortcode Renderers (`Shortcode.php`, `ShortcodeCourses.php`, `ShortcodeCourseDetails.php`):** Consume upstream course streams, merge admin overrides keyed by uppercase `courseCode`, apply developer filter hooks, and output escaped HTML.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-2-control-center.png' | relative_url }}" alt="CourseStream Control Center in WordPress admin showing upstream RTO platform configuration fields for base URL, provider ID and HTTP timeout" width="1280" height="950" loading="lazy" decoding="async">
  <figcaption>Figure 2: CourseStream Control Center</figcaption>
</figure>

## Data Flow Diagram

Every frontend render follows a strict validation and enrichment pipeline:

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-3-data-flow.svg' | relative_url }}" alt="Data flow sequence diagram from a visitor request through the shortcode or PHP helper, upstream API fetch, admin override merge, to escaped HTML output" width="785" height="966" loading="lazy" decoding="async">
  <figcaption>Figure 3: Data Flow Diagram</figcaption>
</figure>

**Transport & Validation:** Requests run through WordPress's native `wp_remote_get()` transport layer, enforcing `https://` origins, configurable HTTP timeouts, and payload validation.

**Non-Destructive Override Merging:** Admin customisations, such as hero images (`image_id`), category ribbons, delivery modes, class timings, spot counts, bulleted highlights, and linked WordPress detail pages (`page_id`), are stored separately and merged at runtime by `courseCode`. If an admin leaves optional fields blank, components fall back gracefully to upstream defaults.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-4-customisations.png' | relative_url }}" alt="Course Customisations manager in WordPress admin with per-course presentation override fields such as category label, delivery mode, spots, class time and hero image" width="1280" height="624" loading="lazy" decoding="async">
  <figcaption>Figure 4: Course Customisations Manager</figcaption>
</figure>

**Chronological Flattening & Fee Normalisation:** In `[csar_course_details]`, nested campus and intake structures are flattened into individual rows sorted chronologically by `startDate`, while the From $... summary calculates the lowest positive `totalFee` across active campuses.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-5-ticker.png' | relative_url }}" alt="Live ticker shortcode preview showing horizontally scrolling course cards with dates, campus, spots, class time and price" width="1280" height="583" loading="lazy" decoding="async">
  <figcaption>Figure 5: Course Ticker Marquee (`[csar_course_ticker]`) with horizontal marquee, dynamic scroll speed and course code filtering</figcaption>
</figure>

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-6-catalogue-grid.png' | relative_url }}" alt="Live catalogue grid shortcode preview showing responsive course cards with hero images, prices, class times and campus intake tables" width="1280" height="1010" loading="lazy" decoding="async">
  <figcaption>Figure 6: Course Catalogue Grid (`[csar_courses_grid]`): multi-column responsive course cards with live campus intake summary tables</figcaption>
</figure>

## Architectural Decisions

### I Replaced a Search Shortcode with PHP Data Helpers

During the v1.1.0 design phase, a common RTO requirement emerged: visitors needed a two-step Location → Course → Find Courses search flow that deduplicates active campus locations, filters available courses dynamically when a location is selected, and routes the user to the course's custom WordPress details page.

### The Initial Temptation vs. The Engineering Trade-Off

My initial instinct was to build a dedicated `[csar_course_search]` shortcode with a styled form with two dropdowns. However, when I realised how WordPress sites are built I found a major flaw: different RTO websites use different themes or page builders (Divi, Elementor, Bricks, Gutenberg, or custom HTML). Shipping a rigid frontend search form would force developers to fight plugin CSS or override templates, and exposing raw REST endpoints directly would push data-normalisation boilerplate onto frontend developers.

Instead, I pivoted to an API/Helper-First Architecture:

```php
function csar_get_location_course_map(): array
{
    $courses = csar_get_courses();
    $map     = ['all' => []];

    foreach ($courses as $course) {
        $item = [
            'code'       => $course['courseCode'],
            'name'       => $course['courseName'],
            'detailsUrl' => $course['detailsUrl'],
        ];
        $map['all'][] = $item;
        foreach ($course['locations'] as $loc) {
            $map[$loc][] = $item;
        }
    }
    return $map;
}
```

### Why This Worked Better

- **Centralised course URL resolution:** `csar_get_courses()` automatically resolves `detailsUrl` from the WordPress page linked in Course Customisations (falling back cleanly to the direct .rto.net.au enrolment URL if no page is linked).
- **Client-side filtering without additional HTTP requests:** By encoding `csar_get_location_course_map()` into a `data-course-map` attribute on any custom `<form>`, frontend JavaScript filters courses without additional HTTP requests after the data has loaded on location change.
- **Flexible, theme independent presentation:** The Developer Hub tab provides a complete recipe that developers can style freely in Tailwind, Bootstrap, or any page builder.

## Navigating the WordPress.org Plugin Review

Publishing the plugin to the official WordPress.org Plugin Directory involved both automated static analysis (PCP / Plugin Check) and manual line-by-line review by the WordPress Plugins Team volunteers.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-7-review-timeline.svg' | relative_url }}" alt="Diagram of four WordPress.org review obstacles — generic naming, unescaped filter returns, SVG and SVN archive issues, grid layout problems — and their resolutions" width="470" height="494" loading="lazy" decoding="async">
  <figcaption>Figure 7: Review obstacles and resolutions</figcaption>
</figure>

### 1. Branding, Prefixing & Slug Alignment (Nov 19 – Dec 1)

**What happened:** The initial submission under `rto-api` triggered automated pre-review warnings: the slug was too generic, several documented filter hooks were not yet wired into the execution path, and a `/platform` REST endpoint exposed raw upstream configuration fields.

**Solution:** I rebranded the plugin to CourseStream for Australian RTO, migrated all declarations, options, and filter hooks to the unique `csar_` prefix, stripped sensitive upstream settings from public endpoints, and wired `apply_filters()` across all data and HTML output pipelines.

### 2. Late Escaping on Extensibility Filters (Nov 30 – Dec 1)

**What happened:** During manual volunteer review, the reviewer flagged that `Shortcode.php`, `ShortcodeCourses.php`, and `ShortcodeCourseDetails.php` returned filtered HTML (`csar_*_output_html`) directly without sanitization.

**Solution:** I wrapped all three filtered HTML return paths in `wp_kses_post()` and requested the permalink slug update to `coursestream-for-australian-rto` so the directory slug matched the plugin's text domain. Approval was granted on December 8.

<figure>
  <img src="{{ '/assets/images/blog/engineering-coursestream/figure-8-wordpress-org-listing.png' | relative_url }}" alt="WordPress.org directory listing for CourseStream for Australian RTO showing the plugin banner, description and version details" width="1192" height="1010" loading="lazy" decoding="async">
  <figcaption>Figure 8: WordPress.org directory listing</figcaption>
</figure>

### 3. Production SVN Release Hygiene (v1.1.0 → v1.1.1)

- **SVG issues & Archive Cleanliness:** Immediately after pushing v1.1.0 and directory assets, inspecting the live WordPress.org listing revealed two release issues: the plugin was unable to process `icon.svg`, and the release copy also included `.git` inside `trunk/`. I removed `icon.svg` to serve the `icon-256x256.png` asset, purged `.git` from SVN, and standardized deployments on `robocopy /MIR /XD .git /XF *.zip .gitignore`.
- **Responsive Layout & Grid Filtering (v1.1.1):** After publishing and implementing live websites, multi course-catalogues, varying qualification title lengths and location counts caused action buttons to display unevenly across rows, while mobile table `data-label` elements overlapped cell text. Additionally, in v1.1.1, I also added filtering to `[csar_courses_grid]` with a live admin shortcode builder, aligned cards with consistent heights and added card footers, and corrected the mobile table layout.

## AI assisted development

I used AI assisted development tools during parts of the implementation and troubleshooting process. I evaluated the suggested changes against the project requirements, tested the resulting behaviour, and took responsibility for the final implementation and release.

## Conclusion

CourseStream brought together external API integration, PHP application architecture, data normalisation, reusable frontend components and public software distribution within a single project.

The most valuable lesson was that a successful integration requires more than retrieving and displaying external data. It requires thoughtful handling of data structures, configurable presentation, extensibility, compatibility and release management.

The project progressed from an initial business requirement to a publicly available WordPress plugin, with version 1.1.1 now available through the official directory.

Project resources:

- <a href="https://wordpress.org/plugins/coursestream-for-australian-rto/" target="_blank" rel="noopener noreferrer">WordPress.org Plugin Directory <span class="sr-only">(opens in a new tab)</span></a>
- <a href="https://github.com/abinrimal/coursestream-for-australian-rto" target="_blank" rel="noopener noreferrer">Source code on GitHub <span class="sr-only">(opens in a new tab)</span></a>
