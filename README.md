# Kristian Kogotkov · SRE portfolio

Static HTML, CSS and JavaScript for GitHub Pages. No build or external runtime dependencies.

## Run locally

From the repository root run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/`. Localhost or HTTPS is required for clipboard access.

## Interaction design

- HR is the default view. The current position, downloadable CV, printable HTML resume and contacts are immediately accessible. The opening highlights a real OpenStack automation case; labs and production experience precede interactive simulations.
- SRE Mode measures animation frames, the browser's first contentful paint and a same-origin GET of status.json. This tests static file delivery only. Switching back stops the frame loop.
- The terminal accepts a whitelist of local commands. Type help to see them. No shell is connected.
- The sandbox uses synthetic data, not production metrics. Missing samples remain a gap rather than a zero-valued tail. Hover, touch or use arrow keys to inspect samples. Simulate Outage shows three seconds without endpoints and a one-second recovery. This dashboard and its terminal are independent of the two-zone drill.
- The multi-zone drill is a deterministic active/standby browser model. Each one-second step sends one request, probes both zones, then recalculates the route for the next request. Two missed probes remove a zone; one good probe restores eligibility. Fail or restore either zone, advance 1 or 5 seconds, or load the example (6 successes in 8 simulated requests). It performs no network calls.
- Update the employment timeline, PDF and terminal text together. Keep CNAME and .nojekyll intact when deploying. Fontsource variable fonts are bundled with their licenses under fonts/.

## Checks

Run `python3 scripts/check_site.py` from the repository root (Python 3 and Node.js). It validates static references, IDs, anchors, JSON and JS syntax. It also runs the dependency-free model regression test, separately runnable as `node scripts/test_failover.js`. The read-only GitHub Actions workflow runs the same checks on pushes and pull requests; it does not deploy.

The single-column résumé is available at `resume.html`; its printable version is `Kristian-Kogotkov.pdf`. The public contact is `kizu@kizuhara.dev` (Cloudflare DNS, mailbox hosted by Polpo Mail). When updating the PDF, bump its download URL on both pages.
