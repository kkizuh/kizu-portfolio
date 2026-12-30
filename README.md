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

GitHub Pages serves the site at `kizuhara.dev`. Keep `CNAME`, `.nojekyll`, `resume.html` and `Kristian-Kogotkov.pdf` at the repository root. Update the English and Russian pages and each corresponding PDF together. Font licenses are included with the bundled fonts.

The Ceph diagram illustrates a personal lab, not live infrastructure. Older browser diagnostics and simulated monitoring are no longer part of the portfolio.
