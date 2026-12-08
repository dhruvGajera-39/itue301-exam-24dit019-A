# MediSlot API and frontend testing guide

Start local MongoDB, seed data, then start the backend and frontend in separate terminals. Base URL: `http://localhost:5000/api/v1`. In Postman, add `Content-Type: application/json` for requests with JSON bodies. For protected requests, use **Authorization → Bearer Token** and paste the token returned by login.

## Prepare test data

Set local values for `TEST_PATIENT_EMAIL`, `TEST_PATIENT_PASSWORD`, `TEST_DOCTOR_EMAIL`, and `TEST_DOCTOR_PASSWORD` in `backend/.env`. From the project root run:

```powershell
cd backend
npm run seed
npm start
```

The seed creates three doctors and two test accounts. Get a fresh JWT for each role using the login endpoints below. Never place local passwords in screenshots or commit them.

## Postman API requests

Use `http://localhost:5000/api/v1` as the common base. Successful responses use JSON with `success: true`; errors use `{ "success": false, "message": "..." }`.

### Register a patient

- **POST** `/auth/register` — expected `201`.
- JSON body:

```json
{
  "name": "Viva Patient",
  "email": "viva.patient@example.test",
  "password": "LocalTest123!",
  "phone": "9876543210"
}
```

The server always sets the role to `patient`. Repeat the same email to verify `409`.

### Sign in

- **POST** `/auth/login` — expected `200`; invalid password is `401`.
- Patient body: `{"email":"<TEST_PATIENT_EMAIL>","password":"<TEST_PATIENT_PASSWORD>"}`
- Doctor body: `{"email":"<TEST_DOCTOR_EMAIL>","password":"<TEST_DOCTOR_PASSWORD>"}`

Copy `token` from each response into the Postman Bearer Token field before a protected call.

### List doctors

- **GET** `/doctors` — public, expected `200` with the seeded MongoDB doctors.
- Copy an available doctor's `_id` for booking and the unavailable doctor's `_id` for validation.

### Toggle doctor availability

- **PATCH** `/doctors/:id` — use a doctor JWT, expected `200` and the toggled doctor.
- Replace `:id` with the doctor's MongoDB `_id`; no body is needed. Patient token returns `403`; missing/invalid token returns `401`; unknown ID returns `404`.

### Book an appointment

- **POST** `/appointments` — patient JWT, expected `201`.
- Use a future clinic-local date and a free slot:

```json
{
  "doctorId": "<AVAILABLE_DOCTOR_OBJECT_ID>",
  "date": "2030-06-15",
  "timeSlot": "09:00",
  "visitType": "in-person",
  "fee": 1
}
```

The saved fee is calculated by the server; the submitted `fee` is ignored. Use `"visitType":"video"` to verify the rounded 80% fee. Repeating the same doctor/date/slot while the first appointment is not cancelled returns `409`. An unavailable doctor or invalid input returns `400`.

### List the signed-in patient's appointments

- **GET** `/appointments/my` — patient JWT, expected `200` with only that patient's appointments, sorted newest date first. Each `doctorId` is populated with name and specialization.
- A missing token returns `401`; a doctor token returns `403`.

### Cancel an appointment

- **PATCH** `/appointments/:id/cancel` — appointment owner JWT, expected `200` with the updated cancelled appointment and populated doctor.
- Replace `:id` with the appointment MongoDB `_id`. A different patient gets `403`, a missing appointment gets `404`, and a non-booked status gets `400`. A cancelled appointment releases its time slot for another booking.

### Advance appointment status

- **PATCH** `/appointments/:id/status` — doctor JWT, expected `200` for the next status only.
- JSON body for a booked appointment:

```json
{"status":"checked-in"}
```

Allowed sequence: `booked` → `checked-in` → `in-consultation` → `completed`. Skipped/backward transitions and transitions from `completed` or `cancelled` return `400`; patients receive `403`.

## Frontend checks

Run `npm run dev` in `frontend` and sign in with each seeded account. Check:

