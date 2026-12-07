"""Build the standalone WorkNerve Pages demo from the reviewed R01 HTML."""

import argparse
import hashlib
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
CANDIDATE = "reference/P2.1/candidate/Atlas-4.5.6-R01-preview.html"
CHARSET = '<meta charset="utf-8">'
HEADING = '<div class="heading"><div><h1>需求动态</h1>'
# Atlas uses inline styles and event handlers. It needs no network access.
PAGE_METADATA = """<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,">
<style>
.heading h1 { display: inline-block; }
.pages-demo-label { display: inline-block; margin-inline-start: .7em; color: var(--text); font-size: 12px; white-space: nowrap; }
</style>"""
DEMO_LABEL = '<span class="pages-demo-label">交互原型 · 合成数据</span>'


def build(output: Path) -> None:
    # Compare with repository LF bytes on Windows as well as on the Actions runner.
    source = (ROOT / CANDIDATE).read_bytes().replace(b"\r\n", b"\n")
    manifest = (ROOT / "SHA256SUMS.txt").read_text(encoding="utf-8")
    expected = [
        checksum
        for line in manifest.splitlines()
        for checksum, separator, path in [line.partition("  ")]
        if separator and path == f"./{CANDIDATE}"
    ]
    if expected != [hashlib.sha256(source).hexdigest()]:
        raise SystemExit(f"Missing, duplicate or mismatched SHA-256 for {CANDIDATE}")

    html = source.decode("utf-8")
    if html.count(CHARSET) != 1 or html.count(HEADING) != 1:
        raise SystemExit("Expected exactly one charset and one Atlas heading in the candidate")

    output.mkdir(parents=True, exist_ok=True)
    if any(output.iterdir()):
        raise SystemExit(f"Pages output directory must be empty: {output}")
    html = html.replace(CHARSET, CHARSET + "\n" + PAGE_METADATA)
    html = html.replace(HEADING, HEADING + DEMO_LABEL)
    (output / "index.html").write_bytes(html.encode("utf-8"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Empty directory for the Pages artifact")
    build(parser.parse_args().output)
