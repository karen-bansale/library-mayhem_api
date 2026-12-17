# Development journey: Library Mayhem API

Student: Karen Bansale · Section: 3-2 · Group: Group 12

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: <e.g. Nov to Dec 2026> · Time spent: <hours>
- Goal: Implement account registration, login with hashed passwords, and Bearer token authentication for protected routes.
- What I built: Auth routes, validators, controllers, and services (`/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/me`) integrated with the `users` model/repository and `JWT_SECRET` / `CORS_ORIGINS` config.
- Evidence: <PR link> · <commit hash 1> · <commit hash 2>
- Problem I hit: Unauthenticated requests to protected endpoints returned errors or inconsistent responses before token middleware and uniform error formatting were wired cleanly.
- How I solved it: Enforced `Authorization: Bearer <token>` middleware on protected routes, hashed passwords with `bcryptjs`, and standardized failed login responses to return `401` with `{ error: { code, message } }`.
- Decision I made and why: Returned the same `401` status on invalid login credentials rather than distinguishing missing account vs. wrong password, accepting slightly less specific login feedback in exchange for preventing account enumeration.
- Changes to my design set: Confirmed `users` fields (`school_id`, `username`, `email`, `password_hash`, `role`) and auth endpoint status codes (`201`, `200`, `400`, `401`, `409`).
- What I would explain to a classmate: Never store plain-text passwords or reveal whether the `school_id` or password was wrong on failed login—always verify the token on every protected route.

## Entry — 2026-12-16 (`feature/auth`)

- **What I worked on:** Installed the Weeks 12–18 kit into `library-mayhem_api` on the `feature/auth` branch, installed required dependencies (`bcryptjs`, `jsonwebtoken`, `multer`, `cors`, `helmet`, `swagger-ui-express`, `yaml`, `sequelize-cli`, plus `jest` and `supertest` as dev dependencies), added `JWT_SECRET` and `CORS_ORIGINS` to `.env`, `.env.example`, and `src/config/env.js`, and updated `.gitignore`.

- **What changed / verified:** Merged Week 11 work into `main`, verified `/api/v1/health` returns `200`, switched to `feature/auth`, and preserved user model/repository logic alongside `password_hash`.

- **Next steps / blockers:** Commit and push `feature/auth`, verify GitHub Actions lines A–G remain green, and implement login/authentication endpoints for Milestone 1 (knowing Postman requests return `401` until login tokens are sent).

## M2 · The question bank
- Dates worked: <dates> · Time spent: <hours>
- Goal: Build question set CRUD, pagination/search, and question-with-choices management with single-correct-choice rules.
- What I built: Question set and question/choice routes, validators, controllers, services, and repositories (`/api/v1/question-sets` and nested question/choice endpoints) with `201`, `200`, and `204` responses.
- Evidence: <PR link> · <commit hash 1> · <commit hash 2>
- Problem I hit: <describe any validation, cascade delete, or choice-selection issue you hit>
- How I solved it: <describe validator/service/DB fix and where you verified it>
- Decision I made and why: Enforced clear validation and foreign-key cascade/restrict rules on question sets, questions, and choices, accepting stricter payload checks so invalid or orphaned data cannot enter the bank.
- Changes to my design set: Updated `question_sets`, `questions`, and `choices` rules, pagination query handling (`page`/`limit`), and endpoint status codes.
- What I would explain to a classmate: Keep validation and choice rules consistent in both the service layer and database constraints so bad payloads fail cleanly with `400` instead of crashing later.

## M3 · Gameplay
- Dates worked: <dates> · Time spent: <hours>
- Goal: Implement session creation, joining by code, starting/advancing gameplay, server-side answer grading/scoring, and `/api/v1/results` for the Hub.
- What I built: Session and gameplay routes, controllers, services, and repositories (`/api/v1/sessions`, join/start/answer/next-end flow, `/api/v1/game-info`, and `/api/v1/results` with `X-Hub-Key`).
- Evidence: <PR link> · <commit hash 1> · <commit hash 2>
- Problem I hit: <describe any session state, duplicate answer/nickname, or scoring timing issue you hit>
- How I solved it: <describe server-side calculation, `409` conflict handling, or query fix>
- Decision I made and why: Computed scores and response timing on the server rather than trusting client-submitted scores, accepting extra server state/timing logic in exchange for cheat resistance.
- Changes to my design set: Finalized `game_sessions`, `players`, and `answers` uniqueness/check constraints (`uq_player_nickname`, `answers_player_question_unique`) and Hub `/results` auth behavior.
- What I would explain to a classmate: Always let the server calculate scores and enforce one-answer-per-question rules—never trust a client to send its own final points.

