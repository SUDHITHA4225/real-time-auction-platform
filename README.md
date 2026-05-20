# Real-Time Auction Platform

A real-time auction application built with Next.js, PostgreSQL, Socket.IO, and NextAuth.

## Features

- User registration and authentication
- Real-time bid updates with Socket.IO
- Server-authoritative time synchronization
- Auction auto-close scheduler
- Bid extension when an auction has fewer than 30 seconds remaining
- PostgreSQL database schema and seed data via Docker Compose

## Getting Started

1. Copy `.env.example` to `.env` and update values as needed.
2. Run `docker compose up --build` or `docker-compose up --build`.
3. Open `http://localhost:3000`.

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_URL` - Base URL for NextAuth
- `NEXTAUTH_SECRET` - Secret used by NextAuth to sign sessions

## Test Credentials

- Admin: `admin@example.com` / `adminpass123`
- User: `user@example.com` / `userpass123`

## Running Tests

- Install dependencies: `npm install`
- Run the test suite: `npm test`

## API Endpoints

- `POST /api/auth/register` - create a new user account
- `POST /api/auth/[...nextauth]` - NextAuth sign-in flow
- `GET /api/time` - server time for client synchronization
- `GET /api/auctions` - active auctions list
- `GET /api/auctions/[id]` - auction details with bid history
- `POST /api/auctions/[id]/bid` - place a protected bid
- `POST /api/socket` - WebSocket connection endpoint

## Submission Checklist

- `Dockerfile`
- `docker-compose.yml`
- `.env.example`
- `db/init.sql`
- `submission.json`
- `README.md`
- `pages/` and `lib/` application source code
- `tests/` folder with route coverage

## Project Structure

- `pages/` - Next.js pages and API routes
- `lib/` - shared database and service logic
- `db/init.sql` - database schema and seed data
- `docker-compose.yml` - Docker Compose definition
- `Dockerfile` - application container build instructions
- `submission.json` - test credentials for evaluation
