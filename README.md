# MAFIOSO ONLINE — V3 Noir Investigation Room

## Requirements
- Node.js 18+
- `npm install`
- `npm start`

## Main files
- `server.js` — multiplayer rooms, WebSocket game state, role assignment, voting, scoring, AI story endpoint.
- `story-library.json` — 20 curated Egyptian-Arabic cases, each with a setting, backstory, three clues, three discussion questions, and in-world jobs.
- `public/index.html` — main page and existing game client.
- `public/mafioso-ui.js` / `public/mafioso-ui.css` — redesigned screens, readable role cards, narration, vote UI.
- `public/room3d.js` — procedural 3D investigation table and orbit camera.
- `public/cover.webp` — new lightweight noir cover art.

## Gameplay
- One spy is selected per round; all other players are citizens.
- Citizens receive the case location, story, and an in-world profession.
- The spy receives only a cover profession and does not receive the secret location or case story.
- The server sends each player's private role only to that player's connection.
- The 3D room uses anonymous stylized avatars, not generated face portraits.
- Drag horizontally to rotate the camera; use the mouse wheel to zoom.

## 3D dependency
The 3D room loads Three.js from cdnjs. If the CDN is blocked or offline, the multiplayer game remains playable, but the 3D canvas shows a fallback notice.

## Voice narration
Clue narration uses the browser's Arabic speech engine (`ar-EG`) and selects a voice that appears female when the device offers one. Voice quality and gender depend on voices installed on each player's device; browser TTS cannot guarantee the same female voice everywhere. Narration volume is set to maximum and game ambience is ducked while speaking.

## AI stories
The `/admin.html` story generator requires `ADMIN_KEY` and `ANTHROPIC_API_KEY` environment variables. The base 20-case library works without AI credentials.

## Deployment
For Render or another Node host, use:
- Build command: `npm install`
- Start command: `npm start`

Do not upload `node_modules`. Set secret environment variables in the host dashboard, not in source files.
