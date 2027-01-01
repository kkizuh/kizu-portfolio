# Kristian Kogotkov

Personal engineering portfolio covering cloud operations, infrastructure labs and personal projects.

[English](https://kizuhara.dev/) · [Русский](https://kizuhara.dev/ru.html) · [Résumé (EN)](https://kizuhara.dev/resume.html) · [Резюме (RU)](https://kizuhara.dev/resume-ru.html)

## Development

Static HTML, CSS and vanilla JavaScript, served by GitHub Pages. No framework, build step, backend or npm dependencies.

Clone the repository and run a local HTTP server:

```sh
git clone https://github.com/kkizuh/kizu-portfolio.git
cd kizu-portfolio
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. Use `ru.html` for the Russian version.

| File | Purpose |
| --- | --- |
| [index.html](index.html), [ru.html](ru.html) | Portfolio content (EN / RU) |
| [styles.css](styles.css) | Layout, colors, typography, responsive styles, animations |
| [app.js](app.js) | Project filters, language links and Ceph explorer |
| [resume.html](resume.html), [resume-ru.html](resume-ru.html) | Editable résumé pages and print styles |
| [preview.html](preview.html), [preview-ru.html](preview-ru.html) | PDF previews |
| [scripts/](scripts/) | Asset refresh and local checks |
| [docs/MAINTENANCE.md](docs/MAINTENANCE.md) | Detailed Russian maintenance guide, with examples |

## Before pushing

```sh
python3 scripts/refresh_assets.py
python3 scripts/check_site.py
```

The checks require Python 3.9+ and Node.js; the existing GitHub Actions workflow runs the same site checks on pushes and pull requests. When replacing résumé PDFs, first regenerate their actual PNG previews:

```sh
python3 scripts/refresh_assets.py --previews
python3 scripts/check_site.py
```

Preview generation requires Poppler (`pdfinfo`, `pdftoppm`). See the [maintenance guide](docs/MAINTENANCE.md) for the PDF export and deployment steps.

## Hosting

GitHub Pages serves the static files at `kizuhara.dev`. Keep `CNAME`, `.nojekyll` and the existing public paths. The Ceph diagrams show conceptual architecture and lab topology, not live infrastructure. Bundled fonts include their licenses.
