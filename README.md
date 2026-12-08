# MediSlot Clinic Appointment Booking System

University practical project for ITUE301 Advanced Web Development Frameworks (Set B).

- Student: Dhruv Gajera
- Roll number: 24DIT019

## Requirements and setup

Install Node.js/npm and MongoDB Community Server. Start the local MongoDB service, then open two terminals in this project. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. Keep actual environment files local; Git ignores them. Set a private `JWT_SECRET` in `backend/.env`.

The backend connects to `mongodb://127.0.0.1:27017/medislot`. It does not create a different database. The frontend API base URL is `http://localhost:5000/api/v1`.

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
