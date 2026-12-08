# MediSlot Clinic Appointment Booking System

- **Subject:** ITUE301 Advanced Web Development Frameworks
- **University:** Charotar University of Science and Technology (CHARUSAT)
- **Examination:** Practical Examination 2026–27 (Set B)
- **Student:** Dhruv Gajera
- **Roll Number:** 24DIT019
- **Semester / Branch:** Semester 5 — Information Technology
- **Date:** 08/12/2026

---

## Project Overview

### Problem Statement
Manual clinic appointment scheduling leads to double-booked doctor time slots, inconsistent consultation fee calculations across visit modes, lack of role separation between patients and doctors, and slow request processing when notification side effects run synchronously inside API handlers.

### Main Features
- **Authentication & Role-Based Access Control:** JWT authentication (`1h` expiry) with bcrypt password hashing and role guards (`patient`, `doctor`).
- **Doctor Directory & Caching:** Public `GET /api/v1/doctors` endpoint backed by MongoDB and a 60-second `node-cache` (`doctors:all`) returning `X-Cache: MISS` / `HIT` headers, invalidated automatically when a doctor toggles availability.
- **Appointment Booking & Conflict Prevention:** Server-side date/slot/doctor availability validation, server-computed fees (`video` visits priced at `Math.round(consultationFee * 0.8)`), and duplicate slot conflict rejection (`409 Conflict`) for non-cancelled bookings.
- **Patient Appointment Management:** Dedicated `MyAppointmentsPage` with reusable `AppointmentCard` components, colour-coded status badges, combined status and visit-type filters, and in-place cancellation (`booked` → `cancelled`).
- **Doctor Workflow & Code Splitting:** Role-protected `/doctor` route (`DoctorPanel`) lazy-loaded via `React.lazy` and `Suspense`, plus doctor status progression (`booked` → `checked-in` → `in-consultation` → `completed`).
- **Asynchronous Reminder Events:** Non-blocking Node.js `EventEmitter` (`appointment-booked`) that runs a simulated 2-second reminder listener in the background without delaying the `201 Created` HTTP response.

### Technology Stack
- **Frontend:** React 19, Vite 6, React Router DOM 7, Axios, plain CSS
- **Backend:** Node.js (CommonJS), Express 5, Mongoose 9, bcrypt, jsonwebtoken, node-cache, Node.js built-in `events` (`EventEmitter`), cors, dotenv
- **Database:** MongoDB (`medislot` database with `User`, `Doctor`, and `Appointment` collections)

### System Architecture
```text
┌────────────────────────────┐      HTTP / JSON + JWT      ┌────────────────────────────────────────┐
│      React Frontend        │ ──────────────────────────► │          Express REST API              │
│  (Vite SPA + React.lazy)   │ ◄────────────────────────── │  Middleware: requestLogger, authGuard, │
└────────────────────────────┘      Status + X-Cache       │  authorize, validateAppointment,       │
                                                           │  notFound, errorHandler                │
                                                           │  Services: node-cache (60s TTL),       │
                                                           │            EventEmitter (reminders)    │
                                                           └──────────────────┬─────────────────────┘
                                                                              │ Mongoose ODM
                                                                              ▼
                                                           ┌────────────────────────────────────────┐
                                                           │               MongoDB                  │
                                                           │   Collections: User, Doctor,           │
                                                           │                Appointment             │
                                                           └────────────────────────────────────────┘
```

### Project Folder Structure
```text
Practical exam AWDF/
├── .env.example
├── .gitignore
├── README.md
├── 24DIT019_SetB_Report.pdf
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   ├── server.js
│   ├── config/
│   │   └── cache.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   └── routes/
│       ├── appointmentRoutes.js
│       ├── authRoutes.js
│       └── doctorRoutes.js
├── documentation/
│   ├── SCREENSHOT_GUIDE.md
│   ├── TESTING_GUIDE.md
│   ├── build-after.txt
│   ├── build-before.txt
│   ├── task5-runtime-evidence.txt
│   └── screenshots/
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.css
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── BookAppointmentPage.jsx
        │   ├── DoctorPanel.jsx
        │   ├── LoginPage.jsx
        │   └── MyAppointmentsPage.jsx
        └── services/
            └── api.js
```

---

## MongoDB Setup

1. **Local MongoDB or Atlas Configuration:**
   - **Local:** Install and start the MongoDB Community Server service (`MongoDB`). Default database URI: `mongodb://127.0.0.1:27017/medislot`.
   - **Atlas:** Create a cluster in MongoDB Atlas, allow your IP in Network Access, create a database user, and copy the SRV connection string targeting the `medislot` database.
2. **`MONGO_URI` Configuration:**
   - Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` (local or Atlas) and a private `JWT_SECRET`. Never commit `backend/.env`.
3. **Database Connection:**
   - On startup, `backend/server.js` connects using `mongoose.connect(process.env.MONGO_URI)` and logs `Connected to MongoDB database: medislot`.
   - Three collections are used: `User`, `Doctor`, and `Appointment`.
4. **Seed Command:**
   ```powershell
   cd backend
   npm install
   npm run seed
   ```
   This upserts the three doctors (`Dr. Mehta` — Cardiologist ₹800, `Dr. Patel` — Dermatologist ₹500, `Dr. Shah` — Neurologist ₹1000 unavailable) and creates test accounts if configured.
5. **Creating Patient and Doctor Test Accounts Without Committing Secrets:**
   - Set `TEST_PATIENT_EMAIL`, `TEST_PATIENT_PASSWORD`, `TEST_DOCTOR_EMAIL`, and `TEST_DOCTOR_PASSWORD` locally inside `backend/.env` (which is ignored by `.gitignore`) before running `npm run seed`. Passwords are hashed with `bcrypt` (`10` rounds).
   - Additional patient accounts can also be created via the **Create a patient account** form on `/` or `POST /api/v1/auth/register`.

---

## Backend Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Edit backend/.env to set MONGO_URI, JWT_SECRET, and local TEST_* values
npm start
```

