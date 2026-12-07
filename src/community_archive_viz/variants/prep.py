"""Prepare the monthly voice-share series behind the ranked top-eight chart of contemplative practices.

Reproduces the numbers of the remix pack's ``plot_economist_empires.py``:
TPOT Core unique authors per month for 26 specific modalities, Gaussian-smoothed
(sigma = 1.7 months), expressed as a share of the 26-modality total, from Jun 2019.
"""

from __future__ import annotations

import csv
import json
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter1d

REPO = Path(__file__).resolve().parents[3]
PACK = REPO / "data" / "remix-pack" / "tpot-techniques-remix-pack"

SCOPE = "core"
SIGMA = 1.7
START = "2019-06"

FAMILIES = {
    "Emptiness & Insight": "#1B6B85",
    "Imaginal & Parts": "#D15538",
    "Somatic & Energy": "#C4841D",
    "Heart & Relational": "#7A497A",
}

# key -> (short label, colour); same shades as the original figure.
TECHNIQUES = {
    "jhanas": ("Jhanas", "#1B6B85"),
    "tmi": ("TMI", "#10495C"),
    "jhourney": ("Jhourney", "#4D9BB4"),
    "open_awareness": ("Open Awareness", "#8EC2D3"),
    "fire_kasina": ("Fire Kasina", "#2F84A0"),
    "twim": ("TWIM", "#6EB0C4"),
    "fetters": ("Fetters", "#B8DCE6"),
    "ifs": ("IFS / Parts Work", "#C94D30"),
    "burbea_imaginal": ("Burbea / Imaginal", "#E78D73"),
    "shadow_work": ("Shadow Work", "#F4C1AE"),
    "mem_recon": ("Memory Recon.", "#94331E"),
    "ipf": ("IPF", "#DB6F52"),
    "active_imag": ("Active Imagination", "#AE3D24"),
    "core_trans": ("Core Transformation", "#F8D8CB"),
    "felt_sense": ("Felt Sense", "#C4841D"),
    "alexander": ("Alexander Tech.", "#E2B04A"),
    "qigong": ("Qigong / Tai Chi", "#F2D68A"),
    "breathwork": ("Breathwork", "#8E5F14"),
    "yoga_nidra": ("Yoga Nidra", "#D49B34"),
    "somatic_exp": ("Somatic Experiencing", "#EBC46B"),
    "tre": ("TRE", "#A87219"),
    "feldenkrais": ("Feldenkrais", "#F6E4B2"),
    "metta": ("Metta", "#6D3E6D"),
    "circling": ("Circling / AR", "#9E6F9E"),
    "aoa": ("AoA", "#C7A1C7"),
    "bio_emotive": ("Bio-Emotive", "#4A264A"),
}


def load(pack: Path = PACK) -> dict:
    monthly = json.loads((pack / "data" / "techniques_monthly.json").read_text())
    with (pack / "data" / "techniques_summary.csv").open(newline="") as fh:
        summary = {row["technique_key"]: row for row in csv.DictReader(fh)}

    all_months = [
        f"{y:04d}-{m:02d}"
        for y in range(2019, 2027)
        for m in range(1, 13)
        if not (y == 2026 and m > 8)
    ]
    start = all_months.index(START)

    raw = {
        k: np.array([monthly[k]["scopes"][SCOPE]["mo_au"].get(m, 0) for m in all_months], dtype=float)
        for k in TECHNIQUES
    }
    smooth = {k: gaussian_filter1d(v, sigma=SIGMA, mode="nearest") for k, v in raw.items()}
    total = np.maximum(1.0, sum(smooth.values()))

    techs = []
    for key, (short, color) in TECHNIQUES.items():
        family = summary[key]["family"]
        assert family in FAMILIES, (key, family)
        techs.append(
            {
                "key": key,
                "label": summary[key]["technique_label"],
                "short": short,
                "family": family,
                "color": color,
                "share": [round(float(v), 3) for v in (100.0 * smooth[key] / total)[start:]],
                "authors": [int(v) for v in raw[key][start:]],
            }
        )

    return {
        "months": all_months[start:],
        "families": [{"name": n, "color": c} for n, c in FAMILIES.items()],
        "techs": techs,
        "meta": {"scope": SCOPE, "sigma": SIGMA, "n_techniques": len(techs)},
    }


if __name__ == "__main__":
    d = load()
    print(len(d["months"]), "months,", len(d["techs"]), "techniques")
