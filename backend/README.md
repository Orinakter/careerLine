# Job Platform Backend

Modular REST API backend for a Job Platform MVP built with Node.js, Express 5, TypeScript, Prisma ORM 7 (`@prisma/adapter-pg`), PostgreSQL, and Zod.

## Features

- **Authentication & Authorization**: Register, login, logout, current user endpoint, JWT access tokens, HTTP-only cookie + Bearer token support, bcrypt password hashing, and role-based access control (`ADMIN`, `RECRUITER`, `CANDIDATE`).
- **User Profiles**: Retrieve and update authenticated user profile details.
- **Companies**: Recruiters/Admins can create, retrieve, and update their company profile.
- **Jobs**: Recruiters/Admins can create, update, and delete their jobs; public listing of published jobs and detail retrieval with draft/closed visibility protection.
- **Applications**: Candidates can apply to published jobs and view their applications; Recruiters/Admins can inspect applications for owned jobs and update application status.
- **Validation & Error Handling**: Reusable Zod request validation (`body`, `params`, `query`), centralized global error handler (Zod, Prisma, JWT, `ApiError`), 404 handler, and consistent JSON responses.

## Tech Stack

- Node.js + Express.js 5
- TypeScript
- Prisma ORM 7.10.1 (`@prisma/client`, `@prisma/adapter-pg`, `pg`)
- PostgreSQL
- Zod
- bcrypt & jsonwebtoken
- cookie-parser, cors, dotenv, http-status
- tsx

## Installation

Run all commands inside the `backend/` directory:

```bash
cd backend
npm install
```

## Environment Variables

Configure `backend/.env` (never commit `.env` files):

| Variable | Description | Default / Notes |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `NODE_ENV` | Runtime environment (`development`, `production`, `test`) | `development` |
| `PORT` | HTTP server port | `5000` |
| `JWT_SECRET` | Secret key for signing JWT access tokens (min 16 chars) | Required |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `COOKIE_NAME` | HTTP-only auth cookie name | `accessToken` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:3000` |
| `BCRYPT_SALT_ROUNDS` | bcrypt hashing cost factor (4–15) | `10` |

## Development & Verification Commands

Run inside `backend/`:

```bash
# Start development server with watch mode
npm run dev

# Type-check without emitting files
npm run typecheck

# Compile TypeScript to dist/
npm run build

# Start compiled production server
npm start

# Run automated tests
npm test
```

## Prisma Commands

Prisma 7 configuration is located in `prisma.config.ts`, with the schema at `prisma/schema.prisma`:

```bash
# Validate Prisma schema
npm run prisma:validate

# Generate Prisma Client into src/generated/prisma
npm run prisma:generate

# Create and apply migrations (when ready to apply schema changes to the database)
npx prisma migrate dev --name init
```

## API Endpoints

Base URL: `/api/v1` (plus `GET /health`)

### Health

- `GET /health` — Server health check (Public)

### Auth (`/api/v1/auth`)

- `POST /api/v1/auth/register` — Register as `CANDIDATE` (default) or `RECRUITER` (Public)
- `POST /api/v1/auth/login` — Authenticate and receive JWT + HTTP-only cookie (Public)
- `POST /api/v1/auth/logout` — Clear auth cookie (Public)
- `GET /api/v1/auth/me` — Get currently authenticated user (Authenticated)

### Users (`/api/v1/users`)

- `GET /api/v1/users/me` — Get current user's profile (Authenticated)
- `PATCH /api/v1/users/me` — Update `name`, `phone`, `bio`, `resumeUrl` (Authenticated)

### Companies (`/api/v1/companies`)

- `POST /api/v1/companies` — Create company for current user (`RECRUITER`, `ADMIN`)
- `GET /api/v1/companies/me` — Get current user's company (`RECRUITER`, `ADMIN`)
- `PATCH /api/v1/companies/me` — Update current user's company (`RECRUITER`, `ADMIN`)

### Jobs (`/api/v1/jobs`)

- `GET /api/v1/jobs` — Get all `PUBLISHED` jobs (Public)
- `GET /api/v1/jobs/me` — Get authenticated recruiter's jobs including `DRAFT` and `CLOSED` (`RECRUITER`, `ADMIN`)
- `GET /api/v1/jobs/:id` — Get single job; unpublished jobs visible only to owner or `ADMIN` (Public / Optional Auth)
- `POST /api/v1/jobs` — Create a job under the recruiter's company (`RECRUITER`, `ADMIN`)
- `PATCH /api/v1/jobs/:id` — Update owned job (`RECRUITER` owner, `ADMIN`)
- `DELETE /api/v1/jobs/:id` — Delete owned job (`RECRUITER` owner, `ADMIN`)

For full request/response schemas and error specifications, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

### Applications (`/api/v1/applications`)

- `POST /api/v1/applications` — Apply to a `PUBLISHED` job (`CANDIDATE`)
- `GET /api/v1/applications/me` — Get current candidate's applications (`CANDIDATE`)
- `GET /api/v1/applications/recruiter` — Get applications for recruiter-owned jobs (`RECRUITER`, `ADMIN`)
- `PATCH /api/v1/applications/:id/status` — Update application status for owned job (`RECRUITER` owner, `ADMIN`)

## Folder Architecture

```text
backend/
  prisma/
    schema.prisma
  prisma.config.ts
  package.json
  tsconfig.json
  src/
    app.ts
    server.ts
    config/
      index.ts
    lib/
      prisma.ts
    middlewares/
      auth.ts
      globalErrorHandler.ts
      notFound.ts
      validateRequest.ts
    modules/
      auth/
      user/
      company/
      job/
      application/
    routes/
      index.ts
    types/
      express.d.ts
    utils/
      ApiError.ts
      catchAsync.ts
      sendResponse.ts
    generated/
      prisma/
  tests/
    middleware-and-utils.test.ts
    services.test.ts
```
