import { lazy, Suspense, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { AuthContext } from './context/AuthContext.js';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

export default function App() {
  const [session, setSession] = useState(null);

  function login(user, token) {
    setSession({ user, token, role: user.role });
  }

  function logout() {
    setSession(null);
  }

  const auth = {
    user: session?.user ?? null,
    token: session?.token ?? null,
    role: session?.role ?? null,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={auth}>
      <BrowserRouter>
        <NavBar />

        <Routes>
          <Route path="/" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/book" element={<BookAppointmentPage />} />
            <Route path="/my-appointments" element={<MyAppointmentsPage />} />
          </Route>

          <Route element={<ProtectedRoute requiredRole="doctor" />}>
            <Route
              path="/doctor"
              element={
                <Suspense fallback={<p className="workspace" role="status">Loading doctor tools…</p>}>
                  <DoctorPanel />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}