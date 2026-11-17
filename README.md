# Teaching slides

This repository uses [Slidev](https://sli.dev/) for presentations and [slidev-decks](https://github.com/afonsojramos/slidev-decks) to manage multiple decks.

## Setup

```bash
bun install
```

The `sd` script runs `slidev-decks` through `bunx`.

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

For deployment under a URL prefix, use the appropriate `--base` option; see the [slidev-decks documentation](https://github.com/afonsojramos/slidev-decks#usage). The existing `bun run build`, `bun run dev`, and `bun run export` scripts still target the root `slides.md`, not the decks in `decks/`. Netlify and Vercel currently use that single-deck build; deploying all decks requires updating their build and routing configuration.
