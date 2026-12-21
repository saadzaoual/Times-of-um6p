# Times of UM6P

Prototype 0.4 of the Times of UM6P platform: a streaming-style home for UM6P's shows, podcasts and stories.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## What's in the prototype

- **Brand**: visuals follow the brand guidelines *Charte graphique Times of UM6P* v1.0 (Dec 2026) and its kit in `../charte-times-of-um6p/`. Screen black #0A0A0A with #141414 / #1F1F1F / #2B2B2B surfaces, Rouge Times #E63C17 for progress and "New episode", white primary buttons, Playfair Display for editorial titles and Poppins for the interface (Readex Pro covers Arabic). Corners: 4px cards, 6px buttons, 12px sheets, pills for chips. One easing curve, `cubic-bezier(.2,.8,.2,1)`, at 150/300/500 ms. All of it lives as tokens at the top of `src/styles.css`.
- **Brand files**: the official logos (`public/brand/logos/`, SVG) and the kit's key visuals and posters (`public/brand/art/`). The favicon is the red "of" alone on black. Programme logos and art are mapped to shows in `BRAND` in `src/data/catalog.ts`; a show without one gets its name in heavy Poppins.
- **Nav and the Watch / Read switch**: the Times of UM6P logo on the left, the Watch / Read switch in the middle, and search, language and profile on the right. No page links: this prototype is the home page, in Watch or in Read. My List and Settings are in the profile menu. The bar is transparent over the billboard and turns black when you scroll.
- **Themes and Settings**: dark is the default. Settings (`#/settings`) switches to a light theme (paper #F5F2EE, ink #1C1C1B), and also has language, autoplay previews, and clearing watch history or My List. Choices are saved on this device. The guidelines say the screen is always dark: light mode is kept because it was asked for. Anything over video or photos uses `.theme-dark` so it stays dark in light mode.
- **Home**: the billboard is full width, 21:9, with the guidelines' left and bottom scrims, the programme logo, synopsis, Play and More info. Each editor pick sits on a face of a 3D cube that turns to the next one, and its muted trailer fades in. On phones the video sits on top, 16:9, with the text below. Rows below: Continue watching, Times Originals (the six programmes of the kit, three marked Coming soon), Start here, Top 10, What's Up, every show, Nobel laureates, stories to read, new episodes, the water season, podcasts, Science Pulse, archive, specials.
- **Cards**: 16:9 tiles and 2:3 posters with 4px corners. After a 250 ms hover (or keyboard focus) a card grows to 1.08 with a shadow and an action panel (Play, + My List, More). Touch screens tap straight to details. Rows show 2.3 to 6.3 cards depending on width.
- **Top 10**: an outlined Playfair numeral behind each poster.
- **Show details**: trailer, episodes (with seasons for Empower), guests, related stories, more like this.
- **Player**: full-screen YouTube embed that remembers where you stopped, which feeds Continue watching.
- **Read**: lead story, This week at UM6P, and rows by topic; each topic also has its own page (`#/read/campus-life`). Articles open in a paper-and-ink reading view with Playfair titles.
- **My List**, **Search** (press `/`), and **EN / FR / ع** interface languages, with Arabic in right-to-left.

## Content

`src/data/catalog.json` holds the real shows, episodes and articles taken from `times-of-um6p-draft-v0.3.html`. Editorial picks (hero slides, Start here, Top 10) live in `src/data/catalog.ts`. The Top 10 is a sample ranking until real view counts exist.

## Stack

Vite, React 19, TypeScript. No backend yet: My List and watch progress are saved in the browser.
