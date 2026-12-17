# Times of UM6P

Prototype 0.1 of the Times of UM6P platform: a streaming-style home for UM6P's shows, podcasts and stories.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## What's in the prototype

- **Nav and the Watch / Read switch**: a normal full-width top bar with the logo on the left, the Watch / Read switch in the middle, and search, language and profile on the right. There are no page links: this prototype is the home page, in Watch or in Read. My List is in the profile menu.
- **Themes and Settings**: dark is the default, a neutral Netflix-style black (#141414) with UM6P orange and sand accents. Settings (profile menu, `#/settings`) switches to the light theme, and also has language, autoplay previews, and clearing watch history or My List. Choices are saved on this device. Colours live as tokens at the top of `src/styles.css`; anything over video or photos uses `.theme-dark` so it stays readable in light.
- **Logo**: a white "LOGO" placeholder in the nav until the official logo arrives (`Logo` in `src/components/Nav.tsx`).
- **Look**: UM6P style, not a streaming-service copy. Rounded forms throughout (radius grows with the surface: 32px sheets and the hero, 16px cards, pills for buttons and chips) and cube motion.
- **Home**: the hero is a full-width rounded video (no blurred background); each editor pick sits on a face of a 3D cube that turns a quarter turn to the next one. The muted trailer fills the whole face, with the title and buttons laid over the bottom corner and the picks in the opposite corner. On phones the video sits on top and the text below it. Rows below: Start here, Top 10, What's Up, every show, Nobel laureates, stories to read, new episodes, the water season, podcasts, Science Pulse, archive, specials.
- **Cards**: every card is a small rounded prism. On hover or keyboard focus it rolls up to its info face (show, date, title, Play, + My List, More). Touch screens tap straight to details.
- **Show details**: trailer, episodes (with seasons for Empower), guests, related stories, more like this.
- **Player**: full-screen YouTube embed that remembers where you stopped, which feeds Continue watching.
- **Read**: lead story, This week at UM6P, and rows by topic; each topic also has its own page (`#/read/campus-life`). Articles open in a light reading view.
- **My List**, **Search** (press `/`), and **EN / FR / ع** interface languages, with Arabic in right-to-left.

## Content

`src/data/catalog.json` holds the real shows, episodes and articles taken from `times-of-um6p-draft-v0.3.html`. Editorial picks (hero slides, Start here, Top 10) live in `src/data/catalog.ts`. The Top 10 is a sample ranking until real view counts exist.

## Stack

Vite, React 19, TypeScript. No backend yet: My List and watch progress are saved in the browser.
