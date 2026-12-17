# Changelog

All notable changes, newest first.

## 1.0.0 (Weeks 15 to 16): Render deployment, live verification, and SE1 portfolio release
- Moved `sequelize-cli` to `dependencies` and prefixed `start:render` with `npx` to resolve `status 127` on Render
- Deployed `library-mayhem_api` to `https://library-mayhem.onrender.com` with PostgreSQL and `/api/v1/health` reporting `"database": "up"`
- Completed live Postman smoke test (admin login, host and two player registrations, host promotion, short game, and `/results` read with live API key)
- Added `technical-spec.md`, `data-dictionary.md`, `api-reference.md`, `user-guide.md`, `se2-handoff.md`, six updated diagrams in `docs/diagrams/`, and `README.md` deployment/docs links

## 0.4.0 (Week 14): API documentation and verification polish
- Added OpenAPI specification and documentation generation scripts (`docs:api` and `docs:dictionary`)
- Verified endpoint behavior, error responses, and CI checks

## 0.3.0 (Week 13): Gameplay flow, hub integration, and results endpoints
- Implemented game session flow, host/player actions, and `/results` retrieval with API key authentication

## 0.2.0 (Week 12): Role management, validation, and test suite
- Added role-based access (admin, host, player), request validators, and Jest/Supertest integration tests

## 0.1.0 (Weeks 10 to 11): Foundation
- Set up Express, Sequelize ORM, PostgreSQL models/migrations, and base API structure
