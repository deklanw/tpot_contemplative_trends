### Redesign-by-Redesign Review

**1. Ribbon chart** ([ribbon.png](../png/ribbon.png))
- **Verdict:** Partly fixes broken bandsâ€”continuous inside the top eight, but still vanishes into "18 others"; best shows quarterly overtakes alongside approximate share.
- **Defects:** Duplicate, colliding inline labels (`Memory Recon.` twice in 2020; `Shadow Work` twice, colliding with `Jhourney` in late 2024; `Felt Sense` dark-on-dark in 2022; `Circling / AR` spilling off its 2024 sliver). Dense crossing tangle at left (2019â€“21) and bottom-right (2024â€“26). Pale fills (`Core Transformation`, `Shadow Work`, `Qigong`, `AoA`) wash out against cream/grey; dark family hues blur together. Missing y-axis % scale and family legend; silently drops Jun 2019.
- **Top fix:** Strip inline labels from narrow/transient bands (ranks 5â€“8) and add a y-axis percentage scale plus a family colour legend.

**2. Battleship curves** ([battleship.png](../png/battleship.png))
- **Verdict:** Fully fixes broken/vanishing bands across all 26 practices; best answers each practice's complete era, peak, and revival story.
- **Defects:** Sub-3% practices (`Active Imagination`, `Fetters`, `Somatic Experiencing`, `Yoga Nidra`, `TWIM`, `Fire Kasina`, `TRE`) shrink into 1â€“2 px hairlines swallowed by their protruding black peak ticks. Edge peak ticks (`Jun 2019` on `TMI`/`Felt Sense`; `Aug 2026` on `Qigong`/`AoA`) blend into borders. Pale fills (`Feldenkrais`, `Core Transformation`, `Fetters`) lack contrast; symmetric widths make cross-lane size comparisons imprecise; uneven row spacing crowds `Somatic Experiencing`â€“`TRE`.
- **Top fix:** Standardize row heights with faint lane tracks and replace oversized vertical peak bars on hairline curves with small dots above the band.

