import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiFetch } from '../lib/api';

export function TrackAppointmentPage() {
  const [params] = useSearchParams();
  const [bookingRef, setBookingRef] = useState(params.get('ref') || '');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const data = await apiFetch<any>('/public/appointments/status', {
        method: 'POST',
        body: JSON.stringify({ bookingRef, contact }),
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'No matching appointment found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', minHeight: '85vh', background: 'var(--mist)' }}>
      <div className="container" style={{ maxWidth: '46rem' }}>
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Live Status Tracker</span>
        </div>
        <h1 className="is-h-m is-text-deep-green" style={{ marginBottom: '0.75rem' }}>
          Track Your Appointment
        </h1>
        <p className="is-b-l is-text-o50" style={{ marginBottom: '2rem' }}>
          Enter your booking reference number and registered phone number or email address.
        </p>

        <form
          onSubmit={handleLookup}
          style={{
            background: '#ffffff',
            borderRadius: '1.25rem',
            padding: '2rem',
            border: '1px solid var(--stroke)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div>
            <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Booking Reference Number</label>
            <input
              className="dhanya-input"
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value)}
              placeholder="e.g. DMC-20261203-A1B2C3"
              required
            />
          </div>
          <div>
            <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Registered Phone or Email</label>
            <input
              className="dhanya-input"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Registered phone number or email"
              required
            />
          </div>
          {error && <div style={{ color: '#c82333', fontSize: '0.9rem' }}>{error}</div>}
          <button type="submit" className="primary-button" disabled={loading} style={{ alignSelf: 'flex-start' }}>
            <Search size={15} />
            <span>{loading ? 'Checking...' : 'Check Status'}</span>
          </button>
        </form>

        {result && (
          <div
            style={{
              marginTop: '2rem',
              background: '#ffffff',
              borderRadius: '1.25rem',
              padding: '2rem',
              border: '1px solid var(--stroke)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <div className="is-caption is-text-o50">Reference</div>
                <div className="is-t-m is-text-deep-green is-tabular">{result.bookingRef}</div>
              </div>
              <span
                className="is-caption"
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '999px',
                  background: result.status === 'APPROVED' ? '#c6eceb' : result.status === 'REJECTED' ? '#ffe5e5' : '#e6efef',
                  color: result.status === 'REJECTED' ? '#a81d1d' : '#005453',
                }}
              >
                {result.status}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div><div className="is-caption is-text-o50">Patient</div><div className="is-b-m">{result.patientName}</div></div>
              <div><div className="is-caption is-text-o50">Department</div><div className="is-b-m">{result.department}</div></div>
              <div><div className="is-caption is-text-o50">Doctor</div><div className="is-b-m">{result.doctor}</div></div>
              <div><div className="is-caption is-text-o50">Schedule</div><div className="is-b-m">{result.appointmentDate} · {result.timeSlot}</div></div>
            </div>

            <div className="is-caption is-text-o50" style={{ marginBottom: '0.75rem' }}>Status Timeline</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {result.history?.map((h: any, idx: number) => (
                <div key={idx} style={{ borderLeft: '2px solid #16aba9', paddingLeft: '0.85rem', fontSize: '0.9rem' }}>
                  <strong>{h.status}</strong> — {h.note} <span style={{ opacity: 0.55 }}>({h.created_at})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
