# SE2 handoff: building the Library Mayhem frontend

## Connection

| Item | Value |
|---|---|
| Base URL (production) | https://library-mayhem.onrender.com/api/v1 |
| Base URL (local) | http://localhost:3001/api/v1 |
| Contract | Hub Contract v1.3; Swagger UI at `/docs/`, `src/docs/openapi.yaml` |
| CORS | Add the exact SE2 frontend origin (e.g., `http://localhost:3000` or your deployed frontend URL, without trailing slash) to `CORS_ORIGINS` on the server so cross-origin requests and preflight checks succeed |
| Login | Authenticate via `POST /api/v1/auth/login`, store the returned token in client memory/storage, and attach `Authorization: Bearer <token>` on authenticated requests; on `401`, clear the stored token and redirect the user back to login |
| First request | Render free-tier instances may spin down when idle, so the first request after inactivity can experience a cold-start delay before responding |

## Screens and the endpoints they use

| Screen | Endpoints |
|---|---|
| Login & Register | `POST /api/v1/auth/login`, `POST /api/v1/auth/register`, `GET /api/v1/auth/me` |
| Role Home / Lobby Hub | `GET /api/v1/auth/me`, `GET /api/v1/game-info`, `GET /api/v1/health` |
| Question Set & Question Builder (Host/Admin) | `GET /api/v1/question-sets`, `POST /api/v1/question-sets`, and question/choice endpoints in `src/docs/openapi.yaml` |
| Host Session Control (Lobby & Live Shift) | `POST /api/v1/sessions`, `GET /api/v1/sessions/:code`, `POST /api/v1/sessions/:code/start`, `POST /api/v1/sessions/:code/next`, `POST /api/v1/sessions/:code/end` |
| Player Join, Gameplay & Leaderboard | `POST /api/v1/sessions/:code/join`, `GET /api/v1/sessions/:code`, `POST /api/v1/sessions/:code/answer` |
| Hub Results Integration | `GET /api/v1/health`, `GET /api/v1/game-info`, `GET /api/v1/results` (`X-Hub-Key`, `?since=`) |

## Known limits and the SE2 backlog

1. **PostgreSQL free database expiry (January 15, 2027):** The free PostgreSQL instance expires on January 15, 2027—back up data and migrate or renew hosting before that date.
2. **Render free-tier cold starts:** Free instances can spin down during idle periods; show a loading/waking state in the SE2 UI on initial requests.
3. **REST polling instead of WebSockets:** The API uses REST endpoints rather than push WebSockets, so SE2 should use sensible polling/refresh intervals during active sessions.
4. **First admin provisioning:** Public sign-up creates `PLAYER` accounts; seed or provision the initial `ADMIN` account rather than relying on self-registration.
5. **Backlog P1 — Auth & Route Guards:** Build login/register screens, token storage, `Bearer` header injection, `401` handling, and role-based UI guards.
6. **Backlog P2 — Player Join & Answer Flow:** Build join by 6-character `session_code` + `nickname`, question/answer submission (`A`–`D`), `400`/`404`/`409` error handling, and score/summary view.
7. **Backlog P3 — Host Content & Session Flow:** Build question set/question management, session creation, `session_code` display, and `start` / `next` / `end` controls.
8. **Backlog P4 — Production CORS & Polish:** Add the live SE2 frontend origin to `CORS_ORIGINS` and test end-to-end against `https://library-mayhem.onrender.com/api/v1`.