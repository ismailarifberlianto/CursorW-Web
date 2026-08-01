# PRD: TypeBeat — 2-Player Typing Rhythm Game

> **Tagline:** Guitar Hero, but you type words with someone you love.  
> **Build budget:** ~2 hours  
> **Deploy:** Vercel (client) · Railway (server)

---

## 1. Product Summary

### 1.1 What We're Building

A real-time, 2-player browser game where words scroll toward a hit zone (Guitar Hero style). Each player types the word before it crosses the line. Score = speed + accuracy. Three difficulty tiers control word count and complexity.

### 1.2 Target User

Couples, friends, or workshop pairs who want a quick competitive typing game in the same room (same browser session or two devices in one room code).

### 1.3 Success Criteria (MVP)

| Criteria | Definition |
|----------|------------|
| Playable | 2 players join one room, pick difficulty, play one round, see winner |
| Real-time | Both players see synced word lanes and live scores |
| Deployable | Client on Vercel, server on Railway, env vars only |
| Visual | Neon arcade aesthetic — readable, animated, memorable |
| Scope | Completable in ~2 hours by following slices below |

### 1.4 Non-Goals (Out of Scope for MVP)

- Accounts / auth
- More than 2 players
- Mobile keyboard optimization (desktop/laptop first)
- Sound effects (nice-to-have if time remains)
- Leaderboards / persistence beyond session

---

## 2. User Stories

| # | As a… | I want to… | So that… |
|---|--------|------------|----------|
| US-1 | Host | Create a room and share a short code | My partner can join quickly |
| US-2 | Guest | Join with a room code and pick a display name | I can play without signing up |
| US-3 | Player | Choose Easy / Medium / Hard | We match our skill level |
| US-4 | Player | See words scroll toward a hit line | It feels like Guitar Hero |
| US-5 | Player | Type the active word and get instant feedback | I know if I'm correct |
| US-6 | Player | See my score update live | I stay competitive |
| US-7 | Both | See a results screen when the round ends | We know who won |
| US-8 | Host | Start the game when both are ready | We sync before playing |

---

## 3. Game Design

### 3.1 Flow

```mermaid
flowchart LR
  A[Landing] --> B[Create / Join Room]
  B --> C[Lobby]
  C --> D[Host picks difficulty]
  C --> E[Both mark Ready]
  E --> F[Countdown 3-2-1]
  F --> G[Gameplay]
  G --> H[Results]
  H --> C
```

### 3.2 Room Model

- **Room code:** 4 uppercase alphanumeric chars (e.g. `LOVE`)
- **Max players:** 2
- **Roles:** First joiner = host (can pick difficulty + start)
- **State:** `waiting` → `countdown` → `playing` → `finished`

### 3.3 Difficulty Tiers

| Tier | Words per round | Word characteristics | Scroll speed | Spawn interval |
|------|-----------------|----------------------|--------------|----------------|
| **Easy** | 3–5 | Short, common (4–6 chars) | Slow | 3.5s |
| **Medium** | 5–7 | Mixed length, some punctuation-adjacent patterns | Medium | 2.8s |
| **Hard** | 8–10 | Long, awkward letter combos, mixed case optional | Fast | 2.0s |

> Server picks exact count randomly within range per round.

#### Word Pools (server-side constants)

**Easy (pick 3–5 per round, no repeats in round):**
```
love, kiss, heart, smile, dance, moon, star, happy, sweet, hug
```

**Medium (pick 5–7 per round):**
```
together, rhythm, sparkle, melody, partner, typing, challenge, victory, sunset, forever, guitar, concert
```

**Hard (pick 8–10 per round):**
```
synchronize, extraordinary, rhythmically, accomplishment, simultaneously, wholeheartedly, mischievous, pronunciation, unquestionably, affectionately
```

### 3.4 Guitar Hero Lane Mechanics

Each player has **their own lane** (top = Player 1, bottom = Player 2).

