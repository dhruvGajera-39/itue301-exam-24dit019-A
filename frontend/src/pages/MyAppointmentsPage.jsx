import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppointmentCard from '../components/AppointmentCard'
import { useAuth } from '../context/AuthContext'
import api, { authConfig } from '../services/api'

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [visitTypeFilter, setVisitTypeFilter] = useState('All')
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let isCurrent = true

    async function loadAppointments() {
      try {
        const response = await api.get('/appointments/my', authConfig(token))
        if (isCurrent) setAppointments(response.data.appointments)
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          logout()
          navigate('/', { replace: true })
        } else if (isCurrent) {
          setError('Unable to load your appointments. Please try again.')
        }
      } finally {
        if (isCurrent) setLoading(false)
      }
    }

    loadAppointments()
    return () => { isCurrent = false }
  }, [token, logout, navigate])

  async function handleCancel(appointmentNo) {
    setError('')
    const target = appointments.find((appointment) => appointment.appointmentNo === appointmentNo)
    if (!target) return
    try {
      const response = await api.patch(`/appointments/${target._id}/cancel`, {}, authConfig(token))
      setAppointments((current) => current.map((appointment) => (
        appointment._id === target._id ? response.data.appointment : appointment
      )))
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
      } else {
        setError(requestError.response?.data?.message || 'Could not cancel this appointment. Please try again.')
      }
    }
  }

  const filteredAppointments = useMemo(() => appointments.filter((appointment) => (
    (statusFilter === 'All' || appointment.status === statusFilter)
      && (visitTypeFilter === 'All' || appointment.visitType === visitTypeFilter)
  )), [appointments, statusFilter, visitTypeFilter])

  return (
    <main className="page-shell">
      <h1 className="page-heading">My appointments</h1>
      <p className="page-intro">Review your upcoming and previous clinic visits.</p>
      {loading && <p role="status" className="helper-text">Loading your appointments…</p>}
      {error && <p role="alert" className="form-message">{error}</p>}
      {!loading && !error && appointments.length === 0 ? (
        <section className="empty-state" aria-live="polite">
          <h2>No appointments yet</h2>
          <p>Your booked appointments will appear here.</p>
        </section>
      ) : !loading && !error && (
        <>
        <div className="appointment-filters">
          <label className="form-field">Status
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label className="form-field">Visit type
            <select value={visitTypeFilter} onChange={(event) => setVisitTypeFilter(event.target.value)}>
              {['All', 'in-person', 'video'].map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
        </div>
        {filteredAppointments.length === 0 ? (
          <section className="empty-state" aria-live="polite"><p>No appointments match these filters.</p></section>
        ) : (
        <section className="appointment-list" aria-label="Appointments">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard key={appointment.appointmentNo} {...appointment} doctorName={appointment.doctorId?.name || 'Doctor'} fee={appointment.fee} onCancel={handleCancel} />
          ))}
        </section>
        )}
        </>
      )}
    </main>
  )
}

export default MyAppointmentsPage