## M4 · Automated tests and server preparation
- Dates worked: <dates> · Time spent: <hours>
- Goal: Add unit tests (`jest.mock`), HTTP integration tests (`supertest`), coverage checks, and production/CI readiness.
- What I built: Jest unit test suites, `supertest` flow tests covering auth/roles/CRUD/errors, coverage configuration, and GitHub Actions checks.
- Evidence: <PR link> · <commit hash 1> · <commit hash 2>
- Problem I hit: <describe test DB setup, async teardown, or mock/assertion issue you hit>
- How I solved it: <describe how you isolated mocks, reset test state, or fixed assertions>
- Decision I made and why: Separated fast `jest.mock` rule tests from `supertest` HTTP tests against a test database, accepting test setup overhead in exchange for confidence across both layers.
- Changes to my design set: Documented test counts, coverage metrics, and verification commands (`npm run test:coverage`, `npx newman run ...`, `npm run check`).
- What I would explain to a classmate: Mock dependencies in unit tests to test edge cases fast, and run `supertest` against a real test DB to catch middleware, route, and SQL mistakes.

## M5 · API documentation and deployment
- Dates worked: <dates> · Time spent: <hours>
- Goal: Keep OpenAPI/Swagger and generated docs accurate, and deploy the API with PostgreSQL on Render.
- What I built: `src/docs/openapi.yaml` and Swagger UI at `/api/v1/docs/`, `docs:api` and `docs:dictionary` scripts, and live deployment at `https://library-mayhem.onrender.com`.
- Evidence: <PR link> · <commit hash 1> · <commit hash 2>
- Problem I hit: <describe any Render build/env/CORS/migration or Swagger sync issue you hit>
- How I solved it: <describe environment variable, start command, or OpenAPI update that fixed it>
- Decision I made and why: Generated `docs/api-reference.md` from `openapi.yaml` via `npm run docs:api` instead of hand-editing it, accepting script regeneration steps in exchange for docs staying in sync with the spec.
- Changes to my design set: Recorded live Render base URL, Swagger docs path, CORS configuration, and the January 15, 2027 expiry of the free PostgreSQL database.
- What I would explain to a classmate: Treat `openapi.yaml` and generated reference docs as part of your code—if an endpoint or status code changes, update the spec and regenerate instead of editing markdown by hand.

## M6 · The SE1 portfolio and the release
- Dates worked: <dates> · Time spent: <hours>
- Goal: Complete all M6 portfolio documentation and diagrams for the system as built, merge to `main`, and publish the `v1.0.0` GitHub release.
- What I built: Updated `docs/technical-spec.md`, `docs/data-dictionary.md`, `docs/api-reference.md`, `docs/user-guide.md`, `docs/se2-handoff.md`, `docs/diagrams/*.png`, `README.md` links, and `CHANGELOG.md` for `v1.0.0`.
- Evidence: <PR link> · <commit hash 1> · <commit hash 2>
- Problem I hit: <describe any leftover placeholder, diagram mismatch, or branch/PR issue before tagging `v1.0.0`>
- How I solved it: <describe how you audited `[Your` / `CHANGE_ME` / `TODO`, ran `npm run check`, and tagged `v1.0.0`>
- Decision I made and why: Documented the system as actually built rather than the early Week 6 design—including explicit trade-offs and known limits—accepting extra review effort before tagging `v1.0.0` in exchange for a reliable SE2 handoff.
- Changes to my design set: Synchronized all six diagrams (`use-case.png`, `class.png`, `sequence.png`, `activity.png`, `erd.png`, `architecture.png`), `package.json` (`1.0.0`), and `CHANGELOG.md`.
- What I would explain to a classmate: Before tagging `v1.0.0`, search `docs/` for leftover placeholders, make sure `package.json` and `CHANGELOG.md` match, and verify the full check passes on `main`.

## M7 · The Test Report
