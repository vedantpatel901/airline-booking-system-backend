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

## 🚀 Live Deployment

The Flight Service is deployed on Render and uses a TiDB Cloud database:

| Resource | URL / details |
|---|---|
| Flight Service | [https://airline-booking-system-backend.onrender.com](https://airline-booking-system-backend.onrender.com) |
| API health check | [https://airline-booking-system-backend.onrender.com/api/v1/info](https://airline-booking-system-backend.onrender.com/api/v1/info) |
| Database | TiDB Cloud (MySQL-compatible) |

The health-check endpoint responds with HTTP 200 and confirms that the API is responding.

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

Local base URL: `http://localhost:3000/api/v1`

Production base URL: `https://airline-booking-system-backend.onrender.com/api/v1`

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

1. Copy `.env.example` to `.env` and set the database values for your local MySQL instance. `.env` is git-ignored, so never commit real credentials.
2. Run migrations:
```bash
npm run db:migrate
```
3. Start the server:
```bash
npm run dev
```

Then start the [Booking Service](https://github.com/vedantpatel901/Flight-Booking-services) on a different port.

### Render + TiDB production configuration

The app and Sequelize CLI read database settings from environment variables, so Render does not need a local `config.json` file. In the Render service's **Environment** settings, add:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DB_HOST` | TiDB cluster hostname |
| `DB_PORT` | TiDB cluster port (commonly `4000`) |
| `DB_NAME` | TiDB database name |
| `DB_USER` | TiDB username |
| `DB_PASSWORD` | TiDB password |
| `TIDB_ENABLE_SSL` | `true` |

Keep the database credentials in Render's environment settings, not in source control. Production startup requires `TIDB_ENABLE_SSL=true`; the connection uses TLS 1.2 or newer and verifies the server certificate. To apply schema changes, run `npm run db:migrate` in the production environment before starting traffic.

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
| Live deployment (Render + TiDB Cloud) | ✅ Live |

---

## 👤 Author

**Vedant Patel**: [LinkedIn](https://www.linkedin.com/in/vedant-patel-078445312) · [GitHub](https://github.com/vedantpatel901) · vedantpatel3259@gmail.com
