import { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

export function PatientPortalPage() {
  const [user, setUser] = useState<any>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [error, setError] = useState('');

  const loadProfile = async () => {
    try {
      const me = await apiFetch<{ user: any }>('/auth/me');
      if (me.user.role === 'PATIENT') {
        setUser(me.user);
        const list = await apiFetch<any[]>('/patient/appointments');
        setAppointments(list);
      }
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body = mode === 'login' ? { email, password, portal: 'public' } : { email, password, fullName, phone };
      const res = await apiFetch<{ user: any; token: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      localStorage.setItem('dhanya_patient_token', res.token);
      setUser(res.user);
      const list = await apiFetch<any[]>('/patient/appointments');
      setAppointments(list);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    }
  };

  const handleCancel = async (id: number) => {
    await apiFetch(`/patient/appointments/${id}/cancel`, { method: 'PATCH' });
    const list = await apiFetch<any[]>('/patient/appointments');
    setAppointments(list);
  };

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' });
    localStorage.removeItem('dhanya_patient_token');
    setUser(null);
    setAppointments([]);
  };

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', minHeight: '85vh', background: 'var(--mist)' }}>
      <div className="container" style={{ maxWidth: '52rem' }}>
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Patient Account</span>
        </div>
        <h1 className="is-h-m is-text-deep-green" style={{ marginBottom: '1.5rem' }}>
          Patient Portal
        </h1>

        {!user ? (
          <form
            onSubmit={handleAuth}
            style={{ background: '#fff', padding: '2rem', borderRadius: '1.25rem', border: '1px solid var(--stroke)', display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '30rem' }}
          >
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className={`primary-button ${mode === 'login' ? '' : 'is-light'}`} onClick={() => setMode('login')}>Login</button>
              <button type="button" className={`primary-button ${mode === 'register' ? '' : 'is-light'}`} onClick={() => setMode('register')}>Register</button>
            </div>
            {mode === 'register' && (
              <>
                <input className="dhanya-input" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                <input className="dhanya-input" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </>
            )}
            <input type="email" className="dhanya-input" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" className="dhanya-input" placeholder="Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <div style={{ color: '#c82333', fontSize: '0.9rem' }}>{error}</div>}
            <button type="submit" className="primary-button">{mode === 'login' ? 'Sign In' : 'Create Patient Account'}</button>
          </form>
        ) : (
          <div style={{ background: '#fff', padding: '2rem', borderRadius: '1.25rem', border: '1px solid var(--stroke)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <div className="is-t-m is-text-deep-green">Welcome, {user.full_name}</div>
                <div className="is-b-s is-text-o50">{user.email}</div>
              </div>
              <button type="button" className="primary-button is-light" onClick={handleLogout}>Sign Out</button>
            </div>

            <h2 className="is-t-s is-text-deep-green" style={{ marginBottom: '1rem' }}>Your Appointments</h2>
            {appointments.length === 0 ? (
              <p className="is-b-m is-text-o50">No appointments found for your account yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {appointments.map((a) => (
                  <div key={a.id} style={{ border: '1px solid var(--stroke)', borderRadius: '0.85rem', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                      <div className="is-b-s is-text-deep-green is-tabular">{a.booking_ref} · {a.status}</div>
                      <div className="is-b-m">{a.doctor_name} ({a.department_name})</div>
                      <div className="is-b-s is-text-o50">{a.appointment_date} at {a.time_slot}</div>
                    </div>
                    {['PENDING', 'APPROVED', 'RESCHEDULED'].includes(a.status) && (
                      <button type="button" onClick={() => handleCancel(a.id)} style={{ background: '#ffe5e5', color: '#a81d1d', border: 'none', borderRadius: '999px', padding: '0.5rem 1rem', cursor: 'pointer', fontWeight: 500 }}>
                        Cancel
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
