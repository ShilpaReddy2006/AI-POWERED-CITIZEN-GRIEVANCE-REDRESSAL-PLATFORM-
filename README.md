# Citizen Grievance Redressal Platform

A full-stack MVP starter with a Spring Boot REST API and React/Vite frontend.

## Stack
- Java 21, Spring Boot 3.4, Maven, Spring Security, JWT, Spring Data JPA
- PostgreSQL (Neon-compatible)
- React, Vite, React Router, Axios, Leaflet/OpenStreetMap, Recharts, Lucide
- Gemini API integration is optional; deterministic classification fallback works without a key.

## Prerequisites
- JDK 21
- Node.js 20+
- PostgreSQL database (local or Neon)
- Internet connection for Maven/npm dependency downloads

## Backend
1. Copy `backend/.env.example` values into your environment, or set environment variables.
2. From `backend`, run `mvn spring-boot:run`.
3. API base URL: `http://localhost:8080`
4. Health check: `GET http://localhost:8080/api/health`

Required environment variables:
- `DB_URL` e.g. `jdbc:postgresql://localhost:5432/grievance_db`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET` (use a long random secret, at least 32 bytes)
Optional:
- `GEMINI_API_KEY` (if omitted, rule-based classification is used)
- `GEMINI_MODEL` (default `gemini-2.0-flash`)

The backend creates tables using Hibernate `ddl-auto=update` for development. For production, use migrations and set `DDL_AUTO=validate`.

## Frontend
From `frontend`:
```bash
npm install
npm run dev
```
Open `http://localhost:5173`. Set `VITE_API_URL` if the API is not on localhost:8080.

## Demo admin
Register a normal account first. Promote it to ADMIN directly in your development database:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```
Then sign out and sign in again to receive an ADMIN token.

## Main API routes
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/complaints`, `GET /api/complaints/my`, `GET /api/complaints/{id}`
- `GET /api/admin/dashboard`, `GET /api/admin/complaints`
- `PUT /api/admin/complaints/{id}/status`, `GET /api/admin/complaints/map`

## Important
This is a starter MVP, not a production-certified public-sector system. Before real deployment add rate limiting, email verification, password reset, audit logging, database migrations, stronger operational monitoring, privacy/legal review, malware scanning for uploads, and a managed file-storage provider. Do not commit secrets.
