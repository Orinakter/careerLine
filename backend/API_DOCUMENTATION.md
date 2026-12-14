# Job Platform Backend API Documentation

- **Base URL (Local Development)**: `http://localhost:5000`
- **API Prefix**: `/api/v1`
- **Allowed Frontend Origin (CORS)**: `http://localhost:3000` (`credentials: true`)
- **Total Endpoints**: 20 (1 health endpoint + 19 `/api/v1` endpoints)

---

## Authentication, Cookies, and CORS

The backend supports both **HTTP-only cookie** authentication (recommended for browser frontends) and **Bearer token** authentication (`Authorization: Bearer <token>`).

### Frontend Fetch Configuration

```ts
fetch('http://localhost:5000/api/v1/...', {
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
});
```

### Cookie Settings (`accessToken` by default)

- **Development (`NODE_ENV=development`)**: `httpOnly: true`, `secure: false`, `sameSite: 'lax'`, `path: '/'`, `maxAge: 7 days`.
- **Production (`NODE_ENV=production`)**: `httpOnly: true`, `secure: true`, `sameSite: 'none'`, `path: '/'`, `maxAge: 7 days`. Requires HTTPS and a matching HTTPS `CLIENT_URL` origin.

---

## Standard Response & Error Formats

### Success Response

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Descriptive success message",
  "data": {}
}
```

(`data` is omitted for endpoints that return no payload, such as logout or delete.)

### Error Response

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "path": "body.email",
      "message": "Valid email is required"
    }
  ]
}
```

(`errors` is included when detailed field errors exist; `stack` is only included in `development`.)

---

## Endpoints

### 1. Health

#### `GET /health`
- **Authentication**: None (Public)
- **Allowed Roles**: Any
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "message": "Server is healthy",
    "data": {
      "environment": "development",
      "timestamp": "2026-12-09T16:00:00.000Z"
    }
  }
  ```
- **Error Responses**: `500 Internal Server Error`

---

### 2. Authentication (`/api/v1/auth`)

#### `POST /api/v1/auth/register`
- **Authentication**: None (Public)
- **Allowed Roles**: Public registration allows `CANDIDATE` (default) or `RECRUITER`.
- **Params / Query**: None
- **Request Body**:
  - `name`: `string` (trimmed, 2–100 chars, required)
  - `email`: `string` (valid email, lowercased, required)
  - `password`: `string` (8–72 chars, required)
  - `role`: `'CANDIDATE' | 'RECRUITER'` (optional, defaults to `'CANDIDATE'`)
- **Success Response (`201 Created`)**: Sets HTTP-only auth cookie and returns:
  ```json
  {
    "success": true,
    "statusCode": 201,
    "message": "User registered successfully",
    "data": {
      "user": {
        "id": "uuid",
        "name": "Jane Doe",
        "email": "jane@example.com",
        "role": "CANDIDATE",
        "phone": null,
        "bio": null,
        "resumeUrl": null,
        "createdAt": "2026-12-09T16:00:00.000Z",
        "updatedAt": "2026-12-09T16:00:00.000Z"
      },
      "accessToken": "<jwt>"
    }
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Zod validation failure or malformed JSON
  - `409 Conflict`: Email is already registered

#### `POST /api/v1/auth/login`
- **Authentication**: None (Public)
- **Allowed Roles**: Any registered user
- **Params / Query**: None
- **Request Body**:
  - `email`: `string` (valid email, lowercased, required)
  - `password`: `string` (min 1 char, required)
- **Success Response (`200 OK`)**: Sets HTTP-only auth cookie and returns `{ user, accessToken }` (without `password`).
- **Error Responses**:
  - `400 Bad Request`: Zod validation failure
  - `401 Unauthorized`: Invalid email or password

#### `POST /api/v1/auth/logout`
- **Authentication**: None (Public)
- **Allowed Roles**: Any
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Clears auth cookie and returns:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "message": "Logged out successfully"
  }
  ```
- **Error Responses**: `500 Internal Server Error`

#### `GET /api/v1/auth/me`
- **Authentication**: Required (Cookie or Bearer JWT)
- **Allowed Roles**: `ADMIN`, `RECRUITER`, `CANDIDATE`
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Returns `data` as the user profile (without `password`).
- **Error Responses**:
  - `401 Unauthorized`: Missing, invalid, or expired token, or user no longer exists
  - `404 Not Found`: User not found

---

### 3. Users (`/api/v1/users`)

#### `GET /api/v1/users/me`
- **Authentication**: Required
- **Allowed Roles**: `ADMIN`, `RECRUITER`, `CANDIDATE`
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Returns current user's profile (`id`, `name`, `email`, `role`, `phone`, `bio`, `resumeUrl`, `createdAt`, `updatedAt`).
- **Error Responses**:
  - `401 Unauthorized`: Missing/invalid/expired token
  - `404 Not Found`: User profile not found

#### `PATCH /api/v1/users/me`
- **Authentication**: Required
- **Allowed Roles**: `ADMIN`, `RECRUITER`, `CANDIDATE`
- **Params / Query**: None
- **Request Body** (at least one field required):
  - `name`: `string` (trimmed, 2–100 chars, optional)
  - `phone`: `string | null` (trimmed, 5–30 chars, optional)
  - `bio`: `string | null` (trimmed, max 1000 chars, optional)
  - `resumeUrl`: `string | null` (valid URL, optional)
- **Success Response (`200 OK`)**: Returns updated user profile (without `password`).
- **Error Responses**:
  - `400 Bad Request`: Validation error (e.g. empty body or invalid URL)
  - `401 Unauthorized`: Missing/invalid/expired token
  - `404 Not Found`: User profile not found

---

### 4. Companies (`/api/v1/companies`)

#### `POST /api/v1/companies`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER`, `ADMIN`
- **Params / Query**: None
- **Request Body**:
  - `name`: `string` (trimmed, 2–120 chars, required)
  - `description`: `string` (trimmed, max 2000 chars, optional)
  - `website`: `string` (valid URL, optional)
  - `location`: `string` (trimmed, 2–150 chars, optional)
  - `industry`: `string` (trimmed, 2–100 chars, optional)
