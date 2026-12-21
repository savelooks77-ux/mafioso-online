# MAFIOSO ONLINE — Noir UI Update

## What's changed
- New responsive noir/red UI for the entry screen, available-room browser, lobby, discussion, evidence reveal, countdown, voting, and round results.
- The game has exactly one spy per round; all other players are citizens with story-specific cover professions.
- No doctor or detective factions/cards are used.
- All 17 original cases were rewritten with more connected, less obvious clues, and 17 additional curated Egyptian-Arabic cases were added (34 unique built-in cases total, before optional AI-created cases).
- Random mode avoids repeating any of the last 7 random cases in the same room.
- Default room size is now 10 players.
- 3D floating/flip card animation: spy card uses red styling; citizen card uses a warm gold styling.
- Browser-generated UI sounds and Arabic evidence narration (voice availability depends on each player's browser/device).
- Existing WebSocket multiplayer protocol and room flow are preserved.

## Run locally
1. Extract the ZIP.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Deploy
Upload the complete project, including `story-library.json`, `server.js`, `package.json`, and the full `public/` folder, to the same Node.js host as the previous project. Do not deploy only `index.html`; multiplayer needs the Node/WebSocket server.

## Optional AI story generator
Open `/admin.html`. To enable it, set these environment variables in the hosting provider:
- `ADMIN_KEY` — a private admin password you choose.
- `ANTHROPIC_API_KEY` — your API key from Anthropic.

Without these two variables, the built-in 34-case library and random case rotation still work. The AI generator is optional and may incur API charges from the provider.

## Important behavior
- Each player sees only their own role card. The server does not send other players' secret roles in the public player list.
- The spy receives a cover profession but not the secret location/story. Citizens receive the case location/story.
- Clues are progressively revealed to everyone. Players discuss, request a vote, and vote on who they think is the spy.
- The game requires at least 3 players.
- Audio starts after a user interaction because browsers block autoplay. Arabic text-to-speech voice depends on installed browser/device voices; a female Arabic voice cannot be guaranteed on every device.
