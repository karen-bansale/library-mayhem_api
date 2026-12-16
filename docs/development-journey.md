# Development journey: Library Mayhem API

Student: [your name] · Section: [3-1 or 3-2] · Group: [group name]

One entry per milestone, written the week you did it. Newest at the bottom.

## M1 · Accounts, passwords and tokens
- Dates worked: [e.g. Nov 4 to Nov 7, 2026] · Time spent: [hours]
- Goal: [one sentence]
- What I built: [files and endpoints]
- Evidence: [pull request link] · [two or three commit hashes]
- Problem I hit: [the error or wrong behaviour]
- How I solved it: [what you tried, what worked, where you found the answer]
- Decision I made and why: [a rule, a limit or a name, and its cost]
- Changes to my design set: [ERD, data dictionary or endpoint table changes, or "none"]
- What I would explain to a classmate: [one idea, in your own words]

## Entry — 2026-12-16 (`feature/auth`)

- **What I worked on:** Installed the Weeks 12–18 kit into `library-mayhem_api` on the `feature/auth` branch, installed required dependencies (`bcryptjs`, `jsonwebtoken`, `multer`, `cors`, `helmet`, `swagger-ui-express`, `yaml`, `sequelize-cli`, plus `jest` and `supertest` as dev dependencies), added `JWT_SECRET` and `CORS_ORIGINS` to `.env`, `.env.example`, and `src/config/env.js`, and updated `.gitignore`.

- **What changed / verified:** Merged Week 11 work into `main`, verified `/api/v1/health` returns `200`, switched to `feature/auth`, and preserved user model/repository logic alongside `password_hash`.

- **Next steps / blockers:** Commit and push `feature/auth`, verify GitHub Actions lines A–G remain green, and implement login/authentication endpoints for Milestone 1 (knowing Postman requests return `401` until login tokens are sent).

## M2 · The question bank

## M3 · Gameplay

## M4 · Automated tests and server preparation

## M5 · API documentation and deployment

## M6 · The SE1 portfolio and the release

## M7 · The Test Report
