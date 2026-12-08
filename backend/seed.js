require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctors = [
  { name: 'Dr. Mehta', specialization: 'Cardiologist', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Patel', specialization: 'Dermatologist', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Shah', specialization: 'Neurologist', consultationFee: 1000, isAvailable: false },
];

async function seedTestUser({ name, email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase();
  const hashedPassword = await bcrypt.hash(password, 10);
  await User.updateOne(
    { email: normalizedEmail },
    { $setOnInsert: { name, email: normalizedEmail, password: hashedPassword, role } },
    { upsert: true },
  );
}

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);

  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $set: doctor }, { upsert: true });
  }

  const patientValues = [process.env.TEST_PATIENT_EMAIL, process.env.TEST_PATIENT_PASSWORD];
  const doctorValues = [process.env.TEST_DOCTOR_EMAIL, process.env.TEST_DOCTOR_PASSWORD];
  const hasPatientAccount = patientValues.every(Boolean);
  const hasDoctorAccount = doctorValues.every(Boolean);
  const hasPartialCredentials = [...patientValues, ...doctorValues].some(Boolean)
    && (!hasPatientAccount || !hasDoctorAccount);

  if (hasPartialCredentials) {
    throw new Error('Set both email and password for each test account in backend/.env');
  }

  if (hasPatientAccount && hasDoctorAccount) {
    await seedTestUser({
      name: 'MediSlot Test Patient',
      email: process.env.TEST_PATIENT_EMAIL,
      password: process.env.TEST_PATIENT_PASSWORD,
      role: 'patient',
    });
    await seedTestUser({
      name: 'MediSlot Test Doctor',
      email: process.env.TEST_DOCTOR_EMAIL,
      password: process.env.TEST_DOCTOR_PASSWORD,
      role: 'doctor',
    });
    console.log('Local test patient and doctor accounts are ready.');
  } else {
    console.log('Doctor seed data is ready. Test accounts skipped; set TEST_* values in backend/.env.');
  }

  console.log('Seed data complete. Existing doctors were updated instead of duplicated.');
}

seed()
  .catch((error) => {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
