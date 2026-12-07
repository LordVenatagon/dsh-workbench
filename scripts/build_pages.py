"""Build the Pages demo from the frozen Atlas 4.5.6 HTML."""

import argparse
import hashlib
from pathlib import Path


ASSET_ROOT = Path(__file__).resolve().parents[1] / "baseline/DSH-Handoff-4.5.6"
SOURCE = "baseline/DSH-Workbench-Scope-Atlas-4.5.6.html"


def build(output: Path) -> None:
    # Git may check out CRLF on Windows. Publish the verified LF bytes.
    source = (ASSET_ROOT / SOURCE).read_bytes().replace(b"\r\n", b"\n")
    checksum = hashlib.sha256(source).hexdigest()
    suffix = f"  ./{SOURCE}"
    manifest = (ASSET_ROOT / "SHA256SUMS.txt").read_text(encoding="utf-8")
    entries = [line for line in manifest.splitlines() if line.endswith(suffix)]
    if entries != [checksum + suffix]:
        raise SystemExit(f"Missing, duplicate or mismatched frozen SHA-256 for {SOURCE}")

    output.mkdir(parents=True, exist_ok=True)
    if any(output.iterdir()):
        raise SystemExit(f"Pages output directory must be empty: {output}")
    (output / "index.html").write_bytes(source)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Empty directory for the Pages artifact")
    build(parser.parse_args().output)
