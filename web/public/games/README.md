# Creator games

One JSON file per game. Add `web/public/games/<slug>.json` (lowercase letters, numbers, dashes), push to `main`,
and the game is live at `https://vixenmail.xyz/play/<slug>`. Put her photos and videos next to it, for example in
`web/public/games/<slug>/`, or use any https link. Videos: `.mp4` or `.webm`, vertical. Photos: `.jpg` or `.png`.

Demos: `/play/demo-spin`, `/play/demo-match`, `/play/demo-spot` (see the files of the same name).

## Fields every game has

| Field | What it does |
|---|---|
| `game` | `"spin"`, `"match"` or `"spot"` |
| `title`, `tagline`, `cover` | The intro screen: big photo, title, one line |
| `creator.name`, `avatar`, `link`, `cta` | Shown on every screen; `link` is where her button goes (her page) |
| `code`, `codeTitle` | The prize code shown on wins; `codeTitle` is the text before it |
| `bezel` | Colour of the frame around the full-screen video/photo reveal, or `"holo"` |
| `theme.red`, `deep`, `pink`, `blush`, `cream`, `ink`, `font` | Colours and the title font (any Google Font). Leave out for the VixenGames defaults |
| `sound` | `false` to turn the sounds off |

## Spin the bottle: `"spin"`

| Field | What it does |
|---|---|
| `spin.spins` | How many spins a fan gets |
| `spin.center` | Her photo in the middle of the wheel |
| `spin.slots[]` | The sections, clockwise from the top. Each: `label`, `text`, `media` (video or photo shown full screen when the bottle lands there), `prize: true` to show the code, `again: true` for a free spin |

## Flip & match: `"match"`

| Field | What it does |
|---|---|
| `match.photos` | 6 of her photos: the card faces (12 cards, 6 pairs) |
| `match.video` | Plays behind the board; every pair found clears cards away and sharpens it |
| `match.seconds` | Time limit |
| `match.reward.media`, `title`, `text` | The full-screen reveal on a win. `{moves}` and `{left}` fill in |

## Spot the difference: `"spot"`

| Field | What it does |
|---|---|
| `spot.original`, `spot.changed` | The photo, and the copy with things changed (same size) |
| `spot.size` | `[width, height]` of the photos in pixels |
| `spot.differences[]` | Each change: `x`, `y` (centre, as fractions of the width and height), `r` (radius as a fraction of the width), `label` (shown on the results) |
| `spot.seconds`, `spot.minToReward` | Time limit; how many finds unlock the reward |
| `spot.reward.media`, `title`, `text` | The full-screen reveal. `{found}`, `{total}`, `{score}` fill in |

## Sharing

Every game link unfurls as a card on Reddit, X, Discord, iMessage and WhatsApp. The worker adds the preview tags to `/play/<slug>` from the game's JSON.

- The preview image is `share.image` if it is set. Otherwise it is `/games/share/<slug>-og.png` if that file exists, and otherwise the cover.
- The preview text is `share.text`, else `tagline`.

```json
"share": { "image": "/games/share/jane-og.png", "text": "I changed 5 things. Can you find them?" }
```

Making the cards for a new game: open `/share.html?g=<slug>&f=og` (1200×630, link preview), `&f=post` (1080×1350, Reddit or Instagram post) or `&f=story` (1080×1920, TikTok or IG story). Screenshot the `#c` element at that size once `body[data-ready]` is set. Save the og one as `share/<slug>-og.png`.
