# API reference: Library Mayhem API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`. Base URL: `/api/v1`. Try every endpoint in Swagger UI at `/api/v1/docs/`.

Every error answers `{ "error": { "code": "...", "message": "..." } }`. "Login" means the header `Authorization: Bearer <token>`.

## Hub Contract

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/health` | Is the API up, and can it reach the database? | nothing | 200, 503 |
| GET | `/game-info` | What the Hub shows about this game | nothing | 200 |
| GET | `/results` | Finished games, every player, and the podium (rule 7) | X-Hub-Key | 200, 400, 401 |

## Accounts

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| POST | `/auth/register` | Create a PLAYER account | nothing | 201, 400, 409 |
| POST | `/auth/login` | School ID and password in, a token out | nothing | 200, 400, 401 |
| GET | `/auth/me` | The account of the token | login | 200, 401 |

## Question Sets

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/question-sets` | List question sets | login | 200, 400, 401 |
| POST | `/question-sets` | Create a question set | login | 201, 400, 401, 403 |
| GET | `/question-sets/{id}` | Get a single question set by ID | login | 200, 400, 401, 404 |
| PATCH | `/question-sets/{id}` | Update a question set | login | 200, 400, 401, 403, 404 |
| DELETE | `/question-sets/{id}` | Delete a question set | login | 204, 400, 401, 403, 404 |

## Sessions

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| GET | `/sessions` | List game sessions | login | 200, 400, 401 |
| POST | `/sessions` | Create a game session | login | 201, 400, 401, 403, 404 |
| GET | `/sessions/{id}` | Get a single game session by ID | login | 200, 400, 401, 404 |

## Users

| Method | Path | What it does | Needs | Answers |
|---|---|---|---|---|
| PATCH | `/users/{id}/role` | Update a user's role (Admin) | login | 200, 400, 401, 403, 404 |