- **Success Response (`201 Created`)**: Returns created company object (`id`, `name`, `description`, `website`, `location`, `industry`, `ownerId`, `createdAt`, `updatedAt`).
- **Error Responses**:
  - `400 Bad Request`: Validation failed
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: User role is not `RECRUITER` or `ADMIN`
  - `409 Conflict`: User already has a registered company

#### `GET /api/v1/companies/me`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER`, `ADMIN`
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Returns the authenticated owner's company object.
- **Error Responses**:
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Insufficient role
  - `404 Not Found`: Company profile not found

#### `PATCH /api/v1/companies/me`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER`, `ADMIN`
- **Params / Query**: None
- **Request Body** (at least one field required):
  - `name`: `string` (2–120 chars, optional)
  - `description`: `string | null` (max 2000 chars, optional)
  - `website`: `string | null` (valid URL, optional)
  - `location`: `string | null` (2–150 chars, optional)
  - `industry`: `string | null` (2–100 chars, optional)
- **Success Response (`200 OK`)**: Returns updated company object.
- **Error Responses**:
  - `400 Bad Request`: Validation failed
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Insufficient role
  - `404 Not Found`: Company profile not found

---

### 5. Jobs (`/api/v1/jobs`)

#### `GET /api/v1/jobs`
- **Authentication**: None (Public)
- **Allowed Roles**: Any
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Returns array of `PUBLISHED` jobs ordered by `createdAt` descending, each with `company` summary (`id`, `name`, `location`, `industry`, `website`).
- **Error Responses**: `500 Internal Server Error`

#### `GET /api/v1/jobs/me`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER`, `ADMIN`
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Returns array of jobs created by the authenticated recruiter (`DRAFT`, `PUBLISHED`, and `CLOSED`), ordered by `createdAt` descending, with `company` summary.
- **Error Responses**:
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Role is not `RECRUITER` or `ADMIN`

#### `GET /api/v1/jobs/:id`
- **Authentication**: Optional (Public for `PUBLISHED` jobs; authenticated owner or `ADMIN` required for `DRAFT` or `CLOSED` jobs)
- **Allowed Roles**: Any for `PUBLISHED`; owning `RECRUITER` or `ADMIN` for unpublished
- **Params**:
  - `id`: `string` (UUID, required)
- **Query / Body**: None
- **Success Response (`200 OK`)**: Returns job details with `company` summary.
- **Error Responses**:
  - `400 Bad Request`: Invalid job UUID
  - `404 Not Found`: Job does not exist or is unpublished and requester is not owner/`ADMIN`