```
┌─────────────────────────────────────────────── HIT LINE ───►
│  [word scrolling ──────────────────────►  |  ]
│
│  [word scrolling ──────────────────────►  |  ]
└─────────────────────────────────────────────── HIT LINE ───►
         ▲ Player 2 input field
```

- Words spawn at the **right edge** and move **left** toward the hit line (~15% from left).
- Only **one active word per player** at a time (keep MVP simple).
- Player types in a dedicated input; matching is **case-insensitive**.
- **Hit window:** word is hittable from spawn until it passes the hit line + 300ms grace.

### 3.5 Scoring

Computed **on the server** when a word is submitted or expires.

| Outcome | Base points | Speed bonus |
|---------|-------------|-------------|
| Perfect (typed before hit line) | 100 | +0–100 based on remaining travel % |
| Good (typed within grace after line) | 50 | +0–25 |
| Miss (expires or wrong word cleared) | 0 | — |
| Wrong chars typed | No penalty per keystroke; submit only on Enter or auto-match when full word matches |

**Speed bonus formula (Perfect only):**

```
speedBonus = floor((distanceRemaining / totalLaneWidth) * 100)
totalForWord = base + speedBonus
```

**Round winner:** higher total score. Tie → fewer misses wins → faster average WPM.

Display during game:
- Current score (large)
- Combo streak (optional: +5 per consecutive perfect, cap +50 per word)
- Words remaining counter

### 3.6 Round End

Round ends when all words for both players are resolved (hit or miss). Server emits `game:finished` with:

```json
{
  "scores": { "playerId1": 850, "playerId2": 720 },
  "stats": {
    "playerId1": { "perfect": 4, "good": 1, "miss": 0, "wpm": 62 },
    "playerId2": { "perfect": 3, "good": 2, "miss": 1, "wpm": 54 }
  },
  "winnerId": "playerId1"
}
```

---

## 4. Visual Design (Eye-Catching)

### 4.1 Art Direction

**Theme:** Neon arcade night — dark stage, glowing lanes, hot pink + electric cyan accents. Romantic undertone for couples (heart motifs, warm copy) without sacrificing arcade energy.

| Token | Value |
|-------|-------|
| Background | `#0a0a12` with radial gradient blobs |
| Primary accent | `#ff2d95` (hot pink) |
| Secondary accent | `#00f0ff` (cyan) |
| Success | `#39ff14` (neon green) |
| Miss | `#ff3864` |
| Font display | `"Orbitron", sans-serif` (Google Fonts) |
| Font body | `"IBM Plex Sans", sans-serif` |

### 4.2 Key Screens

1. **Landing** — Full-viewport hero, animated gradient mesh, big title **TypeBeat**, subtitle *"Type in sync. Feel the rhythm."*, two glassmorphism buttons: Create Room / Join Room.
2. **Lobby** — Room code in huge monospace letters with copy button; player avatars as colored circles + names; difficulty pills; Ready toggles; host Start button pulses when both ready.
3. **Gameplay** — Split horizontal lanes, hit line glows and pulses; scrolling words have trailing glow; typed letters highlight green/red inline; score bars at sides animate on change.
4. **Results** — Confetti CSS animation for winner; VS layout with scores; Rematch button.

### 4.3 Motion

- Words: `transform: translateX` driven by server-synced spawn time (client interpolates).
- Hit line: subtle `box-shadow` pulse `@keyframes glow`.
- Buttons: hover scale 1.03, active 0.98.
- Countdown: full-screen 3 → 2 → 1 → GO flash.

### 4.4 Tailwind Notes

Use Tailwind v4 via `@tailwindcss/vite`. Define CSS variables in `index.css`:

```css
@theme {
  --color-neon-pink: #ff2d95;
  --color-neon-cyan: #00f0ff;
  --color-stage: #0a0a12;
}
```

---

## 5. Technical Architecture

