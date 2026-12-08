# Mandatory Screenshot Capture Guide (`documentation/screenshots/`)

Automated browser capture could not connect because Chrome remote debugging (`DevToolsActivePort`) is not enabled in the active browser profile, and Postman, Windows Terminal, Chrome DevTools Network panel, and MongoDB Compass require desktop screen capture. Capture all 10 genuine screenshots manually and save them inside `documentation/screenshots/` using the exact filenames below.

> **Security Rule:** Before saving any screenshot, ensure JWT Bearer tokens, raw passwords, `.env` values, and MongoDB connection credentials are hidden, collapsed, or masked.

---

## Prerequisites

1. Ensure the MongoDB Server service is running (`mongodb://127.0.0.1:27017/medislot`).
2. Ensure `backend/.env` and `frontend/.env` are configured from their `.env.example` templates.
3. Seed the database and start both servers in separate terminals:
   ```powershell
   cd backend
   npm run seed
   npm start
   ```
   ```powershell
   cd frontend
   npm run dev
   ```
4. Use Windows Snipping Tool (`Win + Shift + S`) to capture crisp, readable window regions without stretching.

---

## Screenshot Checklist & Capture Instructions

### 1. `01_appointments.png` — MyAppointmentsPage
- **Target:** `http://localhost:5173/my-appointments` in Chrome.
- **Steps:**
  1. Sign in as a patient (or register a patient on `/`), then visit `/book` and book at least two future appointments (for example, one `in-person` and one `video` visit).
  2. Open **My appointments** (`/my-appointments`) and cancel one `booked` appointment so at least two distinct coloured status badges (`booked` and `cancelled`) and the `VIDEO` tag appear.
  3. Keep both the **Status** and **Visit type** filter dropdowns visible on screen.
  4. Capture the page showing the `My appointments` heading, both filter dropdowns, real `AppointmentCard` items, and coloured status badges.

### 2. `02_booking_201.png` — Successful Booking (`201 Created`)
- **Target:** Postman `POST http://localhost:5000/api/v1/appointments`.
- **Steps:**
  1. Sign in via `POST /api/v1/auth/login` with patient credentials. Copy the JWT to **Authorization → Bearer Token** (switch away from the Authorization tab to **Body** or **Headers** before capturing so the token is not exposed).
  2. Send `GET /api/v1/doctors` and copy an available doctor's `_id` (e.g., `Dr. Mehta` or `Dr. Patel`).
  3. Set **Body → raw → JSON** with a future date and free slot:
     ```json
     {
       "doctorId": "<AVAILABLE_DOCTOR_ID>",
       "date": "2030-07-15",
       "timeSlot": "10:00",
       "visitType": "video"
     }
     ```
  4. Send the request and capture Postman showing status **`201 Created`** and the JSON response containing `"success": true` and `"appointmentNo": "MS..."`.

### 3. `03_conflict_409.png` — Double-Booking Conflict (`409 Conflict`)
- **Target:** Postman `POST http://localhost:5000/api/v1/appointments`.
- **Steps:**
  1. Immediately resend the exact same `doctorId`, `date`, and `timeSlot` from Screenshot 2 while the first appointment is still active (not `cancelled`).
  2. Capture Postman showing status **`409 Conflict`** and JSON body `"success": false`, `"message": "This doctor and time slot are already booked"`.

### 4. `04_lazy_build.png` — Production Build with `DoctorPanel` Chunk
- **Target:** PowerShell / Windows Terminal in `frontend/`.
- **Steps:**
  1. Run:
     ```powershell
     cd frontend
     npm run build
     ```
  2. Capture the terminal output clearly showing `dist/assets/DoctorPanel-<hash>.js` alongside the main `dist/assets/index-<hash>.js` bundle and gzip sizes.

### 5. `05_network.png` — Slow 3G Lazy-Loaded Network Trace
- **Target:** Chrome DevTools **Network** tab on `http://localhost:4173` (`npm run preview`).
- **Steps:**
  1. In `frontend/`, run `npm run build` followed by `npm run preview`. Open `http://localhost:4173/`.
  2. Sign in using the seeded **doctor** account.
  3. Open Chrome DevTools (`F12`) → **Network** tab, check **Disable cache**, and select **Slow 3G** throttling.
  4. Navigate to `/my-appointments` first and confirm `DoctorPanel-*.js` is **not** requested yet.
  5. Without clearing the Network log, click **Doctor panel** in the navigation bar so `/doctor` loads and downloads `DoctorPanel-<hash>.js`.
  6. Capture the browser and DevTools Network panel showing **Slow 3G**, the `DoctorPanel-*.js` request, and the rendered Doctor Panel page.

### 6. `06_cache_miss.png` — Doctor List `X-Cache: MISS`
- **Target:** Postman `GET http://localhost:5000/api/v1/doctors`.
- **Steps:**
  1. Ensure the cache is cold (either wait > 60 seconds after the last request, restart the backend, or toggle availability via `PATCH /api/v1/doctors/:id`).
  2. Send `GET http://localhost:5000/api/v1/doctors`.
  3. Open the **Headers** tab in the Postman **Response** pane and capture `200 OK`, response time (`ms`), and header `X-Cache: MISS`.

### 7. `07_cache_hit.png` — Doctor List `X-Cache: HIT`
- **Target:** Postman `GET http://localhost:5000/api/v1/doctors`.
- **Steps:**
  1. Within 60 seconds of the `MISS` request, send `GET http://localhost:5000/api/v1/doctors` again.
  2. Keep the Response **Headers** tab open and capture `200 OK`, response time (`ms`), and header `X-Cache: HIT`.

### 8. `08_reminder.png` — Async EventEmitter Reminder Console
- **Target:** Backend terminal running `npm start`.
- **Steps:**
  1. Book a new valid appointment via Postman (`POST /api/v1/appointments`) or the React `/book` page.
  2. Wait 3 seconds for the simulated 2-second reminder to finish.
  3. Capture the backend terminal clearly showing the exact sequence:
     - `[REMINDER] start <ISO timestamp> <appointmentNo> for <Doctor>`
     - `[POST] [/api/v1/appointments] [201] [<elapsed>ms]`
     - `[REMINDER] done <ISO timestamp> <appointmentNo>` (roughly 2 seconds after `start`).

### 9. `09_mongodb.png` — MongoDB Compass / Atlas Appointment Document
- **Target:** MongoDB Compass (connected to `mongodb://127.0.0.1:27017` — hide connection string/credentials if using Atlas).
- **Steps:**
  1. Expand database **`medislot`** → collection **`Appointment`**.
  2. Expand an actual saved appointment document showing `appointmentNo`, `patientId`, `doctorId`, `date`, `timeSlot`, `visitType`, `fee`, and `status`.
  3. Capture the collection view and document fields cleanly.

### 10. `10_validation.png` — Database Error Handling (`409` Duplicate Email)
- **Target:** Postman `POST http://localhost:5000/api/v1/auth/register`.
- **Steps:**
  1. Send `POST /api/v1/auth/register` with an email that is already registered in the `User` collection (use a test email; mask or avoid sensitive passwords).
  2. Capture Postman showing status **`409 Conflict`** and JSON error body `"success": false`, `"message": "An account with this email already exists"`.
