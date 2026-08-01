# RFC-001: Event-Driven Authoritative Server

| Field | Value |
|-------|-------|
| **Status** | Proposed |
| **PRD** | [PRD.md](./PRD.md) |
| **Author** | TypeBeat workshop |
| **Created** | 2026-08-01 |

---

## 1. Summary

Implement TypeBeat as a **server-authoritative, event-driven** real-time game. The server owns all game rules, timing, scoring, and word scheduling. The client listens to discrete Socket.IO events, animates words locally using server-provided timestamps, and sends only player actions (`submit`, `ready`, `start`).

This RFC aligns closest with the PRD’s existing socket contract and optimizes for **visual polish** (smooth scrolling) within the 2-hour budget.

---

## 2. Motivation

### Problem

We need a 2-player typing rhythm game that:

- Feels synced and fair (no client-side score cheating)
- Looks like Guitar Hero (smooth horizontal word motion)
- Ships to Vercel + Railway with minimal infra
- Is buildable in ~2 hours

### Why this approach

| Need | How RFC-001 solves it |
|------|---------------------|
| Fair scoring | Server validates every submission against word text + hit window |
| Smooth lanes | Client animates with `requestAnimationFrame` + `spawnAt` from server |
| Fast MVP | No tick loop, no snapshot diffing — handlers map 1:1 to game actions |
| Workshop clarity | Each socket event = one user-visible moment (spawn, hit, miss, finish) |

---

## 3. Goals & Non-Goals

### Goals

- Implement PRD user stories US-1 through US-8
- Use exact dependency set from PRD §5.1
- Neon arcade UI per PRD §4
- Monorepo: `/client` + `/server`

### Non-Goals

- Persistent rooms (in-memory only)
- Reconnection recovery beyond “rejoin lobby if room still exists”
- Anti-cheat beyond server validation
- Sub-100ms competitive esports precision

---

## 4. Architecture Overview

```mermaid
flowchart TB
  subgraph Client["Client (Vercel)"]
    Pages[React Router Pages]
    Lane[WordLane + rAF animator]
    SocketC[socket.io-client singleton]
    Pages --> Lane
    Pages --> SocketC
  end

  subgraph Server["Server (Railway)"]
    IO[Socket.IO hub]
    Rooms[rooms.js]
    Words[words.js]
    Score[scoring.js]
    Sched[setTimeout schedulers per room]
    IO --> Rooms
    IO --> Words
    IO --> Score
    Rooms --> Sched
  end

  SocketC <-->|discrete events| IO
```

### Authority boundary

| Layer | Owns |
|-------|------|
| **Server** | Room lifecycle, difficulty, word pick, spawn schedule, hit/miss resolution, score, winner |
| **Client** | Rendering, input capture, local animation interpolation, optimistic letter highlighting |

---

## 5. Detailed Design

### 5.1 Room lifecycle (state machine)

```
waiting → countdown → playing → finished → waiting (rematch)
```

Transitions:

| From | Event | To | Actor |
|------|-------|-----|-------|
| `waiting` | `room:start` (both ready) | `countdown` | Host |
| `countdown` | timer completes | `playing` | Server |
| `playing` | all words resolved | `finished` | Server |
| `finished` | rematch / reset | `waiting` | Host or either |

### 5.2 Word spawn scheduler (server)

On `game:started`, server precomputes per player:

```js
{
  playerId: 'abc',
  queue: [
    { id: 'w1', text: 'love',  spawnAt: startTime + 0 },
    { id: 'w2', text: 'heart', spawnAt: startTime + 3500 },
    // ...
  ],
  config: { speed: 120, hitLineRatio: 0.15, graceMs: 300 }
}
```

For each queued word:

1. At `spawnAt`, emit `game:wordSpawn` to room
2. Schedule miss check at `spawnAt + timeToCrossLane + graceMs`
3. On submit before miss timer: cancel miss timer, resolve hit

**One active word per player** — next word spawns only after previous resolves (PRD §3.4).

### 5.3 Hit window calculation (server)

```js
const laneWidthPx = 1000; // logical units, not DOM pixels
const hitLineX = laneWidthPx * 0.15;
const spawnX = laneWidthPx;

// At submission time t:
const elapsed = t - word.spawnAt;
const currentX = spawnX - (word.speed * elapsed / 1000);

if (typed.toLowerCase() !== word.text.toLowerCase()) reject;
else if (currentX >= hitLineX) result = 'perfect';
else if (currentX >= hitLineX - graceDistance) result = 'good';
else result = 'miss'; // passed too far (shouldn't happen if active word cleared)
```

Speed bonus uses PRD formula on `distanceRemaining` at submit time.

### 5.4 Client animation (WordLane)

Client does **not** simulate game outcome — only visuals.

