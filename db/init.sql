-- db/init.sql

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auctions (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_price NUMERIC(10, 2) NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bids (
    id SERIAL PRIMARY KEY,
    auction_id INTEGER NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (email, password, role) VALUES
('admin@example.com', crypt('adminpass123', gen_salt('bf')), 'ADMIN'),
('user@example.com', crypt('userpass123', gen_salt('bf')), 'USER')
ON CONFLICT (email) DO NOTHING;

INSERT INTO auctions (title, description, start_price, end_time) VALUES
('Vintage Camera', 'A rare collector camera in working condition.', 150.00, NOW() + INTERVAL '5 minutes'),
('Signed Guitar', 'Acoustic guitar signed by a famous band.', 300.00, NOW() + INTERVAL '10 minutes'),
('Luxury Watch', 'High-end automatic watch with original box.', 1200.00, NOW() + INTERVAL '15 minutes'),
('Artisan Painting', 'Limited edition modern art piece.', 450.00, NOW() + INTERVAL '8 minutes'),
('Tech Bundle', 'Latest gadgets bundled for collectors.', 220.00, NOW() + INTERVAL '12 minutes'),
('Past Auction', 'Used to verify the server-side closing scheduler.', 75.00, NOW() - INTERVAL '1 minute');