**3a. Share lines** ([lines.png](../png/lines.png))
- **Verdict:** Fully fixes broken bands for the three rivals; best answers exact monthly crossover dates and lead margins.
- **Defects:** Misleading early-period omission: `TMI`, `Felt Sense`, and `Alexander Tech.` led during 2019â€“2020 but sit unlabeled in the beige background spaghetti, making *"IFS loses the lead"* imply IFS led from the start. The 23 grey lines form unreadable bottom-third clutter (0â€“6%). The vertical callout line points only to Jul 2023 (ignoring Sep 2023); clustered crossover circles in mid-2023 and early 2020 nearly merge; `Metta` purple and `Jhanas` teal have close luminance.
- **Top fix:** Label/highlight the 2019â€“2020 leaders (and mark when IFS *took* #1 in Sep 2020) while replacing the 23-line cobweb with a subtle grey envelope.

**3b. Small multiples** ([multiples.png](../png/multiples.png))
- **Verdict:** Fully fixes broken/vanishing bands on a true shared baseline; best answers accurate curve shape and true relative magnitude across all 26 practices.
- **Defects:** Shared 0â€“25% scale flattens ~10 sub-4% modalities into near-flat bumps. Ragged 7/7/8/4 layout makes row 3 (`Qigong`) jut past the right margin and leaves half of row 4 empty. Peak labels crowd the `20%` tick on `TMI`, clip right on `Qigong`, and round inconsistently (integers â‰¥10%, one decimal <10%). No end-value readouts.
- **Top fix:** Square up the grid to a uniform column count with taller panels, and standardize all peak labels to one decimal place.

**4. Fixed-order family stack** ([stack.png](../png/stack.png))
- **Verdict:** Fully fixes broken/vanishing bands to 100%; best answers how the four families divide total share over time.
- **Defects:** Wavy baselines distort every band above `IFS`. Stacking 4â€“8 same-hue shades makes ~15 unlabeled thin slivers unidentifiable against the tiny top legendâ€”and fails red-green colour-blind separation between `Imaginal` oranges and `Somatic` ochres. Four brief `Leader` strip slices (`TMI` Jun '19, `Alexander Tech.` May '20, `Felt Sense` Junâ€“Aug '20, `Metta` Julâ€“Aug '23) are completely unlabeled. Low-contrast white text on `Jhourney` and `Circling / AR`.
- **Top fix:** Group minor sub-3% modalities into one "Other" band per family and add callout labels for the brief leader-strip periods.

**5. Variable-width bump chart** ([bump.png](../png/bump.png))
- **Verdict:** Fixes breaks inside the top eight and makes entries/exits explicit via bottom tails, though modalities still vanish below 8th; best answers rank climbs and falls.
- **Defects:** Severe label collisions across ranks 4â€“8 (`Alexander Tech.`, `Circling / AR`, `Qigong`, and duplicated `Memory Recon.`/`Shadow Work` slice directly across crossing curves). Top `#1` callouts are badly misplaced horizontally: *"IFS takes #1 at 20%"* sits over Q1 '20 (3 quarters early, above Felt Sense), *"Jhanas takes #1 at 16%"* over Q2 '24 (2 quarters late). Chaotic tie-swap loops in ranks 5â€“8; washed-out pale ribbons; no family legend; drops Jun 2019.
- **Top fix:** Anchor the three `#1` callouts to their exact crossover quarters with pointers, and remove colliding rank 4â€“8 inline labels.

**6. Lasagna plot** ([lasagna.png](../png/lasagna.png))
- **Verdict:** Fully fixes broken/vanishing bands in minimum space; best answers fast whole-corpus scanning for eras, absences, and revivals.
- **Defects:** Uses one teal ramp for every family despite four coloured family squares on the headers, erasing family distinction. The âˆš-scale compresses high valuesâ€”15% and 23% look almost identically dark navyâ€”making leader changes unreadable; 0â€“1% cells vanish into the cream background. White peak dots are faint on mid-tones (`Burbea`, `Circling`) and jammed against edges on Jun '19/Aug '26 peaks.
- **Top fix:** Give each family its own lightness-matched sequential ramp (or drop the misleading family colour chips) and add a top leader indicator.

**7. Horizon chart** ([horizon.png](../png/horizon.png))
- **Verdict:** Fully fixes broken/vanishing bands while retaining curve shape in heatmap height; best answers compact comparison of all 26 trajectories including small rises.
- **Defects:** High reader decoding cost compounded by an incomplete legend (only `0â€“6%` and `18â€“24%` are labeled; no folding diagram; swatch rows lack family names). Band 1 (`0â€“6%`) is too paleâ€”especially `Somatic` tan on warm grey (`Yoga Nidra`, `TRE`, `Somatic Experiencing`), which nearly disappears. Peak dates on the right have no matching dot/tick on the curves.
- **Top fix:** Add a visual folding key with all four band thresholds, add a thin darker top-edge stroke to band 1, and mark each peak on its row.

**8. Braided graph** ([braid.png](../png/braid.png))
- **Verdict:** Fixes broken bands for four rivals on a shared zero baseline (omitting 22 others); best answers visual-weight comparison of the top four empires.
- **Defects:** Hard vertical colour-flip seams at every crossover (e.g., 2021â€“22 teal/amber blocks, 2024â€“25 red/purple stripes) create distracting cut-like artifacts. Near-ties leave razor-thin slivers; `Metta 17.4%` sits ambiguously *inside* IFS's red fill; `Felt Sense` lacks a peak label; right-hand `IFS 8.8%` and `Felt Sense 8.4%` nearly collide. Omits early leader `TMI`; dark rust-red vs ochre struggles under deuteranopia.
- **Top fix:** Replace opaque braided fills with lines (or low-opacity fills + crisp top strokes) and move `Metta 17.4%` onto its own peak with a leader line.

**9. RankExplorer rank groups** ([rankexplorer.png](../png/rankexplorer.png))
- **Verdict:** Does *not* fix broken bands (drops individual series entirely); best answers whether a stable top-8 share masks constant churn underneath.
- **Defects:** Individual practice histories vanish; rank 4â€“8 and 9â€“26 churn bars are anonymous. Tilted top-3 labels crowd at `Q4 '19`/`Q1 '20` and `Q2 '22`/`Q3 '22`, and `Q3 '26` overflows the right margin. Grey bars blend weakly into grey band fills; `Q3 '19` has an unexplained blank column; blue/red-orange churn colours clash semantically with the teal/red family palette used in charts 1â€“8. Drops Jun 2019.
- **Top fix:** Switch churn colours away from the family hues, label major rank 4â€“8 movers, and footnote `Q3 '19` as the baseline quarter.

---

### Ranking (for "a history of each practice's rise and fall")
1. **3b Small multiples** â€” most accurate, undistorted view of every practice's shape and relative size.
2. **2 Battleship curves** â€” preserves all 26 unbroken in an immediately readable era-by-peak narrative.
3. **3a Share lines** â€” unmatched clarity on exact head-to-head empire succession, though narrow in scope.
4. **7 Horizon chart** â€” compact and shape-preserving for all 26, held back by decoding friction.
5. **6 Lasagna plot** â€” best whole-dataset scan for eras, but colour encoding blurs magnitudes and leaders.
6. **4 Fixed-order stack** â€” strong family-level overview, but wavy baselines and unreadable slivers hurt individual tracking.
7. **1 Ribbon chart** â€” shows rank and share together for leaders, but lower ranks tangle and still vanish.
8. **5 Variable-width bump** â€” clear rank jumps, ruined in current form by label collisions and misplaced callouts.
9. **8 Braided graph** â€” only four series, and vertical colour-flip seams reintroduce jarring visual cuts.
10. **9 RankExplorer** â€” answers a different (churn) question rather than individual practice histories.

**Publication pick:** Lead with **3b Small multiples** (after squaring its grid) so every practice gets an honest, unbroken history. Pair it with **3a Share lines** (highlighting the 2019â€“2020 leaders) for exact empire-succession timing, and **4 Fixed-order stack** (with minor practices grouped) to show family-level totals summing to 100%.

---

### Factual Spot-Check against [data.json](../data.json)

1. **Peaks (charts 2, 3a, 3b, 6, 7, 8):** IFS `23.0%` Jan 2021 (`months[19]` = `23.025`), Jhanas `22.2%` Jul 2024 (`months[61]` = `22.226`), Metta `17.4%` Mar 2022 (`months[33]` = `17.355`), Felt Sense `17.3%` Jun 2019 (`months[0]` = `17.315`). **Verified** (3b rounds â‰¥10% peaks to integers).
2. **Aug 2026 end values (charts 3a, 8):** `months[86]` gives Jhanas `15.662` (`15.7%`), Metta `11.491` (`11.5%`), IFS `8.771` (`8.8%`), Felt Sense `8.433` (`8.4%`). **Verified.**
3. **Who leads when (chart 3a & quarterly charts 1, 5, 9):**
   - Chart 3a *"IFS loses the lead: Metta (Jul 2023), then Jhanas (Sep 2023)"*: `months[48]` Jun '23 IFS `14.859` > Metta `14.664`; `months[49]` Jul '23 Metta `14.567` > IFS `14.236`; `months[51]` Sep '23 Jhanas `14.548` > Metta `14.422`. **Verified.**
   - **Coverage mismatch in charts 1, 5, 9:** All three silently drop `Jun 2019` (`months[0]`, where `TMI` led at `18.128%` over `Felt Sense` `17.315%`)â€”confirmed because Q3 '19 `TMI` averages `12.83%` (printed `13%`), not `14.15%`â€”while retaining the 2-month partial `Q3 '26` (where `Qigong` `9.00%` edges `IFS` `8.92%` for #3). Chart 5's takeover numbers (`20%` Q4 '20 = `19.69%`; `14%` Q3 '23 = `14.48%`; `16%` Q4 '23 = `16.34%`) are numerically right, **but visually mispositioned** by 2â€“3 quarters.
4. **Chart 4 family shares (`Jun '19 â†’ Aug '26`):** Imaginal `25.63â†’24.44%`, Somatic `25.40â†’31.38%`, Emptiness `26.83â†’25.01%`, Heart `22.13â†’19.17%` match `26â†’24%`, `25â†’31%`, `27â†’25%`, `22â†’19%`. **Verified.**
5. **Chart 9 subtitle:** Over the 29 quarters (`Q3 '19â€“Q3 '26`), the top-8 total ranges from `69.46%` (Q4 '25, `months[76..78]`) to `82.00%` (Q2 '22, `months[34..36]`) â†’ **69%â€“82% verified**; **16 of 26** distinct modalities held a top-8 slot (next closest, `IPF`, peaked at `3.19%` in Q2 '25, below #8) â†’ **verified**; **only 2** (`IFS`, `Felt Sense`) stayed top-8 every quarter (`Metta` was 11th in Q3 '19 at `3.92%`; `Jhanas` fell to 9th in Q1 '20 at `5.37%`) â†’ **verified** (caveat: excludes dropped `Jun 2019`).

