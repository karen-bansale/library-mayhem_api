# Library Mayhem API
Backend API for **library mayhem**, a tournament game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Karen bansale (karen-bansale), BSCS 3-2
- Group and game concept: group 12

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

Live API: https://library-mayhem.onrender.com/api/v1

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| DATABASE_URL | (optional) | PostgreSQL connection URL. When set, DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD are not required. |
| DB_SSL | false | Set to `true` to use PostgreSQL SSL. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |

## Demo accounts

Demo password for seeded accounts: `Aklat-Demo-2026`.

| School ID | Username | Role |
|---|---|---|
| `2099-00001` | `host_alex` | HOST |
| `2099-00002` | `player_sam` | PLAYER |
| `2099-00003` | `player_jamie` | PLAYER |
| `2099-00000` | `demo_admin` | ADMIN |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |
| POST | /api/v1/sessions | Host starts a new game session in LOBBY status with a 6-digit code. Requires a host JWT bearer token. | 201 (403 if player, 400 if invalid payload) |
| GET | /api/v1/sessions/:code | Read details and current status (LOBBY, RUNNING, CLOSED) of a session by 6-digit code. | 200 (400 if not 6 digits, 404 if not found) |
 | PATCH | /api/v1/sessions/:code | Host updates session status (LOBBY -> RUNNING -> CLOSED). Requires host role. | 200 (403 if player, 409 if invalid transition) |
| POST | /api/v1/sessions/:code/players | Player joins a LOBBY session (2–24 char nickname) or rejoins with existing player ID (rejoined: true). | 201 on new join, 200 on rejoin (400 short/invalid nick, 409 taken nick or joined late) | 

## What "completed" means in my game

In Library Mayhem, `completed` is `true` when a player's total submitted answers in `answers` matches the total number of questions in the game session's `question_set` (`COUNT(answers)` for that `player_id` equals `COUNT(questions)` for that `set_id`). Otherwise, `completed` is `false`.

## Tables

| Table | Purpose |
| :--- | :--- |
| `users` | Accounts for hosts and players (`school_id`, `username`, `password_hash`, `role`, `created_at`) |
| `question_sets` | Quiz sets created by a host (`host_id`, `title`, `description`, `created_at`) |
| `questions` | Questions inside a `question_set` (`set_id`, `question_text`, `time_limit_seconds`, `correct_choice_id`, `created_at`) |
| `choices` | Answer choices per question (`question_id`, `choice_label`, `choice_text`) |
| `game_sessions` | Game rooms and run states (`session_code`, `host_id`, `set_id`, `status`, `shift_timer_seconds`, `chaos_meter`, `created_at`, `started_at`, `ended_at`) |
| `players` | Players who joined a session (`session_id`, `user_id`, `nickname`, `score`, `joined_at`, `finished_at`) |
| `answers` | Submitted answers per player and question (`player_id`, `question_id`, `submitted_choice_id`, `is_correct`, `response_time_sec`, `stars_earned`, `answered_at`) |

## How to run the tests

Make sure your test database and environment variables are configured before running Jest.

1. Run all unit and API tests:
   npm test
   npm run test:coverage

## Session gameplay rules

- Changing a session to `RUNNING` starts question position 1 and sets `question_started_at`.
- A host advances one question at a time with `PATCH /sessions/:code` and `{ "status": "RUNNING", "current_position": 2 }`. Skipping a position returns `409 NOT_NEXT_QUESTION`; advancing past the final question returns `409 NO_MORE_QUESTIONS`.
- `GET /sessions/:code/question` returns the current question and choices without correctness fields.
- A player is completed after submitting an answer for every question in the set. The API stores that moment in `players.finished_at`; leaderboard and `/results` use this marker.
- Correct answers score 5 points in the first third of the time limit, 3 in the second third, and 1 in the final third. Incorrect or late answers score 0.

## Tables

[List your tables, one line each, in the order of your migrations.]

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## Documentation & Portfolio

* [Technical Specification](docs/technical-spec.md)
* [Data Dictionary](docs/data-dictionary.md)
* [API Reference](docs/api-reference.md)
* [User Guide](docs/user-guide.md)
* [SE2 Handoff](docs/se2-handoff.md)
* [Diagrams Folder](docs/diagrams/)
* [Changelog](CHANGELOG.md)
