const STATUS_LABELS = {
  booked: 'Booked',
  'checked-in': 'Checked in',
  'in-consultation': 'In consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const STATUS_COLORS = {
  booked: ['#e4edff', '#20488f'],
  'checked-in': ['#d9f2ef', '#14635b'],
  'in-consultation': ['#fff0db', '#864809'],
  completed: ['#ddf2e1', '#216136'],
  cancelled: ['#ecefee', '#485350'],
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  cancelDisabled,
}) {
  const [year, month, day] = date.slice(0, 10).split('-');
  const [backgroundColor, color] = STATUS_COLORS[status] ?? STATUS_COLORS.cancelled;

  return (
    <article className="appointment-card">
      <div className="appointment-card__header">
        <h2>{doctorName}</h2>
        <span className="appointment-pill" style={{ backgroundColor, color }}>
          {STATUS_LABELS[status] ?? status}
        </span>
      </div>

      <p className="appointment-card__number">{appointmentNo}</p>

      <dl className="appointment-details">
        <div><dt>Date</dt><dd>{day}/{month}/{year}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div>
          <dt>Visit type</dt>
          <dd>
            {visitType === 'video'
              ? <span className="appointment-pill appointment-pill--video">VIDEO</span>
              : 'In-person'}
          </dd>
        </div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>

      {status === 'booked' && (
        <button type="button" disabled={cancelDisabled} onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}