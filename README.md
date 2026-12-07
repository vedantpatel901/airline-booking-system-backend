# ✈️ Airline Booking System: Flight Service

A backend for an airline booking system, built as **two Node.js services** that talk to each other over REST:

| Service | Repo | Job |
|---|---|---|
| **Flight Service** (this repo) | [airline-booking-system-backend](https://github.com/vedantpatel901/airline-booking-system-backend) | Cities, airports, airplanes, flights, and available-seat counts |
| **Booking Service** | [Flight-Booking-services](https://github.com/vedantpatel901/Flight-Booking-services) | Creating bookings, payment check, cancellation, auto-expiry |

**Tech stack:** Node.js, Express.js, MySQL, Sequelize ORM (with migrations), REST APIs, Postman

---

## 🏗️ Architecture

```mermaid
flowchart LR
    C[Client / Postman] --> B[Booking Service]
    C --> F[Flight Service]
    B -- "GET flight, PATCH seats (axios)" --> F
    B --> BDB[(MySQL: bookings)]
    F --> FDB[(MySQL: cities, airports, airplanes, flights)]
```

Each service has its own database. The Booking Service never touches flight data directly. It calls the Flight Service API to read flight details and to reduce or restore seats.

---

## ✨ Features (this service)

- Layered structure: routes → middlewares → controllers → services → repositories
- Sequelize models and migrations for cities, airports, airplanes and flights
- Request validation middlewares for airplanes, airports, flights and seat updates
- Flight creation rules:
  - the airplane must exist
  - total seats cannot exceed the airplane's capacity
  - the same airplane cannot be scheduled for overlapping times
- Flight search filters: departure airport, arrival airport, departure date, min/max price
- Flight seat-count endpoint (decrease on booking, increase on cancellation), used by the Booking Service
- Centralised error handling with a custom `AppError` and proper HTTP status codes

Seat updates modify the flight's `totalSeats` counter. The seat schema exists, but per-seat inventory is not exposed or used by the current API.

---

## 🔌 API Endpoints

Base URL: `http://localhost:3000/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/info` | Health check |
| POST | `/cities` | Create a city |
| POST | `/airports` | Create an airport |
| GET | `/airports` | List airports |
| GET | `/airports/:id` | Get one airport |
| DELETE | `/airports/:id` | Delete an airport |
| POST | `/airplanes` | Create an airplane |
| GET | `/airplanes` | Get airplane(s) |
| GET | `/airplanes/:id` | Get one airplane |
| PATCH | `/airplanes/:id` | Update an airplane |
| POST | `/flights` | Create a flight |
| GET | `/flights` | Search flights (query params below) |
| GET | `/flights/:id` | Get one flight |
| PATCH | `/flights/:id/seats` | Increase or decrease available seats |

**Flight search query params:** `departureAirportId`, `arrivalAirportId`, `departureDate` (YYYY-MM-DD), `minPrice`, `maxPrice`

Example:
```
GET /api/v1/flights?departureAirportId=1&arrivalAirportId=2&departureDate=2026-12-20&maxPrice=8000
```

**Seat update body:**
```json
{ "seats": 2, "dec": true }
```
`dec: true` reduces seats, `dec: false` gives them back.

---

## 📁 Project Structure

```text
src/
├── config/        # DB config, logger, server config
├── controllers/
├── middlewares/   # request validation
├── migrations/
├── models/
├── repositories/
├── routes/v1/
├── seeders/
├── services/      # business rules
└── utils/         # AppError, helpers
```

---

## ⚙️ Run Locally

**Prerequisites:** Node.js 18+, MySQL

```bash
git clone https://github.com/vedantpatel901/airline-booking-system-backend.git
cd airline-booking-system-backend
npm install
```

1. Copy `.env.example` to `.env` and set `PORT=3000`.
2. Create `src/config/config.json` (it is git-ignored) with your MySQL details:
```json
{
  "development": {
    "username": "YOUR_DB_USER",
    "password": "YOUR_DB_PASSWORD",
    "database": "YOUR_DB_NAME",
    "host": "127.0.0.1",
    "dialect": "mysql"
  }
}
```
3. Run migrations:
```bash
npx sequelize db:migrate
```
4. Start the server:
```bash
npm run dev
```

Then start the [Booking Service](https://github.com/vedantpatel901/Flight-Booking-services) on a different port.

---

## 📌 Project Status

| Area | Status |
|---|---|
| Cities, airports, airplanes, flights APIs | ✅ Done |
| Flight search and seat management | ✅ Done |
| Booking flow (Booking Service) | ✅ Done, simulated payment check |
| Real payment gateway | ⏳ Not yet |
| User authentication | ⏳ Not yet (`userId` is sent in the request body) |
| Automated tests | ⏳ Not yet |
| Live deployment | ⏳ Not yet |

---

## 👤 Author

**Vedant Patel**: [LinkedIn](https://www.linkedin.com/in/vedant-patel-078445312) · [GitHub](https://github.com/vedantpatel901) · vedantpatel3259@gmail.com
