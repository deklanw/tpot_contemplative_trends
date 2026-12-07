"""Build the self-contained variants gallery: figures/variants/index.html.

    uv run python -m community_archive_viz.variants.build
"""

from __future__ import annotations

import json
import shutil
from pathlib import Path

from .prep import PACK, REPO, load

WEB = Path(__file__).resolve().parent / "web"
OUT = REPO / "figures" / "variants"


def build() -> Path:
    OUT.mkdir(parents=True, exist_ok=True)
    data = load()
    (OUT / "data.json").write_text(json.dumps(data, separators=(",", ":")))
    shutil.copyfile(PACK / "figures" / "tpot-economist-ranked-area.png", OUT / "original.png")

    html = (WEB / "template.html").read_text()
    html = html.replace("/*__CSS__*/", (WEB / "style.css").read_text())
    html = html.replace("/*__DATA__*/", "window.DATA=" + json.dumps(data, separators=(",", ":")) + ";")
    html = html.replace("/*__JS__*/", (WEB / "charts.js").read_text())
    out = OUT / "index.html"
    out.write_text(html)
    return out


if __name__ == "__main__":
    print("wrote", build())
