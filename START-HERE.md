# DARKMODE RACER · 0.1.2

An original HTML5 pixel-art arcade racing prototype by DARKMODE. No frameworks, dependencies, external art, or API keys.

## 0.1.2 update
- Padded custom 8-bit pixel-art marquee and intro, with a chrome sweep and three detailed racing vehicle illustrations.
- Two-line driving instructions centered inside the red trackball.
- Gameplay and track definitions unchanged.

## 0.1.1 update
- Full-width aligned italic wordmarks, smoother chrome reflection and CSS-drawn directional/play controls.
- Perfectly centered trackball. Gameplay and track data are unchanged.

## Play
Open `index.html` in the extracted GitHub Pages ZIP, or `dist/index.html` in the hosted-source repository, in a modern browser. The 9:16 cabinet stays in portrait on every display. The three-scene intro ends automatically or can be skipped.
- Hold the red trackball to accelerate. Drag from your initial press in the direction you want to face; move back to the press origin to keep the current heading. Release to coast.
- The D-pad and arrow/WASD keys can steer and accelerate; Space accelerates straight ahead; P pauses.
- Tap/click the track name or menu for three tracks, speed levels, and the Physics Lab. Select Start Race to apply the changes.
- Collect cyan lightning pickups for temporary speed boosts. Three laps, one green player and two CPU competitors.

## Deployment
Copy the extracted ZIP contents (or the **contents** of `dist/` in the hosted-source repository) into the root of a GitHub Pages repository (or any static web host). Enable Pages on the chosen branch/root. There is no build step. All asset URLs are relative. Alternatively, open the index directly on desktop.

## Add a track
Add an object to `tracks.js` (inside `dist/` in the hosted-source repository) with a unique ID, title, discipline, vehicle type (`jeep`, `bike`, or `street`), color palette, seed, radius/width, a closed ordered array of centerline points in 336×300 coordinates, asphalt progress ranges, bumps, and physics values. Every circuit is rendered from the definition and automatically appears in Race Select. Keep non-adjacent track sections far enough apart (roughly track width plus shoulder) to avoid ambiguous collision/position detection.
Vehicle sprite frames are generated in `game.js`; colors are the same across all classes. The physics model uses arcade-oriented steering, lateral inertia, traction, speed, drag and a gravity-dependent bounce, rather than a full vehicle-dynamics simulation.

## Initial tuning
Rookie=0.83×, AM=1.00×, Pro=1.24×. Gravity defaults to 1.00 g; the tire-grip multiplier defaults to 100%. Changes are applied when starting a new race. Best times are stored on the device, per track and level. Mobile touch feel remains an iterative tuning target.

## Smoke test
From this directory, run `node tests/simulation.cjs`. It checks synthetically guided player completion and CPU completion across all three tracks and all three difficulty levels; it is not a replacement for real-device playtesting.
