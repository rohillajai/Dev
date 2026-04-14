# Event Management Platform

A full-stack web application for creating and managing event websites. Organizers can configure event pages with speakers, sponsors, agendas, media galleries, and fully customizable themes -- all from an admin dashboard. Attendees see a polished, responsive public site.

## Tech Stack

**Frontend**
- React 19 with Vite
- Tailwind CSS
- Framer Motion (animations)
- Zustand (state management)
- React Router v6
- Axios

**Backend**
- Node.js with Express
- Prisma ORM
- PostgreSQL 15
- JWT authentication
- Multer (file uploads)

**Infrastructure**
- Docker and Docker Compose
- Nginx (reverse proxy and static file serving)

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15 (or use Docker)
- npm

### Local Development (with Docker for database only)

1. **Start the database:**

   ```bash
   docker compose -f docker-compose.dev.yml up postgres -d
   ```

2. **Set up the backend:**

   ```bash
   cd backend
   cp .env.example .env   # if available, otherwise create .env
   ```

   Create a `.env` file in `backend/` with:

   ```
   DATABASE_URL=postgresql://eventmgr:eventmgr_secret@localhost:5432/event_platform
   JWT_SECRET=your-secret-key
   PORT=4000
   UPLOAD_DIR=./uploads
   ```

   Then run:

   ```bash
   npm install
   npx prisma migrate dev
   npm run seed
   npm run dev
   ```

   The backend runs at `http://localhost:4000`.

3. **Set up the frontend:**

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   The frontend runs at `http://localhost:5173`.

### Local Development (full Docker)

Start all services with hot reload:

```bash
docker compose -f docker-compose.dev.yml up --build
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`
- PostgreSQL: `localhost:5432`

## Docker Deployment

Build and run the full production stack:

```bash
docker compose up --build -d
```

The application is served at `http://localhost` (port 80). Nginx handles:
- Static frontend files
- API proxying to the backend (`/api/*`)
- Upload proxying (`/uploads/*`)
- SPA routing fallback

To stop:

```bash
docker compose down
```

To stop and remove all data (volumes):

```bash
docker compose down -v
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | (required) |
| `JWT_SECRET` | Secret key for JWT signing | (required) |
| `PORT` | Backend server port | `4000` |
| `UPLOAD_DIR` | Directory for file uploads | `./uploads` |

## API Overview

All API routes are prefixed with `/api`. Authentication uses JWT bearer tokens.

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |

### Events
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events` | List all events |
| GET | `/api/events/:id` | Get event details |
| POST | `/api/events` | Create event (auth) |
| PUT | `/api/events/:id` | Update event (auth) |
| DELETE | `/api/events/:id` | Delete event (auth) |

### Speakers
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/speakers/event/:eventId` | List speakers for event |
| POST | `/api/speakers` | Add speaker (auth) |
| PUT | `/api/speakers/:id` | Update speaker (auth) |
| DELETE | `/api/speakers/:id` | Delete speaker (auth) |

### Sponsors
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/sponsors/event/:eventId` | List sponsors for event |
| POST | `/api/sponsors` | Add sponsor (auth) |
| PUT | `/api/sponsors/:id` | Update sponsor (auth) |
| DELETE | `/api/sponsors/:id` | Delete sponsor (auth) |

### Agenda
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/agenda/event/:eventId` | List agenda items |
| POST | `/api/agenda` | Add agenda item (auth) |
| PUT | `/api/agenda/:id` | Update agenda item (auth) |
| DELETE | `/api/agenda/:id` | Delete item (auth) |

### Themes
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/themes` | List themes |
| POST | `/api/themes` | Create theme (auth) |
| PUT | `/api/themes/:id` | Update theme (auth) |

### Sections
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/sections/event/:eventId` | List sections |
| PUT | `/api/sections/:id` | Update section (auth) |

### Media
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/media/event/:eventId` | List media for event |
| POST | `/api/media/upload` | Upload media (auth) |
| DELETE | `/api/media/:id` | Delete media (auth) |

## Folder Structure

```
.
├── docker-compose.yml          # Production Docker setup
├── docker-compose.dev.yml      # Development Docker setup
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── docker-entrypoint.sh
│   ├── package.json
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   ├── src/
│   │   ├── index.js            # Express app entry point
│   │   ├── seed.js             # Database seeding script
│   │   ├── middleware/
│   │   │   └── auth.js         # JWT auth middleware
│   │   └── routes/
│   │       ├── auth.js
│   │       ├── events.js
│   │       ├── themes.js
│   │       ├── sections.js
│   │       ├── speakers.js
│   │       ├── sponsors.js
│   │       ├── agenda.js
│   │       └── media.js
│   └── uploads/                # Uploaded files (gitignored)
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── components/
        ├── pages/
        │   ├── public/         # Public-facing pages
        │   ├── auth/           # Login page
        │   └── admin/          # Admin dashboard (lazy loaded)
        └── stores/             # Zustand state stores
```

## Theme System

The platform includes a dynamic theming system powered by CSS custom properties and Zustand.

- **Theme config** is stored as JSON in the database (`Theme.config` field)
- Themes define colors (primary, secondary, accent, background, surface, text), fonts, and border radius
- Admins can create custom themes or use presets from the admin dashboard
- The `themeStore` applies theme values as CSS variables at runtime, so changes are instant
- Themes are scoped per event, allowing each event site to have its own look and feel

## AWS Deployment

For production deployment on AWS, consider this architecture:

### Compute
- **Amazon ECS with Fargate** -- run the backend and frontend containers without managing EC2 instances. Use the existing Dockerfiles and push images to Amazon ECR.
- Use an **Application Load Balancer (ALB)** in front of ECS services for HTTPS termination and path-based routing (`/api/*` to backend, everything else to frontend).

### Database
- **Amazon RDS for PostgreSQL** -- managed PostgreSQL with automated backups, Multi-AZ for high availability, and automated patching. Update `DATABASE_URL` to point to the RDS endpoint.

### File Storage
- **Amazon S3** -- store uploaded media files in S3 instead of local disk. Update the backend upload handler to use the AWS SDK (`@aws-sdk/client-s3`) and serve files via pre-signed URLs or CloudFront.

### CDN
- **Amazon CloudFront** -- place a CloudFront distribution in front of the ALB. Cache static frontend assets at edge locations for fast global delivery. Set cache behaviors so `/api/*` passes through to the ALB without caching.

### Networking
- **VPC** with public and private subnets. Place the ALB in public subnets and ECS tasks / RDS in private subnets.
- Use **AWS Certificate Manager (ACM)** for free TLS certificates on the ALB and CloudFront.

### CI/CD
- **GitHub Actions** or **AWS CodePipeline** to build Docker images, push to ECR, and deploy updated task definitions to ECS on every push to main.

### Estimated architecture diagram

```
User -> CloudFront -> ALB -> ECS Fargate (frontend container)
                          -> ECS Fargate (backend container) -> RDS PostgreSQL
                                                             -> S3 (uploads)
```
