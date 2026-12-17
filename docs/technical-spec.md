# Technical specification: Library Mayhem API

Version 1.0.0, SE1 final build. Developer: Karen Bansale (karen-bansale), BSCS 3-2. Group: Group 12.

## 1. Purpose and scope

Library Mayhem is a fast-paced campus library tournament game where players race through challenges and trivia inside the library. Players compete in game sessions, hosts manage and run matches or rooms, and admins manage accounts and elevated roles. The Library Game Hub reads game outcomes and standings through the results API using a hub API key.

This SE1 release covers the backend REST API built with Node.js, Express, Sequelize ORM, and PostgreSQL, including authentication, role-based access control, validation, gameplay and results endpoints, database migrations, and automated/Postman verification. SE2 will build the client-side frontend interface and connect it to the live API and documentation.

## 2. Architecture

![Architecture](diagrams/architecture.png)

When a request arrives at the Express server, it first passes through global middleware (such as `helmet`, `cors`, `morgan`, and JSON body parsing) and route matching. From there, it moves down through the layered backend—Routes, Validators, Controllers, Services, Repositories, and Models—where errors are caught and formatted into consistent JSON responses.

| Layer | Folder | Responsibility | Never |
|---|---|---|---|
| Routes | `src/routes` | Define HTTP endpoints, attach middleware/auth/validators, and forward requests to controllers | Put business logic, SQL/ORM queries, or raw error formatting inside route definitions |
| Validators | `src/validators` | Validate and sanitize request params, query strings, and request bodies using `express-validator` | Query the database directly or execute game/domain business rules |
| Controllers | `src/controllers` | Parse HTTP requests, call the appropriate service method, and return HTTP status codes and JSON payloads | Write raw SQL/Sequelize queries or embed complex domain/scoring rules |
| Services | `src/services` | Enforce business rules, state transitions, permissions, and orchestration across repositories | Handle HTTP `req`/`res` objects directly or bypass repository/model constraints |
| Repositories | `src/repositories` | Encapsulate Sequelize data-access queries, filtering, pagination, and persistence operations | Embed HTTP status codes or controller/view formatting logic |
| Models | `src/models` | Define Sequelize schemas, data types, associations, and model-level definitions | Issue network calls, read `process.env` secrets directly in hooks, or handle HTTP responses |

## 3. Data

The PostgreSQL database managed by Sequelize migrations contains <!-- e.g., 6 --> tables (`<!-- list tables e.g. users, games, ... -->`). Full table and column definitions are documented in [Data Dictionary](data-dictionary.md).

![ERD](diagrams/erd.png)

PostgreSQL enforces data integrity at the database level through `PRIMARY KEY` and `UNIQUE` constraints (preventing duplicate identifiers/records), `NOT NULL` and `CHECK` constraints (enforcing valid ranges/values), and `FOREIGN KEY` constraints with referential actions (preserving parent-child integrity). In `src/utils/constraint-map.js` (or the project's database constraint mapper), database and Sequelize constraint errors are mapped to domain/HTTP error codes and messages—for example, unique constraint violations map to conflict errors (`409` / domain conflict code), foreign key or invalid reference errors map to bad-request/not-found or validation codes, and check/not-null violations map to validation errors (`400` / validation code)—so raw database internals are not leaked to clients.

## 4. Security

| Concern | Decision |
|---|---|
| Passwords | Hashed at rest using `bcryptjs` (`bcrypt` salted hashes) before storing in PostgreSQL; plain-text passwords are never logged or returned in responses |
| Login and tokens | Users authenticate via login credentials to receive a signed JWT (`jsonwebtoken`), sent in the `Authorization: Bearer <token>` header and verified on protected routes |
| Roles | Role-based authorization (`admin`, `host`, `player`) checks the authenticated user's role before allowing privileged actions such as host promotion or admin operations |
| Input | Request parameters, headers, and bodies are validated with `express-validator` and malformed/invalid payloads are rejected before reaching core domain logic |
| Your game's trust boundary | The server owns authentication state, role checks, session/game state transitions, scores, and final results—never trusting client-supplied scores, roles, or completion flags |
| Browsers (CORS) | Controlled via `cors` middleware configured with allowed origins (`CORS_ORIGINS`) rather than unrestricted cross-origin access |
| The Hub | The Library Game Hub accesses `/results` (and hub endpoints) using a dedicated API key (`HUB_API_KEY`) verified on the server |

## 5. Quality

Automated backend tests are run with Jest (`npm test`) and Supertest (`<!-- run npm test and npm run test:coverage to fill exact counts and % -->`: <!-- X --> unit tests and <!-- Y --> HTTP/integration tests, with <!-- Z% --> line coverage). Live end-to-end verification was also executed in Postman against the `Render` environment (`admin` login, `host` and two `player` registrations, host promotion, a short game session, and reading `/results` with the live key, passing all <!-- N --> requests/assertions). Automated repository and CI checks run via `npm run check` (`node scripts/ci-check.js`).

## 6. Deployment

Library Mayhem is deployed on Render (`https://library-mayhem.onrender.com`) with a Node.js web service (`library_mayhem`) and a PostgreSQL 18 database (`library_mayhem`)[cite: 1]. The web service starts using `npm run start:render` (`npx sequelize-cli db:migrate && node scripts/create-admin.js && node src/server.js`) so migrations run automatically, the admin account is initialized, and the server starts cleanly[cite: 2]. Free-plan limits apply: the web service can spin down when idle (causing a cold-start delay on the next request), and the free PostgreSQL database expires 30 days after creation (**January 15, 2027**, from **December 16, 2026**).

## 7. Decisions and their reasons

| Decision | Reason | Alternative not taken |
|---|---|---|
| Move `sequelize-cli` to `dependencies` and run via `npx` in `start:render` | Ensures `sequelize-cli` is available during Render runtime migrations and avoids `status 127` (`command not found`) | Leaving `sequelize-cli` only in `devDependencies` or calling `./node_modules/.bin/sequelize-cli` directly without `npx` |
| Separate layered architecture (Routes, Validators, Controllers, Services, Repositories, Models) | Keeps HTTP concerns, input validation, business rules, and database queries isolated and testable | Putting business logic and database calls directly inside Express route handlers or controllers |
| Authenticate Hub `/results` access with `HUB_API_KEY` while using JWT + RBAC for user sessions | Separates machine-to-machine hub reads from user-authenticated gameplay/admin actions | Exposing `/results` publicly without authentication or forcing the Hub to use an interactive user login flow |
| Enforce relational integrity in PostgreSQL and map errors in `constraint-map.js` | Guarantees consistency even under concurrent requests while returning clean API errors | Relying solely on application-level checks or returning raw PostgreSQL/Sequelize error objects |
| Host backend and PostgreSQL on Render free tier for SE1 deployment | Allows fast, zero-cost live verification and portfolio demonstration without upfront cloud billing | Paying for always-on instances during initial SE1 development or delaying live deployment until SE2 |