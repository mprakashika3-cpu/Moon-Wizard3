# Moon Wizard

A fantasy 2D action-puzzle platformer built from scratch with **HTML5 Canvas**, **CSS3**, and **JavaScript**.

Manipulate moonlight to reveal hidden platforms, overcome moving shadow obstacles, survive periodic lunar eclipses, collect magical crystals, and conquer the six lunar trials to restore eternal starlight.

---

## Core Gameplay Mechanic

**Moon Wizard (Lunar Manipulation):**
Press **`E`** to channel or extinguish **Moonlight** from the wizard's staff:
- **Dormant:** Hidden lunar platforms appear only as faint astral outlines and cannot be stood upon.
- **Active:** Moonlight illuminates the sky and solidifies hidden platforms with glowing cyan-violet runes, allowing you to cross chasms and reach higher sanctuaries.
- **Energy Management:** Level 1 grants unlimited lunar light for learning; Levels 2–4 drain energy while active and recharge when dormant; Levels 5–6 feature limited energy replenished by **Cyan Moon Orbs**, **Magical Crystals**, and **Checkpoints**.

---

## Six Progressive Levels

1. **Level 1 — Moonlight Awakening** *(Easy)*
   - Interactive tutorial guiding movement, jumping, and moonlight activation.
   - No time pressure or energy drain; learn how hidden platforms materialize.
2. **Level 2 — Shadow Passage** *(Easy to Medium)*
   - Introduces recharging lunar energy, patrolling shadow wraiths/sentinels, and thorn hazards.
3. **Level 3 — Crystal Moon Temple** *(Medium)*
   - Adds collectible magical crystals, crumbling disappearing platforms, and branching upper/lower temple paths.
4. **Level 4 — Eclipse Challenge** *(Medium to Hard)*
   - Introduces periodic **Lunar Eclipses** that briefly suppress moonlight, paired with narrow hidden platforms and faster obstacles.
5. **Level 5 — Shadow Labyrinth** *(Hard)*
   - Multi-tiered maze with branching corridors, limited lunar energy, Moon Orbs, and checkpoints.
6. **Level 6 — Final Lunar Trial** *(Very Hard)*
   - Combines all mechanics and culminates in the **Lunar Guardian Arena**: shatter the 3 Crimson Seals while dodging shadow bolts to unlock the Final Astral Portal and trigger the victory celebration.

---

## Controls

| Key | Action |
| --- | --- |
| `A` / `←` | Move Left |
| `D` / `→` | Move Right |
| `Space` (or `W` / `↑`) | Jump |
| `E` | Activate / Deactivate Moonlight |
| `P` | Pause / Resume |
| `R` | Restart Current Level |

---

## Features & Technical Architecture

- **HTML5 Canvas Rendering:** Custom parallax moonlit skies, shooting stars, moonbeam lighting, drifting nebulae, enchanted forest & ancient temple silhouettes, original animated wizard character with squash-and-stretch physics, glowing rune platforms, particle trails, and screen shake.
- **Responsive Physics & Loop:** Clamped delta-time `requestAnimationFrame` loop, variable jump height, moving platform carry physics, axis-separated AABB collision resolution, coyote time, and jump buffering.
- **HUD & Progression:** Level indicator, score counter with crystal streak combos, timer, moonlight energy bar with low-energy warning & state badge, lives counter, crystal counter, 1–3 Lunar Star ratings, best time records, pause menu, settings modal, game over modal, level complete summary, final victory celebration, and `localStorage` save persistence.
- **Procedural Web Audio & Touch Support:** Built-in synthesized sound effects with volume control and mute toggle (`🔊`/`🔇`), plus responsive on-screen touch controls for mobile and tablet devices.

### Project Structure

```text
Moon-Wizard3/
├── index.html          # Game shell, Canvas stage, HUD, and controls bar
├── css/
│   └── styles.css      # Fantasy theme styling, responsive layout, modals
├── js/
│   ├── constants.js    # Config constants, palette, math/collision helpers
│   ├── audio.js        # Procedural Web Audio API sound effects
│   ├── input.js        # Keyboard input manager
│   ├── background.js   # Parallax sky, moon, eclipse, forest & temple layers
│   ├── particles.js    # Particle bursts, reveal sparkles, floating score text
│   ├── moonlight.js    # Moonlight energy system & periodic Eclipse cycle
│   ├── entities.js     # Platforms, blockers, hazards, crystals, orbs, checkpoints, portal, guardian
│   ├── wizard.js       # Original animated Moon Wizard character & physics
│   ├── levels.js       # Separate level definitions for Levels 1–6
│   ├── ui.js           # Menus, level select, HUD updates, modals
│   └── game.js         # Core game loop, camera, state machine, progression
└── README.md
```

---

## How to Play Locally

1. Clone or download the repository.
2. Open `index.html` directly in any modern desktop browser (Chrome, Edge, Firefox, Safari) — or serve the folder with any static HTTP server.
3. Click **Start Game** to begin **Level 1 – Moonlight Awakening**.
