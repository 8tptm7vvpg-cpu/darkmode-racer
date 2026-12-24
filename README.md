# DARKMODE RACER · 0.3.0

Original, responsive HTML5 pixel-art arcade racer by DARKMODE. Three circuits, nine courses, three drivers. No external frameworks, API keys, or network-dependent art. The original soundtrack and effects from v0.2.0 remain bundled as small MP3 files.

## Circuits & courses

| Circuit | Course 1 | Course 2 | Course 3 |
|---|---|---|---|
| Off Road | Dust Devil — figure eight | Dust Devil Classic — original desert course | Badlands X — main straight, jumps, raised crossover, banked hairpins |
| Motorcycles | Iron Mile — dirt oval | Iron Mile Classic — original mixed-surface course | Rhythm Ridge — tabletop jumps, rhythm rollers, banked berms |
| Street Racing | Midnight Run — night tri-oval | Midnight Run Classic — original street course | Neon Grid — luminous downtown grid, long avenue, repeated 90-degree turns |

The original three course centerlines and surface definitions are retained in Course 2. The newer Course 3 dirt layouts adapt the supplied track plans to the 336×300 game canvas. Neon Grid is an original street layout with straight avenues and rounded turns. Current 1970s-inspired vehicles, green driver/trackball, CPU colors, boost, brake, music, pause, and adjustable physics remain unchanged in concept.

## Play
- Choose **CIRCUITS** from the track name or menu; select one of the 3 circuit tabs, then one of its 3 courses. Choose a difficulty and Start Race.
- Hold the green trackball to accelerate; drag from the press origin in the absolute direction to steer. Release to coast.
- Tap **BOOST** (yellow) for a burst of speed. Hold to keep boosting while driving. Unlimited uses. Cyan track pickups also grant boosts.
- Hold **E-BRAKE** (pink) while steering to loosen grip and swing the rear through a corner. Release for traction.
- Keyboard: arrows/WASD drive in the chosen direction; Space drives straight; Shift boosts; B emergency-brakes; P pauses.
- Music begins after the first race is started with a user gesture, subject to browser audio policy. SOUND ON/OFF controls music and effects; preference is saved locally.
- After 30 seconds without input, demo mode cycles through all nine courses. Touch or press a key to return to the selected course. Demo times do not count as personal records.
- Gravity and grip remain adjustable in the Physics Lab. Individual course best times are stored separately.

## GitHub Pages deployment
Extract the ZIP. Upload its **contents** to your existing repository root, replacing `index.html`, `style.css`, `game.js`, and `tracks.js` and retaining/uploading `audio/`. No build step. Tests and this README are optional for hosting. Relative URLs work in GitHub Pages subpaths. The version is visible in the cinematic and cabinet footer.

## Add a course
In `tracks.js`, append a course to a named circuit in `RACER_CIRCUITS`. Each course has a unique ID, name, description, discipline, vehicle type (`jeep`, `bike`, or `street`), palette, seed, width, closed ordered points in 336×300 coordinates, asphalt progress ranges, bumps and physics values. The flattened catalog generates the course selector and demo order.
- Optional `crossing: {overPoint, underPoint, span}` designates the two passes through the same intersection and half-length of the raised jump. Arc-constrained positions prevent a vehicle from switching branches or collecting a boost on the other branch.
- Optional `features: [{at, kind}]` creates tabletop, large jump, rollers or double jump at a spline control point, with speed/gravity-responsive height.
- `rounded` creates radius-limited, truly straight city-block roads; use it for non-crossing, non-jump routes. `tight` enables tighter-course driving adjustments, compact start grids and reduced sprite size. `theme: 'neon'` uses the downtown pixel art renderer.

## Testing
Run `node tests/simulation.cjs` in the extracted package or site repository. Tests synthetically guide the player and simulate CPU completion across 27 course/difficulty combinations, verify separate raised/ground crossing heights, unlimited boost, brake control and demo completion/cycle/wake. Browser preview verifies course selection and rendered layouts. Actual phone multitouch and fine-grained handling remain playtesting targets.
