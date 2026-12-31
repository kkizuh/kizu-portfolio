# Kristian Kogotkov

Personal engineering portfolio covering cloud operations, infrastructure labs and personal projects.

[English](https://kizuhara.dev/) | [Русский](https://kizuhara.dev/ru.html) | [Résumé (EN)](https://kizuhara.dev/resume.html) | [Резюме (RU)](https://kizuhara.dev/resume-ru.html)

## Run locally

The site uses static HTML, CSS and JavaScript. No build step or external runtime dependencies.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>.

## Checks

```sh
python3 scripts/check_site.py
```

Requires Python 3 and Node.js. The read-only GitHub Actions workflow runs the same checks on pushes and pull requests.

## Deployment

GitHub Pages serves the site at `kizuhara.dev`. Keep `CNAME`, `.nojekyll`, `resume.html` and `Kristian-Kogotkov.pdf` at the repository root. Update the English and Russian pages and each corresponding PDF together. The two preview pages show PNG renders of the actual one-page PDFs, with links to responsive HTML and the downloadable PDF. Regenerate the renders after changes and update PDF/PNG query hashes before running the checks. Font licenses are included with the bundled fonts.

The Ceph lab diagram and the interactive data-placement/RGW multisite examples illustrate architecture, not live infrastructure or the exact device inventory. Use Play to view the sequence once, or select steps manually. Reduced-motion mode skips animation. Documentation links identify the technical references. Older browser diagnostics and simulated monitoring are no longer part of the portfolio.