### 5.1 Stack (Fixed — Do Not Change)

**Client (`/client`)**

```json
{
  "dependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "axios": "^1.18.1",
    "react": "^19.2.7",
    "react-dom": "^19.2.7",
    "react-router": "^8.2.0",
    "socket.io-client": "^4.8.3",
    "tailwindcss": "^4.3.3"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/react": "^19.2.17",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^6.0.3",
    "eslint": "^10.6.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.3",
    "globals": "^17.7.0",
    "vite": "^8.1.1"
  }
}
```

**Server (`/server`)**

```json
{
  "dependencies": {
    "cors": "^2.8.6",
    "dotenv": "^17.4.2",
    "express": "^5.2.1",
    "socket.io": "^4.8.3"
  }
}
```

### 5.2 Monorepo Layout

```
/
├── PRD.md                 ← this file
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── lib/
│       │   └── socket.js          # socket.io-client singleton
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Join.jsx
│       │   ├── Lobby.jsx
│       │   ├── Game.jsx
│       │   └── Results.jsx
│       └── components/
│           ├── Button.jsx
│           ├── RoomCode.jsx
│           ├── PlayerCard.jsx
│           ├── WordLane.jsx
│           ├── HitLine.jsx
│           ├── ScoreBoard.jsx
│           └── Countdown.jsx
└── server/
    ├── package.json
    ├── index.js
    ├── game/
    │   ├── rooms.js               # in-memory room store
    │   ├── words.js               # word pools + picker
    │   └── scoring.js             # score logic
    └── railway.toml               # optional start hint
```

### 5.3 Environment Variables

| Variable | Where | Example |
|----------|-------|---------|
| `PORT` | Server | `3001` |
| `CLIENT_URL` | Server (CORS) | `https://typebeat.vercel.app` |
| `VITE_SERVER_URL` | Client | `https://typebeat.up.railway.app` |

### 5.4 Socket.IO Events

#### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `room:create` | `{ playerName }` | Create room, returns code |
| `room:join` | `{ code, playerName }` | Join existing room |
| `room:setDifficulty` | `{ difficulty }` | Host only: `easy` \| `medium` \| `hard` |
| `room:ready` | `{ ready: boolean }` | Toggle ready state |
| `room:start` | `{}` | Host starts countdown |
| `game:submit` | `{ wordId, typed }` | Submit typed word |
| `room:leave` | `{}` | Leave room |

#### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `room:updated` | `{ room }` | Full room snapshot |
| `game:countdown` | `{ seconds }` | 3, 2, 1 |
| `game:started` | `{ words, startTime, config }` | Round begins |
| `game:wordSpawn` | `{ playerId, word }` | New word for a lane |
| `game:wordResolved` | `{ playerId, wordId, result, points }` | Hit/miss |
| `game:scoreUpdate` | `{ playerId, score, combo }` | Score changed |
| `game:finished` | `{ scores, stats, winnerId }` | Round over |
| `error` | `{ message }` | User-facing error |

#### Room Object Shape

```typescript
type Room = {
  code: string;
  hostId: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'waiting' | 'countdown' | 'playing' | 'finished';
  players: Array<{
    id: string;
    name: string;
    ready: boolean;
    score: number;
    combo: number;
  }>;
};
```

#### Word Object Shape

```typescript
type Word = {
  id: string;
  text: string;
  playerId: string;
  spawnAt: number;      // epoch ms
  speed: number;        // px per second
  status: 'active' | 'hit' | 'miss';
};
```

### 5.5 Server Responsibilities

- Generate room codes; enforce 2-player max
- Host-only guards for difficulty + start
- Schedule word spawns per player sequentially
- Validate submissions (correct word, timing window)
- Calculate scores; broadcast state
- Detect round completion

### 5.6 Client Responsibilities

