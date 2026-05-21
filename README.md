# Real-Time Auction Platform

A real-time auction platform built using Next.js, PostgreSQL, Socket.IO, and NextAuth. This application enables users to participate in live auctions with real-time bid updates, secure authentication, synchronized server time, and automated auction management.

## Features

- User registration and authentication using NextAuth
- Real-time bid updates with Socket.IO
- Server-authoritative time synchronization
- Automatic auction closing scheduler
- Bid extension when less than 30 seconds remain
- PostgreSQL database with seeded sample data
- Fully containerized setup using Docker and Docker Compose

## Getting Started

### Prerequisites
- Docker
- Docker Compose
- Node.js (if running locally without Docker)


- Open the application in your browser:

```text
http://localhost:3000
```

## Environment Variables

The following environment variables are required:

```env
DATABASE_URL=postgresql://user:password@db:5432/auctiondb
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
```

## Test Credentials

### Admin User

```text
Email: admin@example.com
Password: adminpass123
```

### Regular User

```text
Email: user@example.com
Password: userpass123
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---------|-----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/[...nextauth]` | User authentication |

### Auction APIs

| Method | Endpoint | Description |
|---------|-----------|-------------|
| GET | `/api/time` | Get server time for synchronization |
| GET | `/api/auctions` | Get all active auctions |
| GET | `/api/auctions/[id]` | Get auction details and bid history |
| POST | `/api/auctions/[id]/bid` | Place a bid (Authenticated users only) |

### WebSocket

| Method | Endpoint | Description |
|---------|-----------|-------------|
| POST | `/api/socket` | WebSocket connection endpoint |

## Running Tests

Install dependencies:

```bash
npm install
```

Run the test suite:

```bash
npm test
```

## Project Structure

```text
real-time-auction-platform/
│── pages/                  # Next.js pages and API routes
│── lib/                    # Shared database and business logic
│── db/
│   └── init.sql            # Database schema and seed data
│── tests/                  # Test cases
│── Dockerfile              # Docker configuration
│── docker-compose.yml      # Multi-container setup
│── .env.example            # Environment variables template
│── submission.json         # Test credentials for evaluation
│── README.md               # Project documentation
```

## Local Development

Run locally without Docker:

```bash
npm install
npm run dev
```

## Notes

- The application uses PostgreSQL initialization scripts to seed sample users and auctions automatically.
- Real-time updates are handled through Socket.IO rooms.
- Auctions are automatically marked as closed once their end time expires.
- Bid placement includes anti-sniping functionality by extending auction time when necessary.

## Conclusion

The Real-Time Auction Platform successfully demonstrates the implementation of a modern real-time bidding system using Next.js, PostgreSQL, Socket.IO, and NextAuth. The platform ensures secure authentication, synchronized bid updates, server-authoritative timing, and automated auction management to deliver a smooth and reliable user experience. This project highlights practical full-stack development concepts, including real-time communication, database integration, API development, and containerized deployment.

