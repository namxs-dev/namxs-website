# namxs-website frontend

The site itself: a static single-page app. See the [repository README](../README.md) for what it shows.

## Stack

- React 19 with the React Compiler, TypeScript (strict)
- Vite 8, Tailwind CSS v4, Vitest
- lucide-react (icons); Space Mono, self-hosted (`src/assets/fonts`)
- A C++ chess engine compiled to WebAssembly, running in a Web Worker

## Commands

Node.js 22.12 or newer.

```sh
npm ci          # install from the lockfile
npm run dev     # start the dev server
npm run lint    # run ESLint
npm test        # run the unit tests
npm run build   # type-check and build to dist/
npm run preview # serve the production build locally (without the headers in vercel.json)
```

## Layout

```
vercel.json           security headers and caching
public/               icons, link-preview image, robots.txt
src/
  App.tsx             hero, sheet and dock positions; which tab is open
  tabs.ts             tab ids, labels, links and page titles
  index.css           fonts, base typography and the two animations
  content/            page copy, as typed data
  components/         hero, dock, cards, tab pages and project diagrams
  chess/
    protocol.ts       messages between the page and the worker, validated on both sides
    engine.worker.ts  owns the engine; the only code that calls WebAssembly
    engineClient.ts   starts, restarts and cancels the worker
    book.ts, bench.ts opening book and the in-browser benchmark
    engine/           generated engine build, see its README
    ui/               board, controls, telemetry and game state
```

## Notes

- **Tabs are URL hashes** (`#projects`), so links, refresh and back work without host configuration. `#chess/bench` opens the Chess tab at its benchmark.
- **The engine blocks its worker while it searches.** Cancelling means replacing the worker and replaying the game in the new one; `engineClient.ts` hides this.
- **Content-Security-Policy:** only same-origin files are allowed. Anything loaded from another host has to be added in `vercel.json`, and only shows as blocked where those headers are served.
- **Link previews** use the production domain that Vercel provides at build time.
