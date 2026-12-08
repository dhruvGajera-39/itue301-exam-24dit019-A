import { useEffect, useState } from 'react'
import api from '../services/api'

const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([])
  const [isLoadingDoctors, setIsLoadingDoctors] = useState(true)
  const [doctorError, setDoctorError] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let isCurrent = true

    async function loadDoctors() {
      try {
        const response = await api.get('/doctors')
        if (isCurrent) setDoctors(response.data.doctors)
      } catch (error) {
        if (isCurrent) setDoctorError(error.response?.data?.message || 'Could not load doctors. Check that the backend is running.')
      } finally {
        if (isCurrent) setIsLoadingDoctors(false)
      }
    }

    loadDoctors()
    return () => { isCurrent = false }
  }, [])

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId)
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : null

  function handleSubmit(event) {
    event.preventDefault()
    setMessage('Booking will be submitted when the appointment API is connected.')
  }

  return (
    <main className="page-shell">
      <h1 className="page-heading">Book an appointment</h1>
      <p className="page-intro">Choose a doctor, date and visit time for your clinic appointment.</p>
      <form className="form-card" onSubmit={handleSubmit}>
        {isLoadingDoctors && <p className="helper-text" role="status">Loading doctors…</p>}
        {doctorError && <p className="form-message" role="alert">{doctorError}</p>}
        <label className="form-field">
          Doctor
          <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required disabled={isLoadingDoctors || doctors.length === 0}>
            <option value="">Select a doctor</option>
            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                {doctor.name} — {doctor.specialization}{doctor.isAvailable ? '' : ' (Unavailable)'}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field">
          Date
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
        </label>
        <label className="form-field">
          Time slot
          <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} required>
            <option value="">Select a time</option>
            {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
          </select>
        </label>
        <label className="form-field">
          Visit type
          <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
        <p className="fee-line" aria-live="polite">Payable fee: {payableFee === null ? '—' : `₹${payableFee}`}</p>
        <button className="button-primary" type="submit" disabled={isLoadingDoctors || doctors.length === 0}>Continue to booking</button>
        {message && <p className="form-message" role="status">{message}</p>}
      </form>
    </main>
  )
}

export default BookAppointmentPage
