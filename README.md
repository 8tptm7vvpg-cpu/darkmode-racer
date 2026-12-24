# DARKMODE RACER · 0.2.0

An original, responsive HTML5 pixel-art arcade racer by DARKMODE. Three circuits, three drivers, no external frameworks, API keys, or network-dependent art. All music and effects are original generated audio distributed as small MP3 files.

## Play
- Hold the green trackball to accelerate; drag from the press origin in the absolute direction to steer. Release to coast.
- Tap **BOOST** (yellow) to get a burst of speed. Hold to keep boosting while driving. Unlimited uses, no inventory. Cyan on-track pickups also grant boosts.
- Hold **E-BRAKE** (pink) while steering to loosen grip and swing the rear through a corner. Release for traction.
- Keyboard: arrows / WASD drive in the chosen direction; Space drives straight; Shift boosts; B emergency-brakes; P pauses.
- Music begins on the first race started with a user gesture, subject to browser audio policy. SOUND ON/OFF controls both music and effects; preference is saved locally.
- After 30 seconds without input, the cabinet enters demo mode and cycles through the tracks. Touch or press a key to return to your selected race. Demo times do not count as personal records.
- Select the track or menu to select Rookie, AM, Pro, or change gravity and grip. Start Race applies these options.

## Courses
- **Dust Devil:** an open 1970s-inspired trail 4×4 on a figure-eight with a raised jumping crossover and dirt bumps. The crossing uses separate arc positions so vehicles cannot skip laps by changing branches.
- **Iron Mile:** loose dirt flat-track oval, with 1970s-inspired flat-track motorcycles. Lower tire grip makes this circuit more drift-oriented.
- **Midnight Run:** an original paved tri-oval-inspired night circuit with neon buildings, streetlights and long-hood 1970s sports coupes.

All feature generated pixel sprites, three color variants and three animation frames. The arcade dynamics model uses lateral inertia, speed, drag, tunable tire grip and gravity, plus a defined jump clearance at the figure-eight crossing. It is not a real-world vehicle dynamics simulation.

## GitHub Pages deployment
Extract the ZIP and upload its **contents** to your repository root, replacing `index.html`, `style.css`, `game.js`, and `tracks.js`. Upload the complete `audio/` directory. No build step. Tests and this README are optional for hosting. The relative URLs work in GitHub Pages subpaths. The version is visible on the intro and cabinet footer.

## Add a track
Append a definition in `tracks.js` with a unique ID, discipline, vehicle type (`jeep`, `bike`, or `street`), palette, seed, width, closed ordered points in 336×300 coordinates, asphalt progress ranges, bumps and physics values. For circuits with an intentional crossing, optionally define `crossing: {overPoint, underPoint, span}` where point indices designate the two passes through the intersection, and span is the jump's half-length along the raised route. Keep unrelated segments adequately separated. Race Select and track rendering update automatically.

## Testing
Run `node tests/simulation.cjs` in the extracted directory or source repository. Tests synthetically drive the player and CPUs to the finish at every track and difficulty, and verify crossover jump clearance, boost, E-brake and demo behavior. Real-device multi-touch responsiveness and audio playback remain playtesting targets.
