"""Refresh cache versions; optionally rebuild PNG previews from the two PDFs."""

import argparse
import hashlib
import os
import re
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESUMES = (
    ("Kristian-Kogotkov.pdf", "assets/resume-en.png", "preview.html"),
    ("Kristian-Kogotkov-ru.pdf", "assets/resume-ru.png", "preview-ru.html"),
)
ASSETS = ("styles.css", "app.js", *(p for pdf, png, _ in RESUMES for p in (pdf, png)))


def version(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def png_size(path):
    with path.open("rb") as image:
        header = image.read(24)
    if len(header) != 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        raise ValueError(f"Invalid PNG: {path}")
    return struct.unpack(">II", header[16:24])


def render_previews():
    """Render both PDFs before replacing either preview."""
    for command in ("pdfinfo", "pdftoppm"):
        if not shutil.which(command):
            raise SystemExit(f"Missing {command}. On Fedora: sudo dnf install poppler-utils")
    with tempfile.TemporaryDirectory() as directory:
        generated = []
        for pdf, png, _ in RESUMES:
            source = ROOT / pdf
            info = subprocess.check_output(["pdfinfo", str(source)], text=True, env={**os.environ, "LC_ALL": "C"})
            if not re.search(r"^Pages:\s+1\s*$", info, re.M):
                raise SystemExit(f"{pdf}: expected one page. Fix the PDF before updating previews.")
            prefix = Path(directory) / Path(png).stem
            subprocess.run(
                ["pdftoppm", "-f", "1", "-l", "1", "-r", "180", "-png", "-singlefile",
                 str(source), str(prefix)],
                check=True,
            )
            image = prefix.with_suffix(".png")
            png_size(image)
            generated.append((image, ROOT / png))
        for source, target in generated:
            shutil.copyfile(source, target)
            print(f"Rendered {target.relative_to(ROOT)}")


def refresh_versions():
    versions = {asset: version(ROOT / asset) for asset in ASSETS}
    dimensions = {preview: png_size(ROOT / png) for _, png, preview in RESUMES}
    for page in sorted(ROOT.glob("*.html")):
        before = page.read_text(encoding="utf-8")
        after = before
        for asset, digest in versions.items():
            pattern = rf'((?:href|src)="){re.escape(asset)}(?:\?v=[^"]*)?(")'
            after = re.sub(pattern, lambda m: f'{m[1]}{asset}?v={digest}{m[2]}', after)
        if page.name in dimensions:
            width, height = dimensions[page.name]
            after = re.sub(
                r'(<img class="paper" width=")\d+(" height=")\d+(")',
                lambda m: f'{m[1]}{width}{m[2]}{height}{m[3]}',
                after,
            )
        if before != after:
            page.write_text(after, encoding="utf-8")
            print(f"Updated {page.name}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--previews", action="store_true", help="Render PNGs from both one-page PDFs")
    args = parser.parse_args()
    if args.previews:
        render_previews()
    refresh_versions()
    print("Asset versions are up to date.")


if __name__ == "__main__":
    main()