#### `POST /api/v1/jobs`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER`, `ADMIN`
- **Params / Query**: None
- **Request Body**:
  - `title`: `string` (3–150 chars, required)
  - `description`: `string` (10–10000 chars, required)
  - `location`: `string` (2–150 chars, required)
  - `jobType`: `'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP'` (required)
  - `workplaceType`: `'ONSITE' | 'REMOTE' | 'HYBRID'` (required)
  - `status`: `'DRAFT' | 'PUBLISHED' | 'CLOSED'` (optional, defaults to `'DRAFT'`)
  - `salaryMin`: `integer >= 0` (optional)
  - `salaryMax`: `integer >= 0` (optional; must be `>= salaryMin` when both provided)
- **Success Response (`201 Created`)**: Returns created job with `company` summary.
- **Error Responses**:
  - `400 Bad Request`: Validation failure, invalid salary range, or user has not created a company yet
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Insufficient role

#### `PATCH /api/v1/jobs/:id`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER` (must own the job), `ADMIN`
- **Params**:
  - `id`: `string` (UUID, required)
- **Query**: None
- **Request Body** (at least one field required):
  - `title`, `description`, `location`, `jobType`, `workplaceType`, `status`, `salaryMin` (nullable), `salaryMax` (nullable)
  - Combined `salaryMax` (new or existing) must be `>= salaryMin` (new or existing).
- **Success Response (`200 OK`)**: Returns updated job with `company` summary.
- **Error Responses**:
  - `400 Bad Request`: Validation failed or invalid salary range
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Not role `RECRUITER`/`ADMIN` or not job owner
  - `404 Not Found`: Job not found

#### `DELETE /api/v1/jobs/:id`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER` (must own the job), `ADMIN`
- **Params**:
  - `id`: `string` (UUID, required)
- **Query / Body**: None
- **Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "statusCode": 200,
    "message": "Job deleted successfully"
  }
  ```
- **Error Responses**:
  - `400 Bad Request`: Invalid job UUID
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Not role `RECRUITER`/`ADMIN` or not job owner
  - `404 Not Found`: Job not found

---

### 6. Applications (`/api/v1/applications`)

#### `POST /api/v1/applications`
- **Authentication**: Required
- **Allowed Roles**: `CANDIDATE`
- **Params / Query**: None
- **Request Body**:
  - `jobId`: `string` (UUID, required)
  - `coverLetter`: `string` (trimmed, max 5000 chars, optional)
  - `resumeUrl`: `string` (valid URL, optional)
- **Success Response (`201 Created`)**: Returns created application with `job` and `job.company` summary.
- **Error Responses**:
  - `400 Bad Request`: Validation failed or job status is not `PUBLISHED`
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Role is not `CANDIDATE`
  - `404 Not Found`: Job not found
  - `409 Conflict`: Candidate has already applied for this job

#### `GET /api/v1/applications/me`
- **Authentication**: Required
- **Allowed Roles**: `CANDIDATE`
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Returns array of the authenticated candidate's applications ordered by `createdAt` descending, including `job` and `job.company`.
- **Error Responses**:
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Role is not `CANDIDATE`

#### `GET /api/v1/applications/recruiter`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER`, `ADMIN`
- **Params / Query / Body**: None
- **Success Response (`200 OK`)**: Returns array of applications for jobs owned by the recruiter (or all applications for `ADMIN`), ordered by `createdAt` descending, including `job`, `job.company`, and safe `candidate` fields (`id`, `name`, `email`, `phone`, `bio`, `resumeUrl`).
- **Error Responses**:
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Role is not `RECRUITER` or `ADMIN`

#### `PATCH /api/v1/applications/:id/status`
- **Authentication**: Required
- **Allowed Roles**: `RECRUITER` (must own the job), `ADMIN`
- **Params**:
  - `id`: `string` (UUID, required)
- **Query**: None
- **Request Body**:
  - `status`: `'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'REJECTED' | 'ACCEPTED'` (required)
- **Success Response (`200 OK`)**: Returns updated application with `job` and `candidate` summary (`id`, `name`, `email`).
- **Error Responses**:
  - `400 Bad Request`: Validation failed
  - `401 Unauthorized`: Missing/invalid token
  - `403 Forbidden`: Not role `RECRUITER`/`ADMIN` or recruiter does not own the job
  - `404 Not Found`: Application not found
