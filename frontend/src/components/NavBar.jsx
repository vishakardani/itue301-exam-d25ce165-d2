import { useContext } from 'react';
import { Link } from 'react-router';
import { AuthContext } from '../context/AuthContext.js';

export default function NavBar() {
  const { token, role, logout } = useContext(AuthContext);

  if (!token) return null;

  const home = role === 'doctor' ? '/doctor' : '/my-appointments';

  return (
    <header className="site-header">
      <Link className="site-header__brand" to={home}>MediSlot</Link>

      <nav aria-label="Main navigation">
        {role === 'doctor' ? (
          <Link to="/doctor">Doctor Panel</Link>
        ) : (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}
        <button type="button" onClick={logout}>Sign out</button>
      </nav>
    </header>
  );
}