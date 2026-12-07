"""Build a full-motion Pages demo from the verified, frozen Atlas 4.5.6 HTML."""

import argparse
import hashlib
import re
from pathlib import Path


ASSET_ROOT = Path(__file__).resolve().parents[1] / "baseline/DSH-Handoff-4.5.6"
SOURCE = "baseline/DSH-Workbench-Scope-Atlas-4.5.6.html"


def demo_html(source: bytes) -> bytes:
    # Public demo only: preserve original motion even when the OS requests
    # reduced motion. Do not override the browser's global matchMedia API.
    # Fail closed if the frozen input no longer matches these known sites.
    source, count = re.subn(
        rb"@media\s*\(prefers-reduced-motion:reduce\)", b"@media not all", source
    )
    if count != 16:
        raise SystemExit(f"Expected 16 Atlas reduced-motion CSS rules, found {count}")
    query = b"matchMedia('(prefers-reduced-motion: reduce)')"
    if source.count(query) != 2:
        raise SystemExit("Expected two Atlas reduced-motion JavaScript queries")
    source = source.replace(query, b"matchMedia('not all')")
    key = b"atlas-attention-motion-v1"
    if source.count(key) != 1:
        raise SystemExit("Expected one Atlas attention storage key")
    # Start with the original default (on); retain the demo's explicit toggle
    # and all unrelated observation state. Old disabled preferences stay intact.
    source = source.replace(key, b"worknerve-pages-attention-motion-v1")
    if b"prefers-reduced-motion" in source:
        raise SystemExit("Unexpected remaining Atlas reduced-motion reference")
    return source


def build(output: Path) -> None:
    # Git may check out CRLF on Windows. Verify the original LF bytes first.
    source = (ASSET_ROOT / SOURCE).read_bytes().replace(b"\r\n", b"\n")
    checksum = hashlib.sha256(source).hexdigest()
    suffix = f"  ./{SOURCE}"
    manifest = (ASSET_ROOT / "SHA256SUMS.txt").read_text(encoding="utf-8")
    entries = [line for line in manifest.splitlines() if line.endswith(suffix)]
    if entries != [checksum + suffix]:
        raise SystemExit(f"Missing, duplicate or mismatched frozen SHA-256 for {SOURCE}")

    html = demo_html(source)
    output.mkdir(parents=True, exist_ok=True)
    if any(output.iterdir()):
        raise SystemExit(f"Pages output directory must be empty: {output}")
    (output / "index.html").write_bytes(html)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Empty directory for the Pages artifact")
    build(parser.parse_args().output)
