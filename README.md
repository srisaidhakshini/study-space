<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/readme/banner-light.svg">
    <img src="docs/readme/banner-light.svg" alt="Study Space: a cozy pixel-art world for studying together" width="100%">
  </picture>
</p>

<p align="center">
  Grab a seat, start a focus timer that floats above your avatar, and earn coins for every minute you study.<br>
  Bring a friend to a Library buddy desk, or take a break at the café.
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#see-it-in-action">Demos</a> ·
  <a href="#explore-the-campus">Campus</a> ·
  <a href="#tech-stack">Stack</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-to-play">How to play</a> ·
  <a href="#contributing">Contributing</a>
</p>

<p align="center"><img src="docs/readme/divider.svg" alt="" width="100%"></p>

## Features

<p align="center">
  <img src="docs/readme/card-timer.svg" width="410" alt="Focus timer: Pomodoro or stopwatch, server-owned sessions, streaks, stats and coins">
  <img src="docs/readme/card-people.svg" width="410" alt="Study together: buddy desks, shared trees, question boards and invite codes">
  <img src="docs/readme/card-map.svg" width="410" alt="Nine places: town, library, café, garden, riverside, sky island and more">
  <img src="docs/readme/card-home.svg" width="410" alt="Homes and shop: spend focus coins on furniture, wallpapers, floors and bigger rooms">
  <img src="docs/readme/card-talk.svg" width="410" alt="Talk if you like: nearby chat, emotes, peer-to-peer voice and video calls">
  <img src="docs/readme/card-world.svg" width="410" alt="Living world: shared day and night, changing weather, synthesised ambience">
</p>

<details>
<summary><b>The focus timer in detail</b></summary>

<br>

- **Presets:** 25/5, 50/10, your own lengths, or an open-ended stopwatch, tagged with a subject.
- **Server-owned:** online, the server runs your session, so it survives a refresh and cannot be faked.
- **Coins:** 1 coin for every whole minute studied, saved to your account. Standing up early keeps the minutes you finished.
- **Streaks and stats:** a day counts once it holds 10 focus minutes. The stats page shows today, streaks, a 14-day chart, subjects and recent sessions.
- **Focus mode:** music dips while the timer runs, and walking away never ends the session by accident.
- **Focus ghost:** at a Library buddy desk, an optional private ghost of your last session keeps the paired seat warm.

</details>

<details>
<summary><b>Studying with other people</b></summary>

<br>

- **Servers:** pick Maple, Birch, Cedar or Willow. Each instance holds 50 players and a new one opens when it fills.
- **Invite codes:** click the connection chip and share the code so a friend lands in your instance.
- **Friends:** see who is online and visit them, including at their home. Friends also share a private buddy tree that grows while you both focus.
- **Buddy desks:** see your partner's focus or break status and press **Sync with Buddy** to share one schedule.
- **Garden tree and question boards:** grow a shared tree with focus minutes, and ask or answer questions by subject.
- **Safety:** mute, block and report from the People panel. The library and study benches are silent zones.

</details>

<p align="center"><img src="docs/readme/divider.svg" alt="" width="100%"></p>

## See it in action

Everything below was captured from the game running locally.

### Sit down and focus

<p align="center"><img src="docs/media/focus-session.gif" alt="A student walks to a library desk, opens the timer panel and starts a 25 minute session" width="100%"></p>

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/media/character-creator.gif" alt="The character creator cycling through random looks" width="100%"><br>
<b>Make it yours.</b> Skin, hair, eyes, outfit and more.
</td>
<td width="50%" valign="top">
<img src="docs/media/day-night.gif" alt="The town square passing from dawn through noon and sunset into night" width="100%"><br>
<b>One shared clock.</b> Lamps glow after dark.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/media/multiplayer.png" alt="Two players chatting in the town square" width="100%"><br>
<b>Better together.</b> Nearby chat, emotes, voice and video.
</td>
<td width="50%" valign="top">
<img src="docs/media/home.png" alt="The home editor with a furnished room and the furniture panel" width="100%"><br>
<b>Your own room.</b> The home editor, shown in development preview mode.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/media/servers.png" alt="The server list with Maple, Birch, Cedar, Willow and an invite code box" width="100%"><br>
<b>Pick a server</b>, join by invite code, or play solo.
</td>
<td width="50%" valign="top">
<img src="docs/media/riverside.png" alt="The riverside map at sunset with a bridge, piers and benches" width="100%"><br>
<b>Find your spot.</b> Riverside in the early evening.
</td>
</tr>
</table>

<p align="center"><img src="docs/readme/divider.svg" alt="" width="100%"></p>

## Explore the campus

Every map has its own mood and ambience. Walk between them through doors, gates and portals.

