# Abin Rimal — Personal Site

Portfolio and technical writing site for Abin Rimal, built with Jekyll and
hosted on GitHub Pages at <https://abinrimal.github.io>.

## Run locally

Requirements: Ruby 3.3.4 (see `.ruby-version`) and Bundler.

```bash
bundle install
bundle exec jekyll serve
```

Then open <http://localhost:4000>.

To verify a production build without serving:

```bash
bundle exec jekyll build
```

## Notes

- The site uses the classic GitHub Pages stack (`github-pages` gem,
  Jekyll 3.10). Sass must remain compatible with Ruby Sass 3.7 — use
  `@import`, not `@use`/`@forward`.
- Existing URLs and permalinks are preserved; posts live in `_posts/`
  and are published under `/blog/:slug/`.

## Content conventions (Stage 2)

- Homepage content lives in `_data/projects.yml`, `_data/experience.yml`, and
  `_data/expertise.yml`; sections are includes under `_includes/home/`.
- Project media: `assets/images/work/<slug>/` (screenshots or architecture
  diagram SVGs). Set `image`, `image_alt`, and `image_caption` in
  `_data/projects.yml`. Rows without an image render text-led.
- Article covers: `assets/images/blog/<slug>/cover.*`. Optional post front
  matter: `cover_image`, `cover_alt`, `description`, `featured`, `toc`
  (true/false; long articles get a table of contents automatically),
  `related`. All fields are optional; existing posts keep working.
- Article components usable in Markdown/HTML: `.callout`
  (`.callout--warning`, `.callout--decision`, with `.callout__label`),
  `.pull-quote`, `<figure>` with `<figcaption>`, `.references`.
- Only real screenshots/diagrams — no stock or decorative placeholder imagery.
