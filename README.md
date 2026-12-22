# Kristian Kogotkov · SRE portfolio

Static HTML, CSS and JavaScript for GitHub Pages. No build or external runtime dependencies.

## Run locally

From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`. Localhost or HTTPS is required for clipboard access.

## Interaction design

- HR is the default view. The current position, downloadable CV, printable HTML resume and contacts are immediately accessible. The opening highlights a real OpenStack automation case; labs and production experience precede interactive simulations.
- SRE Mode measures animation frames, the browser's first contentful paint and a same-origin GET of status.json. This tests static file delivery only. Switching back stops the frame loop.
- The terminal accepts a whitelist of local commands. Type help to see them. No shell is connected.
- The sandbox uses synthetic data, not production metrics. Missing samples remain a gap rather than a zero-valued tail. Hover, touch or use arrow keys to inspect samples. Simulate Outage shows three seconds without endpoints and a one-second recovery. The independent replica lab lets visitors remove individual pods.
- Update the employment timeline, PDF and terminal text together. Keep CNAME and .nojekyll intact when deploying. Fontsource variable fonts are bundled with their licenses under fonts/.

## Checks

Run `python3 scripts/check_site.py` from the repository root (Python 3 and Node.js). It validates static references, IDs, anchors, JSON and JS syntax. The read-only GitHub Actions workflow runs the same checks on pushes and pull requests; it does not deploy.

The HTML resume is available at `resume.html`. It uses a single-column, text-focused layout independently of the portfolio theme.
