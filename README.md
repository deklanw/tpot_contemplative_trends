# community-archive-viz

*Note: this is Fable 5.2 / Gemini 4 Neon / Astra 6.2 slop.*

> **Credit:** the data and the idea come from [@exgenesis](https://x.com/exgenesis)
> and the [Community Archive](https://www.community-archive.org/)
> ([TheExGenesis/community-archive](https://github.com/TheExGenesis/community-archive)).
> See the [original post](https://x.com/exgenesis/status/2129698162315067513).

Redesigns of the ranked top-eight area chart of TPOT's contemplative practices,
drawn from the TPOT techniques remix pack.

## Chart variants

`figures/variants/index.html` is a self-contained, hover-able gallery of nine
redesigns (ribbon, spindle, share lines and small multiples, fixed stack,
variable-width bump, lasagna, horizon, braid, RankExplorer). Static exports are
in `figures/variants/png/`, and outside reviews of the first render are in
`figures/variants/reviews/`.

To rebuild:

```sh
unzip data/tpot-techniques-remix-pack.zip -d data/remix-pack
uv run python -m community_archive_viz.variants.build   # writes figures/variants/index.html
uv run python -m community_archive_viz.variants.shots   # PNG exports (needs Edge, run from WSL)
```

## Hosting

The gallery is served from Cloudflare Workers static assets at
https://tpot-contemplative-charts.deklanw.workers.dev. `wrangler.jsonc` points
at `figures/variants/`, and `figures/variants/.assetsignore` keeps the reviews
out of the upload. To publish an update after rebuilding:

```sh
npx wrangler deploy
```

From Windows PowerShell with the repo on the WSL drive, wrangler cannot start
in a `\\wsl.localhost\...` folder, so run it from a `C:\` folder and pass the
repo path with `--cwd`.

## Source

The source lives in `src/community_archive_viz/variants/`: `prep.py` shapes the
data, `web/charts.js` draws the charts, `build.py` inlines everything into one
HTML file.