- **Backend URL:** `http://localhost:5000`
- **API Base URL:** `http://localhost:5000/api/v1`

---

## Frontend Setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
# Verify VITE_API_URL=http://localhost:5000/api/v1 in frontend/.env
npm run dev
```

- **Frontend Development URL:** `http://localhost:5173`
- **Production Build & Preview:**
  ```powershell
  cd frontend
  npm run build
  npm run preview
  ```
  `npm run preview` serves the built `dist/` bundle (typically at `http://localhost:4173`).

---

## REST API Endpoints

Protected endpoints require header `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access Role | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient account (`role: "patient"`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return a 1-hour JWT |
| `GET` | `/api/v1/doctors` | Public | List all doctors (60s `node-cache`; sets `X-Cache: MISS` / `HIT`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle doctor `isAvailable` and clear `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Book appointment, compute fee, check slot conflict, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | List signed-in patient's appointments sorted newest date first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner (Patient) | Cancel a `booked` appointment owned by the signed-in patient |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status (`booked` → `checked-in` → `in-consultation` → `completed`) |

---

## Richardson Maturity Model

The MediSlot REST API reaches Richardson Maturity Model Level 2 because it organizes endpoints around resource-based URLs, uses standard HTTP methods (`GET`, `POST`, `PATCH`), and returns meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
Level 3 is not implemented because hypermedia controls (HATEOAS `_links` for dynamic state transitions and resource navigation) are absent from API responses.

---

## Task 2: Bundle-Size Measurement

Measured from genuine Vite production builds (`npm run build`, uncompressed JavaScript asset sizes recorded in `documentation/build-before.txt` and `documentation/build-after.txt`):

| Build | Main JS bundle size |
| --- | ---: |
| Before lazy loading | `335.33 kB` (`dist/assets/index-DjHG87tV.js`) |
| After lazy loading | `336.18 kB` (`dist/assets/index-SdXbe__Z.js`) |

- **Separate lazy chunk emitted:** `dist/assets/DoctorPanel-BntP4Sh5.js` (`0.55 kB` uncompressed, `0.31 kB` gzip).
- **Interpretation:** Both builds use the same uncompressed Vite output metric. Splitting `DoctorPanel` via `React.lazy` and `Suspense` isolates `/doctor` into its own on-demand chunk (`DoctorPanel-BntP4Sh5.js`) so non-doctor users never download doctor route code, even though the main bundle did not shrink here because `DoctorPanel` is only `0.55 kB` while React's lazy-loading wrapper adds ~`0.85 kB`.

---

## Task 5: Cache Measurements

`GET /api/v1/doctors` caches the doctor list under key `doctors:all` with a 60-second TTL (`stdTTL: 60`), sets `X-Cache: MISS` or `X-Cache: HIT`, and invalidates the key on `PATCH /api/v1/doctors/:id`.

| Request | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | PENDING MEASUREMENT | PENDING MEASUREMENT |
| 2 | PENDING MEASUREMENT | PENDING MEASUREMENT |
| 3 | PENDING MEASUREMENT | PENDING MEASUREMENT |
| Average | PENDING MEASUREMENT | PENDING MEASUREMENT |

*Interpretation pending:* Replace `PENDING MEASUREMENT` after capturing the three Postman timing pairs using the manual procedure below, then add one sentence comparing the average `HIT` latency against the average `MISS` latency.

### Manual Postman Measurement Instructions
1. Sign in via `POST http://localhost:5000/api/v1/auth/login` with doctor credentials and set the returned JWT as Bearer Token.
2. Note a doctor's initial `isAvailable` state from `GET http://localhost:5000/api/v1/doctors`.
3. Repeat 3 times:
   - Send `PATCH http://localhost:5000/api/v1/doctors/<DOCTOR_ID>` (toggles availability and clears cache).
   - Immediately send `GET http://localhost:5000/api/v1/doctors`, confirm `X-Cache: MISS`, and record Postman's **Time (ms)**.
   - Immediately send `GET http://localhost:5000/api/v1/doctors` again, confirm `X-Cache: HIT`, and record Postman's **Time (ms)**.
4. Send `PATCH http://localhost:5000/api/v1/doctors/<DOCTOR_ID>` once more to restore the original availability.
5. Compute `Average = (Request 1 + Request 2 + Request 3) / 3` separately for `MISS` and `HIT`.

---

## Task 5: Scaling Analysis

- **Inconsistent In-Memory Caches:** Separate `node-cache` instances across three backend instances drift out of sync when one instance invalidates `doctors:all`; replace local memory caching with a shared Redis cluster.
- **Non-Durable In-Process Events:** Node's `EventEmitter` only runs inside a single process and loses pending reminder jobs if an instance restarts; offload reminders to a shared durable message queue (such as RabbitMQ or BullMQ on Redis).
- **Double-Booking Race Conditions:** Concurrent `Appointment.findOne(...)` followed by `Appointment.create(...)` checks can pass simultaneously across instances and double-book the same slot; enforce atomicity in MongoDB using a unique partial compound index on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`.
- **Stateless Horizontal Scaling:** Because authentication uses signed JWTs (`authGuard`) and caching/queues/locks move to external shared Redis, queue, and MongoDB infrastructure, any backend instance behind a load balancer can handle any request statelessly.
