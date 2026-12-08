# MediSlot Clinic Appointment Booking System

University practical project for ITUE301 Advanced Web Development Frameworks (Set B).

- Student: Dhruv Gajera
- Roll number: 24DIT019

## Requirements

- Node.js and npm
- MongoDB running locally

## Setup

Install dependencies in both applications:

```bash
cd backend
npm install
cd ../frontend
npm install
```

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to
`frontend/.env`. Set a private `JWT_SECRET` in the backend environment. Keep both
`.env` files local; they are ignored by Git.

The backend API uses port 5000. The frontend API base URL is
`http://localhost:5000/api/v1`.

## Seed doctors and local login accounts

In `backend/.env`, set `TEST_PATIENT_EMAIL`, `TEST_PATIENT_PASSWORD`,
`TEST_DOCTOR_EMAIL`, and `TEST_DOCTOR_PASSWORD` to local test values. Then run:

```bash
cd backend
npm run seed
```

The seed is repeatable. It creates or updates the three sample doctors and creates
the test patient and doctor accounts if they do not already exist. Passwords are
hashed with bcrypt. The seed accounts can then sign in through the frontend.

## Start the applications

Run each command in its own terminal:

```bash
cd backend
npm start
```

```bash
cd frontend
npm run dev
```

Patient registration is available from the sign-in page. The authentication API
provides `POST /api/v1/auth/register` and `POST /api/v1/auth/login`; doctor data
is available at `GET /api/v1/doctors`.
