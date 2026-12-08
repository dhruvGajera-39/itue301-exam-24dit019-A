import { useState } from 'react'
import AppointmentCard from '../components/AppointmentCard'

function MyAppointmentsPage() {
  // This state will be populated from the appointments API in Task 2.
  const [appointments, setAppointments] = useState([])

  function handleCancel(appointmentNo) {
    // Cancellation API integration is part of Task 2.
    console.info(`Cancellation for appointment ${appointmentNo} is not connected yet.`)
  }

  return (
    <main className="page-shell">
      <h1 className="page-heading">My appointments</h1>
      <p className="page-intro">Review your upcoming and previous clinic visits.</p>
      {appointments.length === 0 ? (
        <section className="empty-state" aria-live="polite">
          <h2>No appointments yet</h2>
          <p>Your booked appointments will appear here.</p>
        </section>
      ) : (
        <section className="appointment-list" aria-label="Appointments">
          {appointments.map((appointment) => (
            <AppointmentCard key={appointment.appointmentNo} {...appointment} onCancel={handleCancel} />
          ))}
        </section>
      )}
    </main>
  )
}

export default MyAppointmentsPage
