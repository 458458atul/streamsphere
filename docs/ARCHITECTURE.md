\# StreamSphere Architecture \& ER Diagram



\## System Architecture

The system follows a modular microservice-like architecture:



1\. \*\*Frontend (Next.js - Port 3001)\*\*

&#x20;  - Server-side rendering (SSR) and Client-side components.

&#x20;  - Handles UI, Video Player, Auth state.

&#x20;  

2\. \*\*API Gateway / Main Backend (Node.js/Express - Port 5001)\*\*

&#x20;  - Handles Auth, Content, Media Upload, Playback tokens.

&#x20;  - Connects with PostgreSQL (via Prisma).

&#x20;  - Calls Python Service for recommendations.



3\. \*\*Python Analytics Service (FastAPI - Port 8010)\*\*

&#x20;  - Independent service for generating personalized recommendations.

&#x20;  - Receives user history from Node.js and returns ranked content IDs.



4\. \*\*Database \& Cache (Dockerized)\*\*

&#x20;  - \*\*PostgreSQL (Port 5433)\*\*: Main system of record.

&#x20;  - \*\*Redis (Port 6381)\*\*: Caching and background jobs (BullMQ).



\## Database ER Diagram (Entities \& Relationships)

\- \*\*User\*\*: (id, email, passwordHash, role). Has one-to-many relations with Subscriptions, Playlists, and WatchHistory.

\- \*\*Content\*\*: (id, title, type, releaseYear). Represents a Movie/Show.

\- \*\*MediaAsset\*\*: (id, contentId, type, url, status). Belongs to Content. Handles Video/Thumbnail files.

\- \*\*Subscription\*\*: (id, userId, plan, status, endDate). Tracks active/expired plans.

\- \*\*WatchHistory\*\*: (id, userId, contentId, progress). Tracks playback progress per user.

\- \*\*PlaybackSession\*\*: (id, userId, token, expiresAt). Used for secure short-lived playback links.