1. Patient registration from the login page, login, and logout.
2. Patient can open `/book`; doctor can open `/doctor`; a patient entering `/doctor` is redirected to `/my-appointments`; a logged-out user entering a protected route is redirected to `/`.
3. `/book` loads doctors from the API, shows consultation fees, and disables unavailable doctors. Change visit type and confirm the displayed fee updates. Submit a future date and free slot; check the server appointment number and success message. Submit the same slot again and check the conflict message.
4. `/my-appointments` displays real records, status badges, and a VIDEO tag only for video visits. Combine a status filter and a visit-type filter; both should narrow the same list. Cancel a booked item and confirm its badge changes without a full-list reload.
5. For a frontend `401` behavior check, sign in, keep the browser page open, change `JWT_SECRET` locally and restart the backend, then trigger a protected request from the page. The rejected token should clear auth and return to `/`. Restore the original secret and sign in again. This is a local manual check; avoid exposing the secret in a screenshot.

## Lazy-loading Network evidence

1. With MongoDB available, start the backend. In a second terminal run `cd frontend`, `npm run build`, then `npm run preview`; open the preview URL shown in the terminal (normally `http://localhost:4173`).
2. Sign in as the seeded doctor. Open Chrome DevTools → **Network**, enable **Disable cache**, and choose **Slow 3G** from the throttling menu. If that preset is absent, choose **Add… / Custom** and copy the latency, download throughput, and upload throughput values shown for that browser's Slow 3G preset.
3. Navigate first to a non-doctor route (for example `/my-appointments`). Keep the Network log recording and confirm no `DoctorPanel-*.js` request has happened yet.
4. Click **Doctor panel** in the MediSlot navigation. The page should show its loading fallback if the delayed chunk takes long enough, then render DoctorPanel. In Network, confirm a `DoctorPanel-*.js` request appears only after entering `/doctor`.
5. Capture a screenshot showing the Network log, the DoctorPanel chunk request, and the rendered route. Do not clear the log between the initial route and opening `/doctor`. Save the screenshot under `documentation/screenshots/`; no screenshot is included until captured in a browser.

The recorded production builds are `documentation/build-before.txt` and `documentation/build-after.txt`. Their measured main assets are 335.33 kB before and 336.18 kB after; the after-build's separate lazy chunk is `DoctorPanel-BntP4Sh5.js` at 0.55 kB. Use the same uncompressed Vite output metric when repeating the comparison.

## Cache HIT/MISS verification and Postman timing samples

Use seeded test accounts only. In Postman, sign in with **POST** `http://localhost:5000/api/v1/auth/login` using the doctor credentials, then copy the JWT to **Authorization → Bearer Token**. Call **GET** `http://localhost:5000/api/v1/doctors` once to see a `MISS`, then immediately call it again to see a `HIT`. The `X-Cache` response header identifies each result.

For three timing pairs, repeat this exact sequence:

1. Send **PATCH** `http://localhost:5000/api/v1/doctors/<DOCTOR_OBJECT_ID>` with the doctor Bearer token and no body. This toggles availability and invalidates the cache.
2. Immediately send **GET** `http://localhost:5000/api/v1/doctors`; confirm `X-Cache: MISS` and record Postman's **Time** value in milliseconds.
3. Immediately send the same **GET** again; confirm `X-Cache: HIT` and record its **Time** value in milliseconds.
4. Repeat steps 1–3 until there are three measured MISS/HIT pairs. The PATCHes toggle availability each time; after the third pair send PATCH once more to restore the original availability (record its initial value first). That final PATCH also clears the cache.
5. Calculate each average as `(request 1 + request 2 + request 3) / 3` separately for MISS and HIT, then replace `PENDING MEASUREMENT` in the README table. Do not compare values from different machines or invent missing samples.

For TTL expiry, issue a GET that returns `MISS`, wait at least 61 seconds without toggling availability or requesting the endpoint, then issue another GET and confirm `X-Cache: MISS`. A GET before expiry should return `HIT`.

## Reminder event check

With the backend terminal visible, sign in as a patient and submit a valid future-date booking through the frontend or **POST** `/appointments` with the patient Bearer token. Observe the backend output. It should show `[REMINDER] start` with an ISO timestamp, then `[POST] [/api/v1/appointments] [201] [<elapsed>ms]`, then `[REMINDER] done` roughly two seconds after start. The HTTP response should return before the simulated reminder finishes. The listener logs errors inside its own `try/catch`; no SMS service is called.

No Postman measurements or browser screenshot are included until they are collected locally. The `documentation/screenshots` directory is provided for the Network evidence requested in the previous phase.
