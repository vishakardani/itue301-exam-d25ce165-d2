import { useContext, useState } from 'react';
import { useNavigate } from 'react-router';
import { AuthContext } from '../context/AuthContext.js';

const apiUrl = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const title = creating ? 'Create an account' : 'Sign in';

  function switchMode() {
    setCreating(!creating);
    setError('');
    setNotice('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form));
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (!apiUrl) throw new Error('Set VITE_API_URL in frontend/.env.');

      const endpoint = creating ? 'register' : 'login';
      const response = await fetch(`${apiUrl}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      if (creating) {
        form.reset();
        setCreating(false);
        setNotice(data.message);
        return;
      }

      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments', {
        replace: true,
      });
    } catch (err) {
      setError(err instanceof TypeError
        ? 'Cannot reach MediSlot. Check that the backend is running.'
        : err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login">
      <div className="login__content">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">+</span>
          <span>MediSlot</span>
        </div>

        <section className="login__card" aria-labelledby="sign-in-title">
          <h1 id="sign-in-title">{title}</h1>
          <p className="login__intro">
            {creating ? 'Create a patient account to book a visit.' : 'Access your clinic appointments.'}
          </p>

          {notice && <p className="login__notice" role="status">{notice}</p>}
          {error && <p className="login__error" role="alert">{error}</p>}

          <form key={title} className="login__form" onSubmit={handleSubmit}>
            {creating && (
              <>
                <label htmlFor="name">Full name</label>
                <input id="name" name="name" autoComplete="name" required />

                <label htmlFor="phone">Phone number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  pattern="[0-9]{10}"
                  placeholder="10-digit number"
                  autoComplete="tel-national"
                  required
                />
              </>
            )}

            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="username" required />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={creating ? 'new-password' : 'current-password'}
              minLength={creating ? 8 : undefined}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Please wait…' : title}
            </button>
          </form>

          <p className="login__switch">
            {creating ? 'Already have an account?' : 'New to MediSlot?'}{' '}
            <button type="button" disabled={loading} onClick={switchMode}>
              {creating ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}