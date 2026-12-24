"""Offline smoke checks for the GitHub Pages site (Python stdlib + Node)."""

import json
import re
import subprocess
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
errors = []


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = Counter()
        self.references = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == "id" and value:
                self.ids[value] += 1
            if name in {"href", "src", "xlink:href"} and value:
                self.references.append((self.getpos()[0], value))


def check(source, value, line=None):
    url = urlsplit(value)
    if url.scheme or url.netloc:
        return
    path = unquote(url.path)
    target = source
    if path:
        target = (ROOT / path[1:] if path.startswith("/") else source.parent / path).resolve()
    if target.is_dir():
        target = target / "index.html"
    label = str(source.relative_to(ROOT)) + (f":{line}" if line else "")
    if not target.is_relative_to(ROOT) or not target.is_file():
        errors.append(f"{label}: missing local target {value!r}")
    elif url.fragment and target.suffix == ".html":
        if unquote(url.fragment) not in (pages.get(target) or Page(target)).ids:
            errors.append(f"{label}: missing anchor {value!r}")


pages = {path: Page(path) for path in ROOT.glob("*.html")}
if ROOT / "index.html" not in pages:
    errors.append("index.html: missing entry point")
for path, page in list(pages.items()):
    for id_, count in page.ids.items():
        if count > 1:
            errors.append(f"{path.name}: duplicate id {id_!r}")
    for lineno, reference in page.references:
        check(path, reference, lineno)

for path in ROOT.glob("*.css"):
    css = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
    for match in re.finditer(r"""url\(\s*["']?([^)"']+)["']?\s*\)""", css):
        check(path, match[1].strip())

try:
    json.loads((ROOT / "status.json").read_text(encoding="utf-8"))
except (OSError, ValueError) as exc:
    errors.append(f"status.json: {exc}")

# Keep portfolio and résumé contact/download targets synchronized.
email = "mailto:kizu@kizuhara.dev"
for name in ("index.html", "resume.html"):
    refs = [value for _, value in pages[ROOT / name].references]
    emails = {val for val in refs if val.startswith("mailto:")}
    pdfs = {val for val in refs if urlsplit(val).path == "Kristian-Kogotkov.pdf"}
    if emails != {email}:
        errors.append(f"{name}: missing or inconsistent email link")
    if len(pdfs) != 1 or not re.fullmatch(r"Kristian-Kogotkov\.pdf\?v=\d+", next(iter(pdfs), "")):
        errors.append(f"{name}: missing or invalid PDF download link")
if {v for _, v in pages[ROOT / "index.html"].references if urlsplit(v).path == "Kristian-Kogotkov.pdf"} != {v for _, v in pages[ROOT / "resume.html"].references if urlsplit(v).path == "Kristian-Kogotkov.pdf"}:
    errors.append("PDF download revisions differ")

if errors:
    raise SystemExit("\n".join(errors))
for path in ROOT.glob("*.js"):
    subprocess.run(["node", "--check", str(path)], check=True)
subprocess.run(["node", str(ROOT / "scripts" / "test_failover.js")], check=True)
print("PASS: local HTML/CSS references, anchors, unique IDs, status.json and JavaScript syntax")
