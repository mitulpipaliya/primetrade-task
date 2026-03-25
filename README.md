# PrimeTrade Task — Scalable REST API with Auth & RBAC

A full-stack application built with **FastAPI**, **React.js**, and **MySQL** featuring JWT authentication, role-based access control, and full CRUD operations.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI (Python) |
| Frontend | React.js (Vite) |
| Database | MySQL |
| Auth | JWT + bcrypt |
| ORM | SQLAlchemy |
| Docs | Swagger UI |

---

## Project Structure
```
primetrade-task/
├── backend/
│   ├── app/
│   │   ├── api/v1/        # Versioned route handlers
│   │   ├── core/          # Config, DB, Security
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── dependencies.py
│   │   └── main.py
│   ├── requirements.txt
│   └── .env
└── frontend/
    └── src/
        ├── api/
        ├── context/
        ├── pages/
        └── components/
```

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL

---

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` folder:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=primetrade_db
SECRET_KEY=supersecretjwtkey123456789primetrade
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Create the database in MySQL:
```sql
CREATE DATABASE primetrade_db;
```

Run the backend server:
```bash
uvicorn app.main:app --reload
```

Backend runs at: `http://127.0.0.1:8000`

Swagger Docs at: `http://127.0.0.1:8000/docs`

---

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Register new user | No |
| POST | `/api/v1/auth/login` | Login & get JWT token | No |

### Users
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| GET | `/api/v1/users/me` | Get current user | Yes |
| GET | `/api/v1/users/` | Get all users | Admin only |

### Tasks
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/v1/tasks/` | Create a task | Yes |
| GET | `/api/v1/tasks/` | Get all tasks | Yes |
| GET | `/api/v1/tasks/{id}` | Get single task | Yes |
| PUT | `/api/v1/tasks/{id}` | Update a task | Yes |
| DELETE | `/api/v1/tasks/{id}` | Delete a task | Yes |

---

## Security Practices

- Passwords hashed using **bcrypt**
- Auth via **JWT tokens** (30 min expiry)
- Role-based access: `user` and `admin` roles
- Input validation via **Pydantic schemas**
- CORS configured for frontend-backend communication
- Special characters in DB password handled via `urllib.parse.quote_plus`

---

## Scalability Note

This project is structured to scale cleanly as the product grows:

**Modular Architecture** — Each feature (auth, users, tasks) lives in its own module under `api/v1/`. Adding a new feature means adding a new file and registering its router — no changes to existing code.

**API Versioning** — All routes are prefixed with `/api/v1/`. When breaking changes are needed, a new `/api/v2/` can be introduced without affecting existing clients.

**Database** — SQLAlchemy ORM makes it easy to switch between MySQL, PostgreSQL, or any other SQL database with minimal changes.

**Horizontal Scaling** — Since the API is stateless (JWT-based auth with no server-side sessions), multiple instances can run behind a load balancer (e.g. Nginx) without any session conflicts.

**Caching** — Redis can be plugged in to cache frequent reads like task lists, reducing database load significantly at scale.

**Microservices Ready** — Auth, Users, and Tasks are already logically separated. Each can be extracted into its own microservice with its own database when traffic demands it.

**Logging & Monitoring** — Python's built-in `logging` module or tools like **Loguru** can be added per module. For production, services like **Datadog** or **Sentry** can be integrated for real-time monitoring.

**Containerization** — The project can be Dockerized with a `docker-compose.yml` to spin up the backend, frontend, and MySQL together in isolated containers for consistent deployments.

---