```js
function getWordX(word, now, config) {
  const elapsed = now - word.spawnAt;
  const spawnX = window.innerWidth; // or fixed lane width
  const hitLineX = spawnX * config.hitLineRatio;
  return Math.max(hitLineX - 50, spawnX - (word.speed * elapsed / 1000));
}
```

- `requestAnimationFrame` loop while word is active
- Hit line drawn at 15% from left (PRD §3.4)
- On `game:wordResolved`, play flash animation (green/red) then clear

### 5.5 Socket protocol

Uses PRD §5.4 **as-is** — no changes required.

Additional implementation notes:

| Event | Room scope | Notes |
|-------|------------|-------|
| `room:updated` | `io.to(code)` | Sanitized snapshot (no internal timers) |
| `game:wordSpawn` | room | Includes full `Word` object |
| `error` | socket | `{ message, code? }` |

**Sanitization:** Never send other player’s upcoming word queue to clients (prevent spoiling). Only emit active word per player.

### 5.6 Client state management

Lightweight **React Context** (`GameContext`) holding:

```js
{
  room: Room | null,
  activeWords: { [playerId]: Word | null },
  localPlayerId: string,
  inputValue: string,
}
```

Socket listeners registered once in `App.jsx` or provider; pages consume context.

**Why not Redux:** 2-hour scope; context + `useState` is enough.

### 5.7 Routing

PRD routes unchanged:

| Route | Component | Guard |
|-------|-----------|-------|
| `/` | `Home.jsx` | — |
| `/join` | `Join.jsx` | — |
| `/lobby/:code` | `Lobby.jsx` | redirect if not in room |
| `/game/:code` | `Game.jsx` | redirect if status !== playing |
| `/results/:code` | `Results.jsx` | redirect if status !== finished |

Persist `playerId` + `roomCode` in `sessionStorage` for refresh tolerance.

### 5.8 File structure

Matches PRD §5.2 exactly.

Server entry wires handlers:

```js
// server/index.js
io.on('connection', (socket) => {
  registerRoomHandlers(io, socket);
  registerGameHandlers(io, socket);
});
```

---

## 6. Visual Implementation Notes

Per PRD §4 — prioritized for this RFC:

1. **Phase 1 (S3):** Global theme tokens, `Button`, gradient background
2. **Phase 2 (S5):** `WordLane` glow via `text-shadow` + `filter: drop-shadow`
3. **Phase 3 (S6):** Hit/miss particle burst (pure CSS `@keyframes`, no canvas)

Font load in `index.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&family=Orbitron:wght@600;800&display=swap" rel="stylesheet" />
```

---

## 7. Deployment

Same as PRD §7.

**Health check:** `GET /health` → `{ ok: true }` for Railway.

```js
app.get('/health', (_, res) => res.json({ ok: true }));
```

---

## 8. Implementation Plan (2h)

| Slice | RFC-001 focus |
|-------|---------------|
| S1 | Scaffold + health route |
| S2 | `rooms.js` + all room handlers |
| S3 | Context provider + lobby pages |
| S4 | Word scheduler with `setTimeout` chain |
| S5 | `WordLane` rAF animator |
| S6 | `scoring.js` + combo |
| S7 | Results + sessionStorage rematch |
| S8 | Deploy |

---

## 9. Trade-offs

### Pros

- Matches PRD socket spec — no doc drift
- Smoothest visual experience (client rAF)
- Small, readable server modules
- Easy to demo: each action maps to one event in DevTools

### Cons

- Many socket event types to wire on client
- Timer cleanup on disconnect must be handled manually
- Clock skew between devices affects animation slightly (not scoring — server uses its clock)

### Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Orphaned timers on disconnect | `clearRoomTimers(roomCode)` on empty room |
| Client animation desync | Show hit line at fixed %; server decides score |
| Tab background throttling | rAF pauses but server timers continue — acceptable for MVP |

---

## 10. Alternatives Considered

| Alternative | Rejected because |
|-------------|------------------|
| Client-side scoring | Unfair, exploitable |
| Full server-side position broadcast | Higher bandwidth; rAF is smoother |
| Single monolithic `server.js` | Harder to extend post-workshop |

---

## 11. Open Questions

1. **Rematch:** Reset scores in-place or require ready again? → *Recommend: reset scores, status → waiting, both must ready again.*
2. **Auto-submit:** On full word match without Enter? → *Recommend: yes, reduces friction.*
3. **axios usage:** PRD lists axios but socket covers all realtime — use axios only for `/health` or omit. → *Recommend: skip axios unless REST endpoints added.*

---

## 12. Decision Request

**Approve RFC-001 if you want:**

- PRD-aligned event names
- Best Guitar Hero feel (smooth scrolling)
- Modular `/server/game/*` files

**Next step after approval:** Run PRD §8 prompt with `Follow RFC-001-event-driven.md`.

---

*RFC-001 v1.0*
