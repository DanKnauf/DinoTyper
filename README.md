# 🦕 Dino Chase Typing Challenge

A retro pixel-art typing game where your typing speed is the only thing standing between you and a hungry T-Rex.

**[▶ Play Now](https://danknauf.github.io/DinoTyper/)**

---

## How to Play

Type the passage as fast and accurately as you can. The T-Rex behind you is always hungry.

- **Type fast** — the faster you type relative to your goal WPM, the more distance opens between you and the Rex
- **Type accurate** — every typo brings the Rex closer. Fix errors with **Backspace** before continuing
- **Reach the Jeep** — finish the passage to escape. Get caught and you get chomped

| Key | Action |
|-----|--------|
| Letter / number keys | Type the passage |
| Backspace | Delete the last character (required to fix errors) |
| Escape | Pause / unpause |

---

## Difficulty

| Mode | Typo penalty | Description |
|------|-------------|-------------|
| Easy | −20px gap | The Rex is sleepy. Mistakes forgiven. |
| Medium | −40px gap | Standard chase. Type clean to survive. |
| Hard | −80px gap | One slip and you're lunch. |

Set your **WPM goal** (5–200) to match your current skill level. Beginners: try 5–10.

---

## Features

- Procedurally drawn pixel-art sprites — no image files, zero dependencies
- Multi-layer parallax scrolling jungle background with volcanoes, trees, clouds, and ferns
- Animated T-Rex with earthy brown/tan palette and horizontal running posture
- Dramatic chomp death sequence with blood particles and screen flash
- Win sequence: man runs to the Jeep and escapes
- Web Audio API chiptune music and sound effects (no audio files)
- WPM tracking with 10-second rolling window
- Accuracy tracking with typo penalty multiplier for consecutive mistakes
- High score table with initials (stored in localStorage)
- Scales to fill any browser window size

---

## Tech Stack

Pure browser — no build step, no dependencies, no server required.

- **HTML5 Canvas** for all rendering (`requestAnimationFrame` game loop)
- **Web Audio API** for procedurally generated chiptune music and SFX
- **Vanilla JavaScript** — `passages.js`, `sprites.js`, `audio.js`, `game.js`
- `Press Start 2P` font via Google Fonts CDN

---

## Run Locally

```bash
git clone https://github.com/DanKnauf/DinoTyper.git
cd DinoTyper
# Open index.html in your browser — that's it
```

No `npm install`. No build. Just open `index.html`.

---

## Project Structure

```
DinoTyper/
├── index.html      ← Game shell, HUD, menus
├── style.css       ← Layout, retro styling, responsive scaling
├── game.js         ← Game loop, state machine, gap physics
├── sprites.js      ← All pixel art drawn procedurally on canvas
├── audio.js        ← Web Audio API — music and all SFX
└── passages.js     ← Typing passages array
```

---

*Built with Claude Code*