- Routing: `/`, `/join`, `/lobby/:code`, `/game/:code`, `/results/:code`
- Render lanes; animate word positions from `spawnAt + speed`
- Capture keyboard input; emit `game:submit` on Enter or full match
- Optimistic UI for typed characters (highlight only; score from server)

---

## 6. Implementation Slices (~2 Hours)

Execute in order. Each slice is ~15–25 min.

| Slice | Time | Deliverable |
|-------|------|-------------|
| **S1** Scaffold | 15m | `client/` + `server/` packages, Vite + Express + Socket.IO hello |
| **S2** Rooms | 20m | Create/join, in-memory store, `room:updated` broadcast |
| **S3** Lobby UI | 20m | Home, Join, Lobby pages + neon styling shell |
| **S4** Game loop | 25m | Difficulty, word spawn scheduler, countdown, start/finish |
| **S5** Gameplay UI | 25m | WordLane, input, hit line, scoreboard |
| **S6** Scoring | 15m | Server scoring + client feedback animations |
| **S7** Results | 10m | Results page + rematch flow |
| **S8** Deploy | 10m | Vercel + Railway env config, smoke test |

### S1 — Scaffold

```bash
# Server
mkdir server && cd server && npm init -y
npm install express socket.io cors dotenv
# Client
npm create vite@latest client -- --template react
cd client && npm install socket.io-client react-router axios tailwindcss @tailwindcss/vite
```

Server minimal:

```js
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: process.env.CLIENT_URL || '*' } });

io.on('connection', (socket) => {
  socket.emit('connected', { id: socket.id });
});

httpServer.listen(process.env.PORT || 3001);
```

Client socket singleton:

```js
import { io } from 'socket.io-client';
export const socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3001');
```

### S2–S7 — Acceptance Checks

- [ ] Two browser tabs: tab A creates room, tab B joins with code
- [ ] Non-host cannot change difficulty or start
- [ ] Both ready → host starts → 3-2-1 → words appear in both lanes
- [ ] Correct typing before line = high score; late = lower; ignore = miss
- [ ] Round ends → results show winner → rematch returns to lobby

---

## 7. Deployment

### 7.1 Railway (Server)

1. New project → Deploy from repo → set root directory `server`
2. Variables: `PORT=3001`, `CLIENT_URL=https://<vercel-domain>`
3. Start command: `node index.js`
4. Copy public URL → use as `VITE_SERVER_URL`

### 7.2 Vercel (Client)

1. Import repo → root directory `client`
2. Build: `npm run build` · Output: `dist`
3. Env: `VITE_SERVER_URL=https://<railway-domain>`
4. Redeploy after server URL is known

### 7.3 CORS Checklist

- Server `cors` + Socket.IO `cors.origin` = exact Vercel URL (no trailing slash)
- Client connects only via `VITE_SERVER_URL`

---

## 8. Suggested Prompt for Coding Agent

Copy-paste to build the MVP:

```text
Build TypeBeat MVP from PRD.md in this repo.

Constraints:
- Use exact dependencies listed in PRD section 5.1
- Monorepo layout: /client and /server
- Follow slices S1–S8 in order
- Neon arcade visual design from section 4
- All game logic authoritative on server
- React Router routes: /, /join, /lobby/:code, /game/:code, /results/:code
- Do not add extra npm packages
- Desktop-first, 2 players max

When done, add brief README section with local dev commands and deploy notes.
```

---

## 9. Future Enhancements (Post-MVP)

- Web Audio API hit/miss sounds
- Shared "duet" words both must type
- Mobile-friendly layout
- Spectator mode
- Redis room store for production scale

---

## 10. Glossary

| Term | Meaning |
|------|---------|
| Hit line | Vertical target zone where words should be typed |
| Lane | One player's scrolling word track |
| Room code | 4-char join identifier |
| Grace period | 300ms after crossing hit line to still earn partial points |
| Combo | Consecutive perfect hits bonus |

---

*Document version: 1.0 · TypeBeat PRD for Cursor workshop*
