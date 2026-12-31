"""Offline checks for the static portfolio and both resume languages."""

import hashlib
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
        self.lang = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag == "html":
            self.lang = dict(attrs).get("lang")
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
for path, page in pages.items():
    for id_, count in page.ids.items():
        if count > 1:
            errors.append(f"{path.name}: duplicate id {id_!r}")
    for lineno, ref in page.references:
        check(path, ref, lineno)

for path in ROOT.glob("*.css"):
    css = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
    for match in re.finditer(r"""url\(\s*["']?([^)"']+)["']?\s*\)""", css):
        check(path, match[1].strip())

for name in (".nojekyll", "CNAME", "status.json"):
    if not (ROOT / name).is_file():
        errors.append(f"{name}: missing hosting file")
if (ROOT / "CNAME").read_text().strip() != "kizuhara.dev":
    errors.append("CNAME: unexpected domain")
json.loads((ROOT / "status.json").read_text(encoding="utf-8"))

emails = {"mailto:kizuhara.dev@gmail.com", "mailto:kizu@kizuhara.dev"}
for lang, home, resume, alternate_home, alternate_resume in (
    ("en", "index.html", "resume.html", "ru.html", "resume-ru.html"),
    ("ru", "ru.html", "resume-ru.html", "index.html", "resume.html"),
):
    downloads = []
    for name, alternate in ((home, alternate_home), (resume, alternate_resume)):
        page = pages.get(ROOT / name)
        if page is None:
            errors.append(f"{name}: missing locale page")
            continue
        refs = [value for _, value in page.references]
        if name == home:
            for asset in ("styles.css", "app.js"):
                version = hashlib.sha256((ROOT / asset).read_bytes()).hexdigest()[:12]
                if f"{asset}?v={version}" not in refs:
                    errors.append(f"{name}: missing current cache version for {asset}")
        if page.lang != lang:
            errors.append(f"{name}: expected lang={lang}")
        if alternate not in {urlsplit(value).path for value in refs}:
            errors.append(f"{name}: missing language switch to {alternate}")
        page_emails = [value for value in refs if value.startswith("mailto:")]
        if set(page_emails) != emails or page_emails[0] != "mailto:kizuhara.dev@gmail.com":
            errors.append(f"{name}: incorrect primary or secondary contact")
        if "https://t.me/kizutty" not in refs:
            errors.append(f"{name}: missing Telegram")
        pdfs = {value for value in refs if urlsplit(value).path.lower().endswith(".pdf")}
        if len(pdfs) != 1:
            errors.append(f"{name}: expected one PDF target")
        downloads.append(pdfs)
    if len(downloads) == 2 and downloads[0] != downloads[1]:
        errors.append(f"{lang}: inconsistent PDF links")
    preview = "preview.html" if lang == "en" else "preview-ru.html"
    image = f"assets/resume-{lang}.png"
    pdf = "Kristian-Kogotkov.pdf" if lang == "en" else "Kristian-Kogotkov-ru.pdf"
    preview_refs = [value for _, value in pages[ROOT / preview].references]
    pdf_ref = f"{pdf}?v={hashlib.sha256((ROOT / pdf).read_bytes()).hexdigest()[:12]}"
    image_ref = f"{image}?v={hashlib.sha256((ROOT / image).read_bytes()).hexdigest()[:12]}"
    if pdf_ref not in preview_refs or image_ref not in preview_refs or resume not in preview_refs:
        errors.append(f"{preview}: missing versioned PDF, image or text résumé")
    for name in (home, resume):
        if preview not in [value for _, value in pages[ROOT / name].references]:
            errors.append(f"{name}: missing PDF preview link")
    if downloads != [{pdf_ref}, {pdf_ref}]:
        errors.append(f"{lang}: stale PDF cache version")

if errors:
    raise SystemExit("\n".join(errors))
for path in ROOT.glob("*.js"):
    subprocess.run(["node", "--check", str(path)], check=True)
print("PASS: locale pages, contacts, PDF targets, anchors, assets and JavaScript syntax")
