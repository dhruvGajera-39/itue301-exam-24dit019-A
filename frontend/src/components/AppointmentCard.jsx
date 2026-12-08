const statusColors = {
  booked: '#2878bd',
  'checked-in': '#168477',
  'in-consultation': '#dc8619',
  completed: '#30824b',
  cancelled: '#778487',
}

function formatDate(dateValue) {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return dateValue
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const statusClass = status.toLowerCase().replaceAll(' ', '-')

  return (
    <article className="appointment-card">
      <div>
        <h2>Appointment #{appointmentNo}</h2>
        <div className="appointment-meta">
          <p><strong>Doctor:</strong> {doctorName}</p>
          <p><strong>Date:</strong> {formatDate(date)}</p>
          <p><strong>Time:</strong> {timeSlot}</p>
          <p>
            <strong>Visit type:</strong> {visitType}
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          </p>
          <p><strong>Fee:</strong> ₹{fee}</p>
        </div>
      </div>
      <div className="appointment-side">
        <span
          className={`status-badge status-${statusClass}`}
          style={{ backgroundColor: statusColors[status] || statusColors.cancelled }}
        >
          {status.replaceAll('-', ' ')}
        </span>
        {status === 'booked' && (
          <button className="button-danger" type="button" onClick={() => onCancel(appointmentNo)}>
            Cancel
          </button>
        )}
      </div>
    </article>
  )
}

export default AppointmentCard
