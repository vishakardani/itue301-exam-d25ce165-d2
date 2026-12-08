import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext.js';

const apiUrl = import.meta.env.VITE_API_URL;
const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token, logout } = useContext(AuthContext);

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [appointmentNo, setAppointmentNo] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadDoctors() {
      try {
        const response = await fetch(`${apiUrl}/doctors`, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error('Could not load doctors.');

        const data = await response.json();
        setDoctors(data.doctors);
      } catch {
        if (!controller.signal.aborted) {
          setError('Unable to load doctors. Please refresh and try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadDoctors();
    return () => controller.abort();
  }, []);

  const doctor = doctors.find((item) => item._id === doctorId);
  const consultationFee = doctor?.consultationFee ?? null;
  const fee = consultationFee !== null && visitType === 'video'
    ? Math.round(consultationFee * 0.8)
    : consultationFee;

  async function handleBooking(event) {
    event.preventDefault();
    if (submitting || !doctor?.isAvailable) return;

    setSubmitting(true);
    setBookingError('');
    setAppointmentNo('');

    try {
      const response = await fetch(`${apiUrl}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (response.status === 401) {
        logout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        setBookingError(data.message || 'Could not book your appointment.');
        return;
      }

      setAppointmentNo(data.appointmentNo);
    } catch {
      setBookingError('Could not confirm the booking. Check the backend and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="workspace">
      <h1>Book an appointment</h1>

      <form className="booking" onSubmit={handleBooking}>
        <div className="booking__fields">
          {loading && <p role="status">Loading doctors…</p>}
          {error && <p className="login__error" role="alert">{error}</p>}
          {!loading && !error && !doctors.some((item) => item.isAvailable) && (
            <p role="status">No doctors are available right now.</p>
          )}

          <label className="booking__doctor">
            Doctor
            <select
              value={doctorId}
              onChange={(event) => setDoctorId(event.target.value)}
              disabled={loading || Boolean(error) || submitting}
              required
            >
              <option value="">Choose a doctor</option>
              {doctors.map((item) => (
                <option key={item._id} value={item._id} disabled={!item.isAvailable}>
                  {item.name} · {item.specialization}
                  {item.isAvailable ? '' : ' (Unavailable)'}
                </option>
              ))}
            </select>
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              disabled={submitting}
              required
            />
          </label>

          <label>
            Time slot
            <select
              value={timeSlot}
              onChange={(event) => setTimeSlot(event.target.value)}
              disabled={submitting}
              required
            >
              <option value="">Choose a time</option>
              {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>

          <label>
            Visit type
            <select
              value={visitType}
              onChange={(event) => setVisitType(event.target.value)}
              disabled={submitting}
            >
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </label>
        </div>

        <aside className="booking__summary">
          <h2>Visit summary</h2>
          <p>
            {doctor
              ? `${doctor.name} · ${doctor.specialization}`
              : 'Choose a doctor to see the fee.'}
          </p>
          <p className="booking__fee" aria-live="polite">
            Payable fee: {fee === null ? '—' : `₹${fee}`}
          </p>

          <button
            className="booking__submit"
            type="submit"
            disabled={submitting || !doctor?.isAvailable}
          >
            {submitting ? 'Booking…' : 'Confirm booking'}
          </button>

          {bookingError && <p className="login__error" role="alert">{bookingError}</p>}

          {appointmentNo && (
            <p className="login__notice booking__confirmation" role="status">
              <strong>Appointment booked.</strong>
              <br />
              Appointment number: {appointmentNo}
            </p>
          )}
        </aside>
      </form>
    </main>
  );
}