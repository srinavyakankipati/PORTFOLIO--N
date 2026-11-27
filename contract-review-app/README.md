# Clausewise — Contract Review Demo

A demo-ready MERN application for reviewing PDF and DOCX contracts. It extracts text, identifies termination, payment, liability, and confidentiality language, flags a small set of configurable risk patterns, and saves each review to MongoDB.

> **Scope and privacy:** Analysis uses local, explainable keyword rules; no contract text is sent to an AI provider. The uploaded file is held in memory only and discarded after parsing. Extracted text, clause excerpts, and review results are stored in MongoDB so a review can be reopened. Do not upload confidential contracts to this demo. Results can miss context or misread negation and are not legal advice. Scanned PDFs are not OCR-processed.

## Folder structure

```text
contract-review-app/
├── client/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api/http.js
│   │   ├── auth/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx
│   │   │   ├── ContractDetail.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── lib/HttpError.js
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── index.js
│   └── .env.example
├── package.json
└── README.md
```

## Backend API

All endpoints are under `/api`. Authentication uses an `HttpOnly`, `SameSite=Lax` session cookie; contract routes are scoped to the signed-in user.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | No | API health check |
| `POST` | `/auth/register` | No | Create an account and sign in |
| `POST` | `/auth/login` | No | Sign in |
| `POST` | `/auth/logout` | No | Clear the session cookie |
| `GET` | `/auth/me` | No | Read the current user; returns `{ "user": null }` when signed out |
| `POST` | `/contracts` | Yes | Upload one PDF/DOCX (`multipart/form-data`, field `file`) and save its review |
| `GET` | `/contracts?page=1&limit=10` | Yes | List the signed-in user's saved reviews |
| `GET` | `/contracts/:id` | Yes | Read one review, including extracted text and clause excerpts |
| `DELETE` | `/contracts/:id` | Yes | Delete a review and its extracted text |

Uploads are limited to one 10 MB PDF or DOCX at a time. The server validates the extension, MIME type, and basic file signature. Authentication and uploads are rate-limited.

## MongoDB schemas

### `User`

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, trimmed, up to 80 characters |
| `email` | String | Required, normalized to lowercase, unique |
| `passwordHash` | String | Required, bcrypt hash; omitted from queries by default |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

### `Contract`

| Field | Type | Notes |
| --- | --- | --- |
| `owner` | ObjectId → `User` | Required; all reads and deletes are owner-scoped |
| `originalName` | String | Uploaded filename, up to 255 characters |
| `fileType`, `fileSize` | String, Number | `pdf`/`docx` and original byte size; original file is not stored |
| `extractedText` | String | Parsed text, capped at 750,000 characters |
| `riskScore`, `riskLevel` | Number, String | Score 0–100; `low`, `moderate`, or `high` |
| `clauses` | Array of subdocuments | Four clause types, detection status, excerpt, clause score, and flags |
| `analyzer` | String | Version label for the local rules |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

The clause subdocument contains `type`, `title`, `present`, `excerpt`, `riskScore`, and `flags`. Each flag has a human-readable label and `medium` or `high` severity.

Each detected clause starts at 0 and gains points for configured indicators; an undetected clause receives 35 points. The overall score is the rounded mean of the four clause scores: 0–29 is low, 30–59 moderate, and 60–100 high. These thresholds are demo heuristics, not legal-risk measurements.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and a MongoDB instance. A local MongoDB server or MongoDB Atlas database can be used.

1. Install dependencies:

   ```sh
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Copy `server/.env.example` to `server/.env` (PowerShell: `Copy-Item server\.env.example server\.env`). Set `MONGODB_URI` to your running local MongoDB or Atlas connection string, then replace `JWT_SECRET` with a random value of at least 32 bytes. For example, generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep this file local; never share or commit your Atlas URI or secret.

3. Start the API and Vite client:

   ```sh
   npm run dev
   ```

   Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to this app's API on `http://127.0.0.1:5001`; development requests from other localhost ports are also allowed.

4. Run the analyzer tests:

   ```sh
   npm test
   ```

### Login troubleshooting

- Create an account on **Create an account** before signing in; the login form does not create users.
- If the page says the API is unavailable, check the `npm run dev` terminal. The API needs a valid `MONGODB_URI` and `JWT_SECRET` in `server/.env`, and a reachable MongoDB instance, before it can start.
- This app listens on port `5001` to avoid conflicts with common local services on `5000`. Vite proxies `/api` to that port.
- For Atlas, configure the database user and network access for your machine, then put the connection string only in `server/.env`. Do not paste it into chat or commit it.

## Build and deployment

`npm run build` builds the React client into `client/dist`. In production, the Express server serves that build and the API from the same origin; run it with `npm start` and set `NODE_ENV=production`, `MONGODB_URI`, and a strong `JWT_SECRET`. This same-origin arrangement keeps the session cookie compatible with `SameSite=Lax`.

For a platform such as Render, use `npm install && npm install --prefix server && npm install --prefix client && npm run build` as the build command and `npm start` as the start command. Configure MongoDB Atlas network access for the app host and use a database user with only the permissions the app needs. Never commit `.env` or use a placeholder JWT secret in production.

To host the client on a different origin, set `CLIENT_ORIGINS` on the server to the exact allowed origin(s), but use a same-site deployment or configure a deliberate cookie/CSRF strategy before changing cookie settings.
