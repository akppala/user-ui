# Customer Workspace UI

A React and TypeScript single-page app for viewing and managing customer records. It includes Google sign-in, customer search, server-side pagination, and create, update, and delete actions.

## Requirements

- Node.js 22.12 or newer
- npm
- The customer backend running and reachable from the browser
- A Google OAuth 2.0 Web client ID configured for Google Identity Services

## Setup

From this directory, install the dependencies:

```sh
npm install
```

Create a local environment file from the example:

```sh
cp .env.example .env
```

Set the values in `.env`:

| Variable | Purpose | Local default/example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for customer endpoints under `/api/customers` | `http://localhost:8080` |
| `VITE_USER_API_URL` | Base URL for Google token validation at `/api/auth/me` | `http://localhost:8080` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Web client ID used by Google Identity Services | Set your configured client ID |

The current app can use the same backend base URL for both API variables. `VITE_USER_API_URL` falls back to `VITE_API_URL` when omitted. These are Vite client-side variables and are included in the browser bundle; do not put secrets in them.

For local development, configure the Google OAuth client with the frontend origin `http://localhost:5173`. The backend must allow that origin through CORS and must validate the ID token against the same Google client ID.

## Run

Start the Vite development server:

```sh
npm run dev
```

Open the URL Vite prints, normally <http://localhost:5173>.

The frontend expects these backend endpoints:

- `GET /api/auth/me` accepts `Authorization: Bearer <Google ID token>` and returns the signed-in user profile.
- `GET /api/customers?page=0&size=25&sort=id,asc` returns a page of customers. An optional `q` query parameter filters results.
- `POST /api/customers`, `PUT /api/customers/{id}`, and `DELETE /api/customers/{id}` manage customer records.

If the backend uses another host or port, update the API URL variables in `.env` and restart the Vite server.

## Other Commands

```sh
npm run build    # Type-check and create the production bundle in dist/
npm test         # Run the unit test suite once
npm run test:coverage # Run tests and generate coverage reports (90% minimum line coverage)
npm run lint     # Run ESLint
npm run preview  # Preview the production build locally
```

Coverage reports are written to `coverage/`, including an HTML report at `coverage/index.html`.

## Authentication and Session

Google Identity Services is loaded by the sign-in page. The returned ID token is stored in browser `sessionStorage` and sent as a bearer token when loading the current user and making customer API requests. Signing out clears the stored token. Closing the browser tab ends the session storage lifetime.
