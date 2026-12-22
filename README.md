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
