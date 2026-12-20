# OpenJob API

REST API built with Express and PostgreSQL. Database structure is managed with
timestamped `node-pg-migrate` migrations.

## Local setup

1. Copy `.env.example` to `.env` and set your PostgreSQL credentials and unique
   `ACCESS_TOKEN_KEY` and `REFRESH_TOKEN_KEY` values. The checked-out `.env`
   contains development placeholders only.
2. Create the PostgreSQL database named in `PGDATABASE`.
3. Install dependencies with `npm install`.
4. Create/update the tables with `npm run db:migrate` (or `npm run migrate:up`).
5. Start the API with `npm run start:dev`.

The server listens on `HOST:PORT`. Access tokens expire after three hours.

## API

Public endpoints: `POST /users`, `GET /users/:id`, `GET /companies`,
`GET /categories`, public `GET` routes under `/jobs`, and
`POST|PUT /authentications`.

Company and category creation (`POST`) requires authentication, as do all
company/category/job updates and deletions.

Logout (`DELETE /authentications`) also requires a valid access token in the
`Authorization: Bearer <access_token>` header, as well as the refresh token in
the request body.

All company/category/job mutations, all application and bookmark operations,
`GET /applications`, `GET /bookmarks`, and `/profile` routes require
`Authorization: Bearer <access_token>`. `POST /authentications` registers a
refresh token in PostgreSQL; logout revokes it.

`GET /jobs` supports `title` and `company-name` query parameters. API responses
use a JSON envelope with a `status` property and `data` on success.

The database relationships are illustrated in [ERD-OpenJob-versi-1.png](./ERD-OpenJob-versi-1.png).

Database changes are stored in one timestamped migration per table under
`migrations/`. The original combined migration remains as a no-op compatibility
baseline so databases that already recorded it can apply the split migrations
without recreating existing tables.

Application code is split by responsibility: route definitions live in
`src/routes/`, request handlers in `src/controllers/`, reusable database
operations in `src/services/`, validation schemas in `src/config/`, and
authentication/error handling in `src/middleware/`.
