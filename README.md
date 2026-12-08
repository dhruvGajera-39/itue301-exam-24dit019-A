# MediSlot Clinic Appointment Booking System

University practical project for ITUE301 Advanced Web Development Frameworks (Set B).

- Student: Dhruv Gajera
- Roll number: 24DIT019

## Technology stack

React with Vite, React Router, Axios, plain CSS, Express.js, MongoDB with Mongoose, bcrypt, JWT, node-cache, and Node.js built-in EventEmitter. Backend code uses CommonJS.

## Requirements and setup

Install Node.js/npm and MongoDB Community Server. Start the local MongoDB service, then open two terminals in this project. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. Keep actual environment files local; Git ignores them. Set a private `JWT_SECRET` in `backend/.env`.

The backend connects to `mongodb://127.0.0.1:27017/medislot`. It does not create a different database. The frontend API base URL is `http://localhost:5000/api/v1`.

Environment values: backend `.env` uses `PORT`, `MONGO_URI`, and `JWT_SECRET`, plus optional local `TEST_PATIENT_EMAIL`, `TEST_PATIENT_PASSWORD`, `TEST_DOCTOR_EMAIL`, and `TEST_DOCTOR_PASSWORD`; frontend `.env` uses `VITE_API_URL`. The example files contain placeholders/default local URLs and can be copied as the starting point.

## Seed data and local accounts

Set `TEST_PATIENT_EMAIL`, `TEST_PATIENT_PASSWORD`, `TEST_DOCTOR_EMAIL`, and `TEST_DOCTOR_PASSWORD` in `backend/.env` to local credentials, then run:

```powershell
cd backend
npm install
npm run seed
```

The repeatable seed creates/updates the three sample doctors and creates the patient and doctor accounts if absent. Passwords are hashed with bcrypt. Never commit actual test credentials. Patient registration is also available from the sign-in page.

## Run the project

Start MongoDB, then run these in separate terminals:

```powershell
cd backend
npm install
npm start
```

```powershell
cd frontend
npm install
npm run dev
```

The API listens on port 5000 and Vite displays its local URL (normally `http://localhost:5173`). For a production bundle:

```powershell
cd frontend
npm run build
npm run preview
```

## API endpoints

Protected requests use `Authorization: Bearer <JWT>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Public | Register a patient |
| POST | `/api/v1/auth/login` | Public | Sign in and return a one-hour JWT |
| GET | `/api/v1/doctors` | Public | List MongoDB doctors |
| PATCH | `/api/v1/doctors/:id` | Doctor | Toggle doctor availability |
| POST | `/api/v1/appointments` | Patient | Book an appointment |
| GET | `/api/v1/appointments/my` | Patient | List the signed-in patient's appointments |
| PATCH | `/api/v1/appointments/:id/cancel` | Owner | Cancel a booked appointment |
| PATCH | `/api/v1/appointments/:id/status` | Doctor | Advance appointment status |

The booking endpoint checks an existing non-cancelled doctor/date/time combination with `Appointment.findOne`. The check is intentionally simple for the assignment; it is not an atomic concurrency guarantee, so simultaneous requests could race. The fee is recalculated by the server (video visit is 80% of the consultation fee, rounded).

## Frontend and lazy loading

DoctorPanel is loaded with `React.lazy` only when the role-protected `/doctor` route renders. `Suspense` displays “Loading doctor tools…” while its separate JavaScript chunk loads. Other routes do not statically import DoctorPanel.

Measured production build output (Vite's uncompressed main JavaScript asset size):

| Build | Main JS bundle size |
| --- | ---: |
| Before lazy loading | 335.33 kB |
| After lazy loading | 336.18 kB |

The after-build also emitted `DoctorPanel-BntP4Sh5.js` (0.55 kB uncompressed). These measurements show code splitting and deferred route code; they do **not** show a decrease in the measured main bundle. Full captured output is in `documentation/build-before.txt` and `documentation/build-after.txt`. See [documentation/TESTING_GUIDE.md](documentation/TESTING_GUIDE.md) for API checks and a reproducible Network screenshot procedure.

## REST maturity

The API is at Richardson Maturity Model Level 2: resources have distinct URLs and use HTTP methods such as GET, POST and PATCH. It uses HTTP response codes and JSON representations, but does not implement hypermedia links (HATEOAS) required for Level 3.

## Doctor-list cache and response-time measurements

`GET /api/v1/doctors` caches the returned doctor list under `doctors:all` for 60 seconds. Responses include `X-Cache: MISS` when MongoDB is queried and `X-Cache: HIT` when the shared in-process cache is used. A successful doctor availability toggle deletes this key.

| Request | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | PENDING MEASUREMENT | PENDING MEASUREMENT |
| 2 | PENDING MEASUREMENT | PENDING MEASUREMENT |
| 3 | PENDING MEASUREMENT | PENDING MEASUREMENT |
| Average | PENDING MEASUREMENT | PENDING MEASUREMENT |

Response-time interpretation is pending because Postman timing samples have not been collected; cache behavior and the 60-second expiry were verified separately. Follow the exact Postman sampling sequence in `documentation/TESTING_GUIDE.md`, then replace the pending cells with measured values and averages.

## Scaling analysis

- Three backend instances have separate node-cache copies, so doctor availability may differ between them; use shared Redis.
- In-process EventEmitter events are neither shared nor durable across instances; use a shared queue such as RabbitMQ for reliable background work.
- Simultaneous `findOne`-then-save slot checks can race and double-book; protect the slot atomically in the database, for example with an appropriate unique partial index for non-cancelled bookings.
- JWT authentication and shared external infrastructure support stateless backend instances behind a load balancer.
