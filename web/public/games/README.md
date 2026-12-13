# Creator games

One JSON file per creator. Add `web/public/games/<slug>.json`, push to `main`, and the game is live at
`https://vixenmail.xyz/play/<slug>`. Use lowercase letters, numbers and dashes in the slug.

Video for the creator: `node scripts/record-game.mjs <slug>` (the game plays itself; saves `videos/<slug>/<slug>.mp4`).
Preview the autoplay in a browser: `https://vixenmail.xyz/play/<slug>?auto=1`.

## Fields

| Field | What it does |
|---|---|
| `game` | `"match"`: memory match; every pair found sharpens the hidden reveal photo |
| `creator.name`, `handle`, `avatar`, `cover` | Shown on the intro; `cover` is the big intro photo |
| `creator.link`, `cta` | The button on the win and game-over screens (her page) |
| `skin` | `"photocard"` (glossy card), `"mac"` (retro window), `"noir"` (dark luxe) |
| `font.display`, `font.body` | Any Google Fonts family name, e.g. `"Anton"`, `"Silkscreen"`, `"VT323"`, `"Playfair Display"` |
| `colors.bg`, `panel`, `accent`, `text`, `muted` | Any CSS colors |
| `background.image`, `color`, `blur`, `dim`, `pattern` | Atmosphere behind everything; `pattern`: `grid`, `dots`, `checker`, `scanlines`, `none` |
| `watermark.text`, `opacity` | Tiled on card backs and the intro photo, and in the corner |
| `sound.theme`, `volume` | `glass`, `arcade` or `soft`; all sounds are generated, no files |
| `photos` | Her photos; these are the card faces. Need at least as many as the biggest level's pairs |
| `levels` | `[{ "cols": 3, "rows": 2, "seconds": 30 }, ...]` played in order; cols × rows must be even |
| `reveal.image` | The photo hidden under the board, fully revealed on a win |
| `prize.title`, `code`, `link` | Shown on the win screen (tap to copy the code) |
| `copy.title`, `tagline`, `win`, `lose` | All the words |
| `credit` | Small text in the corner (photo credits) |

Photos must be URLs the browser can load (her own hosting, or upload to our media bucket).

## Darts (`"game": "darts"`)

Her photo is the board; one spot on it (her nose, her heart…) is the bullseye. Set the spot at `/aim`: paste her photo link,
tap the spot, zoom so the photo fills the board, copy. Board geometry and scoring come from `@dartbot/dartboard` (MIT).

| Field | What it does |
|---|---|
| `darts.image`, `spot`, `zoom` | From `/aim` |
| `darts.darts`, `target` | How many darts, and the score that wins |
| `darts.bullText` | What pops up on a bullseye, e.g. `"RIGHT ON MY NOSE!"` |
| `darts.wire` | Colour of the thin lines over her photo |
| `darts.sway` | How much the aim trembles (1 = normal) |
| `darts.dart.preset` | `classic`, `cupid` or `pin`; `color` and `scale` change them |
| `darts.dart.image`, `width`, `ratio`, `tip` | Her own dart: any SVG/PNG link, its width, height ÷ width, and where its point is (fractions) |
