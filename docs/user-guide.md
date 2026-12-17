# User guide: Library Mayhem API

How each kind of user works with the API. Base URL: https://library-mayhem.onrender.com/api/v1. Every endpoint can be tried in Swagger UI at `/docs/`.

## Players

1. **Create an account:** Register with your `school_id`, `username`, `email`, and `password` (`POST /api/v1/auth/register` -> `201` on success; `400` on invalid input, `409` if `school_id`, `username`, or `email` already exists).
2. **Log in and keep the token:** Sign in with your credentials (`POST /api/v1/auth/login` -> `200` with token; `400` on missing/invalid fields, `401` on invalid credentials), store the returned Bearer token securely, and send `Authorization: Bearer <token>` on authenticated requests (`GET /api/v1/auth/me` -> `200`, `401` when missing/invalid/expired).
3. **Join a game; what happens on a rejoin:** Enter a session using its 6-character `session_code` and your chosen `nickname` (`POST /api/v1/sessions/:code/join` -> `200`/`201`; `400` on invalid input/state, `401` if unauthenticated, `404` if session code is not found, `409` if `nickname` is already taken in the session). If you rejoin an active session with your account/session entry, you resume with your existing player record and accumulated score rather than starting over as a new player (`409` only if another player already uses that `nickname`).
4. **How a player plays your game:** Fetch the active session/question state (`GET /api/v1/sessions/:code` -> `200`; `401` if unauthenticated, `404` if not found) and submit an answer choice (`A`–`D`) while the question/session is active (`POST /api/v1/sessions/:code/answer` -> `200`/`201`; `400` on invalid choice or inactive/wrong phase, `401` if unauthenticated, `404` if session/question is not found, `409` if you already answered that question). The server grades the answer, measures response time, and updates `score` and `stars_earned`.
5. **The leaderboard or progress:** Check current scores, player progress, and session status via the session/standings endpoint (`GET /api/v1/sessions/:code` -> `200`; `401` if unauthenticated, `404` if not found).

A player counts as having completed a game when the session reaches its finished/completed state and the player's session participation is recorded (`finished_at` set / final session state reached), locking in their final `score` and `stars_earned` for reporting.

## Hosts

1. **Prepare the content of a game:** Create a question set (`POST /api/v1/question-sets` -> `201`; `400` on validation failure, `401` if unauthenticated, `403` if role is not permitted), browse or search sets (`GET /api/v1/question-sets` -> `200`; `400` on bad query params, `401` if unauthenticated), and add/edit/remove questions and choices (`A`–`D` with a single correct answer) under the set (`POST /api/v1/question-sets/:setId/questions` and corresponding update/delete routes in `/docs/` -> `200`/`201`/`204`; `400` on invalid choices/payload, `401` if unauthenticated, `403` if not owner, `404` if not found).
2. **Start a game and show the code:** Create a new session from a question set and shift timer settings (`POST /api/v1/sessions` -> `201`; `400` on validation error, `401` if unauthenticated, `403` if forbidden, `404` if question set is not found), display the generated 6-character `session_code` to players, and start the session when ready (`POST /api/v1/sessions/:code/start` -> `200`; `400` on invalid state, `401` if unauthenticated, `403` if not host, `404` if not found, `409` on state conflict).
3. **Run the game to the end:** Advance questions/shift progression as players answer (`POST /api/v1/sessions/:code/next` -> `200`; `400`/`409` on invalid state/transition, `401` if unauthenticated, `403` if not host, `404` if not found) and end the session once all questions or the shift timer finishes (`POST /api/v1/sessions/:code/end` -> `200`; `400`/`409` on invalid state, `401` if unauthenticated, `403` if not host, `404` if not found).

## Admins

Administrators oversee accounts, roles, question sets, and sessions across the platform (`GET /api/v1/auth/me`, `GET /api/v1/question-sets`, `GET /api/v1/sessions/:code`, and role/account management endpoints documented in `/docs/`; common error codes: `400` on invalid input, `401` when missing/invalid Bearer token, `403` when caller lacks `ADMIN` privileges, `404` when target record does not exist). Because public registration defaults new users to `PLAYER`, the first `ADMIN` account on a new server or database must be provisioned via a database seed/migration or an authorized administrative setup step rather than self-registration (`POST /api/v1/auth/register` -> `201`/`400`/`409`).

## The Library Game Hub

The Library Game Hub integrates with the API using health/info endpoints and session results reporting:
- **Health and game info:** `GET /api/v1/health` (`200` when healthy; `500`/`503` if unhealthy) and `GET /api/v1/game-info` (`200` with game metadata; `404`/`500` on error).
- **Session results (`GET /results`):** Call `GET /api/v1/results` (under `/api/v1/results` or `/results` per `api-reference.md`) with the `X-Hub-Key: <hub-key>` header and optional `?since=<ISO-timestamp>` filter (`200` on success; `400` on invalid `since` or query parameters, `401` when `X-Hub-Key` is missing or invalid, `403` if forbidden, `404` if no matching session/results exist). Using `?since=` returns only sessions/results updated or completed at or after that timestamp. Each game entry lists the session details (`session_code`, status/timestamps, question set reference) and player results (`nickname`, `score`, `stars_earned`, completion/status) for Hub aggregation.

## When something goes wrong

Errors follow a consistent JSON structure:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable explanation of what went wrong"
  }
}