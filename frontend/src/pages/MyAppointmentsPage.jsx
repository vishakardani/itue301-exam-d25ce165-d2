import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router';
import AppointmentCard from '../components/AppointmentCard.jsx';
import { AuthContext } from '../context/AuthContext.js';

const apiUrl = import.meta.env.VITE_API_URL;
const statuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
const loadErrorMessage = 'Unable to load your appointments. Please try again.';

export default function MyAppointmentsPage() {
  const { token, logout } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [visitType, setVisitType] = useState('All');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadAppointments() {
      try {
        const response = await fetch(`${apiUrl}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (response.status === 401) {
          logout();
          return;
        }

        if (!response.ok) throw new Error(loadErrorMessage);

        const data = await response.json();
        setAppointments(data.appointments);
      } catch {
        if (!controller.signal.aborted) setError(loadErrorMessage);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadAppointments();
    return () => controller.abort();
  }, [token, logout]);

  async function cancelAppointment(appointmentNo) {
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!appointment || cancelling) return;

    setCancelling(true);
    setCancelError('');
    setNotice('');

    try {
      const response = await fetch(`${apiUrl}/appointments/${appointment._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        logout();
        return;
      }

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Could not cancel the appointment.');

      setAppointments((current) => current.map((item) =>
        item._id === data.appointment._id ? data.appointment : item
      ));
      setNotice('Appointment cancelled.');
    } catch (err) {
      setCancelError(err.message || 'Could not cancel the appointment.');
    } finally {
      setCancelling(false);
    }
  }

  const visibleAppointments = appointments.filter((appointment) =>
    (status === 'All' || appointment.status === status) &&
    (visitType === 'All' || appointment.visitType === visitType)
  );

  return (
    <main className="workspace">
      <div className="appointments-heading">
        <h1>My appointments</h1>
        <Link to="/book">Book an appointment</Link>
      </div>

      <div className="appointment-filters">
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="All">All</option>
            {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>

        <label>
          Visit type
          <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
            <option value="All">All</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>

      {loading && <p role="status">Loading your appointments…</p>}
      {error && <p className="login__error" role="alert">{error}</p>}
      {cancelError && <p className="login__error" role="alert">{cancelError}</p>}
      {notice && <p className="login__notice" role="status">{notice}</p>}

      {!loading && !error && visibleAppointments.length === 0 && (
        <p>{appointments.length === 0 ? 'You have no appointments yet.' : 'No appointments match these filters.'}</p>
      )}

      <div className="appointments-grid">
        {visibleAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorId?.name ?? 'Doctor unavailable'}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={cancelAppointment}
            cancelDisabled={cancelling}
          />
        ))}
      </div>
    </main>
  );
}