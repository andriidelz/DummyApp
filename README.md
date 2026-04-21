# DummyApp — Full-Stack FastAPI + React

A full-stack application that manages **Users** and **Posts** fetched from [DummyJSON](https://dummyjson.com/).  
Built with **FastAPI**, **PostgreSQL**, **React + TypeScript**, and **Docker Compose**.

---

## Tech Stack

| Layer    | Technology                                    |
|----------|-----------------------------------------------|
| Backend  | Python 3.12, FastAPI, SQLAlchemy 2, asyncpg   |
| Database | PostgreSQL 16                                 |
| Frontend | React 18, TypeScript, Vite, TanStack Query    |
| Infra    | Docker, Docker Compose, Nginx                 |

---

## Features

- **Users**: view, sort, paginate, create, edit, delete
- **Posts**: view, sort, filter by author, paginate, create, edit, delete
- **Import**: one-click seed from DummyJSON API (10 users + their posts)
- **Relationship**: posts belong to users (cascade delete)
- **API Docs**: auto-generated Swagger UI at `/docs`

---

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/) ≥ 2.20

---

## Quick Start

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd <repo-name>

# 2. Build and start all services
docker compose up --build

# 3. Open the app
#    Frontend  →  http://localhost:3000
#    API Docs  →  http://localhost:8000/docs
```

On first launch click **"Import from DummyJSON"** on the Users page to populate the database.

---

## Services

| Service  | URL                         | Description             |
|----------|-----------------------------|-------------------------|
| Frontend | <http://localhost:3000>     | React UI (via Nginx)    |
| Backend  | <http://localhost:8000>     | FastAPI app             |
| Swagger  | <http://localhost:8000/docs>| Interactive API docs    |
| Database | localhost:5432              | PostgreSQL (dev access) |

---

## API Endpoints

### Users

| Method | Path              | Description          |
|--------|-------------------|----------------------|
| GET    | /api/users        | List (sort, paginate)|
| GET    | /api/users/{id}   | Get with posts       |
| POST   | /api/users        | Create               |
| PATCH  | /api/users/{id}   | Update               |
| DELETE | /api/users/{id}   | Delete (+ posts)     |

### Posts

| Method | Path              | Description               |
|--------|-------------------|---------------------------|
| GET    | /api/posts        | List (sort, filter, page) |
| GET    | /api/posts/{id}   | Get with author           |
| POST   | /api/posts        | Create                    |
| PATCH  | /api/posts/{id}   | Update                    |
| DELETE | /api/posts/{id}   | Delete                    |

### Utility

| Method | Path                    | Description              |
|--------|-------------------------|--------------------------|
| POST   | /api/seed               | Import from DummyJSON    |
| GET    | /api/dummyjson/users    | Proxy DummyJSON users    |
| GET    | /api/dummyjson/posts    | Proxy DummyJSON posts    |

---

## Running Tests

```bash
# Install test dependencies (inside backend dir or use Docker)
cd backend
pip install -r requirements.txt
pip install aiosqlite

# Run all tests
pytest
python -m pytest

# With coverage
pytest --tb=short -v
```

Or run via Docker:

```bash
docker compose run --rm backend pytest
```

---

## Development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install aiosqlite

# Set env var pointing to your local Postgres
export DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/appdb

uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev      # → http://localhost:5173
```

> In dev mode Vite proxies `/api` → `http://localhost:8000`.

---

## Code Quality

- Python formatted with **Black**: `black backend/`
- TypeScript linted with **ESLint**: `npm run lint`

---

## Project Structure

.
├── backend/
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── crud/         # DB operations
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── tests/        # pytest tests
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── Dockerfile
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios API calls
│   │   ├── components/   # Reusable UI
│   │   ├── pages/        # UsersPage, PostsPage
│   │   ├── types/        # TypeScript interfaces
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
└── docker-compose.yml

## Project deployment

<https://dummyapp-rrr1.onrender.com/docs>
<https://dummyapp-1-yrfj.onrender.com/users>
