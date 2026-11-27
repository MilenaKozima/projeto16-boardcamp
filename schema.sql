-- Boardcamp: criação das tabelas (PostgreSQL)
CREATE TABLE games (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    image TEXT NOT NULL,
    "stockTotal" INTEGER NOT NULL CHECK ("stockTotal" > 0),
    "pricePerDay" INTEGER NOT NULL CHECK ("pricePerDay" > 0)
);

CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    cpf TEXT NOT NULL UNIQUE,
    birthday DATE NOT NULL
);

CREATE TABLE rentals (
    id SERIAL PRIMARY KEY,
    "customerId" INTEGER NOT NULL REFERENCES customers(id),
    "gameId" INTEGER NOT NULL REFERENCES games(id),
    "rentDate" DATE NOT NULL,
    "daysRented" INTEGER NOT NULL CHECK ("daysRented" > 0),
    "returnDate" DATE,
    "originalPrice" INTEGER NOT NULL,
    "delayFee" INTEGER
);
