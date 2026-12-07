\# StreamSphere - OTT Streaming Platform



A full-stack OTT platform with video content, playback entitlements, and subscriptions.



\## Tech Stack

\- \*\*Frontend\*\*: Next.js (App Router), TypeScript, Tailwind CSS

\- \*\*Backend\*\*: Node.js, Express, REST APIs, TypeScript

\- \*\*Python Service\*\*: FastAPI, Pydantic (Recommendations)

\- \*\*Database\*\*: PostgreSQL (with Prisma ORM)

\- \*\*Caching/Jobs\*\*: Redis

\- \*\*DevOps\*\*: Docker, Docker Compose, GitHub Actions



\## Features Implemented

\- \*\*Authentication\*\*: JWT-based login/register with refresh tokens.

\- \*\*RBAC\*\*: Admin and Viewer roles.

\- \*\*Content Catalog\*\*: Admin can add movies, users can browse.

\- \*\*Media Upload\*\*: Video and thumbnail uploads.

\- \*\*Playback Security\*\*: Short-lived signed URLs and subscription checks (prevents expired user replay).

\- \*\*Watch History\*\*: Progress tracking saved to database.

\- \*\*Recommendations\*\*: FastAPI service for personalized suggestions.

\- \*\*Dockerized\*\*: All services run via Docker Compose.



\## Setup Instructions (Local)

1\. Clone the repo: `git clone <repo-url>`

2\. Install dependencies: `npm install` in `apps/api` and `apps/web`.

3\. Start Docker containers: `docker-compose up -d`

4\. Run migrations: `docker exec -it streamsphere-api npx prisma migrate deploy`

5\. Start backend: `cd apps/api \&\& npm run dev`

6\. Start frontend: `cd apps/web \&\& npm run dev`

7\. Start Python service: `cd services/analytics \&\& uvicorn main:app --port 8010`



\## Docker Setup

Run the entire stack with:

```bash

docker-compose up -d --build

