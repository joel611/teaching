# Teaching slides

This repository uses [Slidev](https://sli.dev/) for presentations and [slidev-decks](https://github.com/afonsojramos/slidev-decks) to manage multiple decks.

## Setup

```bash
bun install
```

This is a Bun workspace. A deck that needs its own dependencies can have a `package.json` in its directory; other decks use the root dependencies.

The `sd` script runs `slidev-decks`.

## Decks

Put each lesson in its own directory under `decks/`, with a `slides.md` entry file:

```text
decks/
├── 01-agentic-dev/
│   └── slides.md
└── 02-next-lesson/
    └── slides.md
```

`slidev-decks` auto-discovers decks in `decks/`; it does not auto-discover a `lessons/` directory. Add `title`, `date`, and `author` to a deck's frontmatter to show metadata in the picker and list.

```bash
bun run sd list               # list available decks
bun run sd                    # pick a deck interactively
bun run sd 01-agentic-dev     # start a deck by name or fuzzy match
bun run sd new                # create a deck with the interactive wizard
```

Pass additional Slidev options after the deck name, for example `bun run sd 01-agentic-dev --port 3031`.

## Build and export

```bash
bun run sd build 01-agentic-dev  # build one deck
bun run sd build --all          # build all decks into dist/<deck-name>/
bun run sd export 01-agentic-dev # export one deck
```

The `bun run build`, `bun run dev`, and `bun run export` scripts target the root `slides.md`, not the decks in `decks/`.

## Deploy

Every push to `main` deploys all decks to GitHub Pages through `.github/workflows/deploy.yml`. The site root is an index page that lists every deck, using the `title`, `date`, and `author` from its frontmatter.

One-time setup: in the repository settings, under Pages, set the source to **GitHub Actions**.

```bash
bun run build:pages  # build the same site locally into dist/
```

The base path `/teaching/` in the `build:pages` script must match the repository name.