<table>
<tr>
<td width="33%" valign="top"><img src="docs/images/map_hub.png" alt="Town Square" width="100%"><br><b>Town Square</b><br><sub>The hub, with doors to everything.</sub></td>
<td width="33%" valign="top"><img src="docs/images/map_library.png" alt="Library" width="100%"><br><b>Library</b><br><sub>Silent desks, subject corners, buddy desks.</sub></td>
<td width="33%" valign="top"><img src="docs/images/map_cafe.png" alt="Café" width="100%"><br><b>Café</b><br><sub>Chat, order a drink, study over tables.</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/images/map_kitchen.png" alt="Common Room" width="100%"><br><b>Common Room</b><br><sub>Kitchen, sofa and TV for breaks.</sub></td>
<td width="33%" valign="top"><img src="docs/images/map_garden.png" alt="Garden" width="100%"><br><b>Garden</b><br><sub>Study benches and the shared tree.</sub></td>
<td width="33%" valign="top"><img src="docs/images/map_riverside.png" alt="Riverside" width="100%"><br><b>Riverside</b><br><sub>Bridge, pier and benches by the water.</sub></td>
</tr>
<tr>
<td width="33%" valign="top"><img src="docs/images/map_portal.png" alt="Portal Room" width="100%"><br><b>Portal Room</b><br><sub>Two portals to other worlds.</sub></td>
<td width="33%" valign="top"><img src="docs/images/map_skyisland.png" alt="Sky Island" width="100%"><br><b>Sky Island</b><br><sub>A floating deck above the clouds.</sub></td>
<td width="33%" valign="top"><img src="docs/images/map_dome.png" alt="Glass Dome" width="100%"><br><b>Glass Dome</b><br><sub>Underwater study pods.</sub></td>
</tr>
</table>

<p align="center"><img src="docs/readme/divider.svg" alt="" width="100%"></p>

## Tech stack

<p align="center"><img src="docs/readme/stack.svg" alt="TypeScript, Phaser 3, Vite, Node.js, Colyseus, Express, Prisma, Postgres, WebRTC and Docker" width="100%"></p>

## Architecture

<p align="center"><img src="docs/readme/architecture.svg" alt="Browsers talk to the game server over HTTP and WebSocket and exchange voice and video peer to peer; the server stores accounts in Postgres through Prisma" width="100%"></p>

The server owns position, seat and timer state; the client sends where it thinks you are and impossible moves are corrected. Voice and video flow between browsers, with the server only relaying the signalling.

| Folder | What lives there |
| --- | --- |
| [`client/`](client) | Phaser 3 + Vite game and HTML interface |
| [`server/`](server) | Colyseus game server: rooms, validation, timers, chat, REST API |
| [`shared/`](shared) | Protocol, timer and pathfinding used by client and server |
| [`tools/`](tools) | Asset generator: characters, pets, tiles, maps, audio |
| [`docs/`](docs) | Guides and README artwork |
| [`deploy/`](deploy) | Azure hosting scripts |

<p align="center"><img src="docs/readme/divider.svg" alt="" width="100%"></p>

## Quick start

You need **Node.js 20+**. Docker is only needed for accounts.

```bash
git clone https://github.com/srisaidhakshini/study-space.git
cd study-space
npm install
cp server/.env.example server/.env
docker compose up -d db          # Postgres 16; skip for guest-only play
npm run db:migrate -w server     # once; needs the database
npm run dev:all                  # server :2567, client :5173
```

Open <http://localhost:5173> in two tabs to see two players. Without a database, guests play normally and accounts are switched off. **Play solo (offline)** runs without the server.

<details>
<summary><b>Run it in production with Docker Compose</b></summary>

<br>

Create `.env.production` with your own values:

```dotenv
AUTH_SECRET=a-random-string-of-at-least-32-characters
POSTGRES_PASSWORD=a-strong-password
# Optional: TURN relay for voice and video behind strict networks
TURN_HOST=
TURN_SECRET=
```

Then build and start:

```bash
docker compose --env-file .env.production -f compose.production.yml up -d --build
```

The app listens on `127.0.0.1:2567` (change the port with `STUDY_HTTP_PORT`), so put an HTTPS reverse proxy in front of it. For an Azure setup with Caddy, a voice relay and Azure Database for PostgreSQL, follow [deploy/azure/README.md](deploy/azure/README.md).

</details>

## How to play

1. Create a character, then pick a server or play solo.
2. Walk to any desk, bench or café table and sit down.
3. Press **Start timer**, choose a preset and a subject.
4. Study. Sign up if you want to keep your coins, streaks and home.

| Action | Keyboard | Mouse or touch |
| --- | --- | --- |
| Walk | <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> or arrows | Click or tap the ground |
| Sit / stand | <kbd>E</kbd> or <kbd>Space</kbd> | Click a seat, **Sit here**, **Stand up** |
| Mute sound | <kbd>M</kbd> | **Settings** |

The full [guide](docs/GUIDE.md) covers sound, voice and video, accounts and multiplayer rules.

<p align="center"><img src="docs/readme/divider.svg" alt="" width="100%"></p>

## Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a branch.
2. Make your change. Art, maps and sound come from [`tools/`](tools), so edit the generator, not its output.
3. Run the checks:

   ```bash
   npm run assets               # regenerate sprites, maps and assets.json
   npm run typecheck            # type-check every package
   npm run check -w tools       # verify doors, spawns and seats on all maps
   npm run test -w server       # server tests (account tests need Postgres)
   ```

4. Open a pull request describing what changed. Include a screenshot for visual changes.

**Further reading:** [Accounts](docs/ACCOUNTS.md) · [Homes](docs/HOMES.md) · [Assets](docs/ASSETS.md) · [Study together](docs/PHASE6.md)

The README artwork is generated too: edit [docs/readme/build.mjs](docs/readme/build.mjs) and run `node docs/readme/build.mjs`.
