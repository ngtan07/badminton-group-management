# Bamatong Backend

Express API for Bamatong. This Phase 1 foundation provides centralized configuration, security middleware, CORS allow-listing, rate limiting, error handling, MongoDB connection setup, and a health endpoint.

## Run locally

```sh
npm install
cp .env.example .env
npm run dev
```

MongoDB is optional until database-backed modules are introduced. With no `MONGO_URI`, the health endpoint remains available.

## Verify

```sh
curl http://localhost:5000/api/health
```

Expected response contains `success: true` and the database connection state.

## Structure

- `src/config`: runtime configuration and database setup
- `src/constants`: shared enums and constants
- `src/controllers`: HTTP request handlers
- `src/middlewares`: cross-cutting HTTP middleware
- `src/routes`: API route definitions
- `src/services`: business services, introduced with domain modules
- `src/models`: Mongoose models, introduced with domain modules
- `src/utils`: shared helpers and error primitives
