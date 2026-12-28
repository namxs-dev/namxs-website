# namxs.com

Single-page portfolio for namxs. A cream "paper" canvas with a rounded content sheet and a floating bottom dock for navigating between Home, Projects, Chess, Skills, About and Contact.

## Stack

- React 19 and TypeScript (strict)
- Vite 8
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- framer-motion (opacity and position transitions)
- lucide-react (icons)
- Space Mono, self-hosted (`src/assets/fonts`)

## Requirements

Node.js 22.12 or newer.

## Scripts

```sh
npm ci          # install from the lockfile
npm run dev     # start the dev server
npm run build   # type-check (tsc -b) and build to dist/
npm run lint    # run ESLint
npm run preview # serve the production build locally
```

## Layout

```
public/               static assets (favicon)
src/
  App.tsx             layout, hero/dock/sheet positioning, tab state
  tabs.ts             tab ids and the TabId type
  index.css           theme tokens and base typography
  components/
    BrandHero.tsx     logo, wordmark and tagline (the wordmark returns Home)
    LoadingScreen.tsx short intro that mirrors the hero geometry
    Navigation.tsx    floating bottom dock
    ContentArea.tsx   content for each tab
    SnoutMark.tsx     logo mark (inline SVG)
    bento/            BentoGrid and BentoCard
```
