"""Render each variant of the gallery to a PNG with headless Edge (run from WSL).

    uv run python -m community_archive_viz.variants.shots [chart-id ...]
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

from .build import OUT, build

EDGE = "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
IDS = ["ribbon", "spindle", "lines", "multiples", "stack", "bump", "lasagna", "horizon", "braid", "rankexplorer"]
WIDTH = 1228
SCALE = 1.5


def _win(path: Path) -> str:
    return subprocess.check_output(["wslpath", "-w", str(path)], text=True).strip()


def _edge(*args: str) -> str:
    temp = subprocess.check_output(["cmd.exe", "/c", "echo %TEMP%"], text=True, stderr=subprocess.DEVNULL).strip()
    cmd = [EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", f"--user-data-dir={temp}\\edge-variant-shots", *args]
    return subprocess.run(cmd, capture_output=True, text=True, timeout=120).stdout


def shoot(ids: list[str]) -> None:
    index = build()
    png = OUT / "png"
    png.mkdir(exist_ok=True)
    base = "file:" + _win(index).replace("\\", "/")
    for cid in ids:
        url = f"{base}?only={cid}&shot=1"
        # the probe window is wider than the page so nothing scales; body.shot pins the layout to WIDTH
        dom = _edge(f"--window-size={WIDTH + 300},900", "--virtual-time-budget=4000", "--dump-dom", url)
        found = re.search(r'data-h="(\d+)"', dom)
        if not found:
            print("!! no height for", cid)
            continue
        height = int(found.group(1))
        out = png / f"{cid}.png"
        _edge(f"--window-size={WIDTH},{height}", f"--force-device-scale-factor={SCALE}", "--virtual-time-budget=4000", f"--screenshot={_win(out)}", url)
        print(cid, height, "ok" if out.exists() else "MISSING")


if __name__ == "__main__":
    shoot(sys.argv[1:] or IDS)
