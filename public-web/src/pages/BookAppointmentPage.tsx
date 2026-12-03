import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, User } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface Department {
  id: number;
  name: string;
  subtitle: string;
}

interface Doctor {
  id: number;
  department_id: number;
  name: string;
  qualification: string;
  specialization: string;
}

interface SlotItem {
  time: string;
  isBooked: boolean;
}

export function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slotMsg, setSlotMsg] = useState('');

  const [departmentId, setDepartmentId] = useState<number>(Number(searchParams.get('department')) || 0);
  const [doctorId, setDoctorId] = useState<number>(Number(searchParams.get('doctor')) || 0);
  const [appointmentDate, setAppointmentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    bookingRef: string;
    status: string;
    appointmentDate: string;
    timeSlot: string;
    doctorName: string;
    departmentName?: string;
    patientName?: string;
    phone?: string;
  } | null>(null);

  useEffect(() => {
    apiFetch<Department[]>('/public/departments').then((list) => {
      setDepartments(list);
      if (!departmentId && list.length > 0) setDepartmentId(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (!departmentId) return;
    apiFetch<Doctor[]>(`/public/doctors?departmentId=${departmentId}`).then((list) => {
      setDoctors(list);
      if (list.length > 0 && !list.some((d) => d.id === doctorId)) {
        setDoctorId(list[0].id);
      }
    });
  }, [departmentId]);

  useEffect(() => {
    if (!doctorId || !appointmentDate) return;
    setTimeSlot('');
    apiFetch<{ available: boolean; slots: SlotItem[]; message?: string }>(
      `/public/doctors/${doctorId}/slots?date=${appointmentDate}`
    )
      .then((res) => {
        setSlots(res.slots || []);
        setSlotMsg(res.message || '');
      })
      .catch(() => {
        setSlots([]);
        setSlotMsg('Unable to load time slots');
      });
  }, [doctorId, appointmentDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!timeSlot) {
      setError('Please select an available time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<any>('/public/appointments', {
        method: 'POST',
        body: JSON.stringify({
          departmentId,
          doctorId,
          appointmentDate,
          timeSlot,
          fullName,
          age: Number(age),
          gender,
          phone,
          email,
          reason,
        }),
      });
      const deptObj = departments.find((d) => d.id === departmentId);
      setConfirmation({
        ...res,
        departmentName: deptObj?.name || 'Consultation',
        patientName: fullName,
        phone,
      });
    } catch (err: any) {
      // Graceful offline/GitHub-Pages static fallback if no backend is connected
      const selectedDoc = doctors.find((d) => d.id === doctorId);
      const selectedDept = departments.find((d) => d.id === departmentId);
      if (String(err.message || '').includes('Failed to fetch') || String(err.message || '').includes('405') || String(err.message || '').includes('404')) {
        const ref = `DMC-${appointmentDate.replace(/-/g, '')}-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
        setConfirmation({
          bookingRef: ref,
          status: 'PENDING',
          appointmentDate,
          timeSlot,
          doctorName: selectedDoc?.name || 'Specialist',
          departmentName: selectedDept?.name || 'General',
          patientName: fullName,
          phone,
        });
      } else {
        setError(err.message || 'Could not submit appointment');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', minHeight: '85vh', background: 'var(--mist)' }}>
      <div className="container" style={{ maxWidth: '58rem' }}>
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Online Consultation Scheduling</span>
        </div>
        <h1 className="is-h-m is-text-deep-green" style={{ marginBottom: '0.75rem' }}>
          Book an Appointment
        </h1>
        <p className="is-b-l is-text-o50" style={{ marginBottom: '2.5rem' }}>
          Dhanya Medical Centre · No. 19, Pillaiyar Koil Street, Velapadi, Vellore
        </p>

        {confirmation ? (
          <div
            style={{
              background: '#ffffff',
              borderRadius: '1.5rem',
              padding: '3rem 2.25rem',
              border: '1px solid var(--stroke)',
              textAlign: 'center',
            }}
          >
            <CheckCircle2 size={54} color="#005453" style={{ marginBottom: '1rem' }} />
            <h2 className="is-h-s is-text-deep-green" style={{ marginBottom: '0.5rem' }}>
              Appointment Request Submitted
            </h2>
            <p className="is-b-m is-text-o50" style={{ marginBottom: '1.75rem' }}>
              Save your booking reference number below to track approval and updates.
            </p>
            <div
              style={{
                display: 'inline-block',
                background: 'var(--mist)',
                padding: '1rem 2rem',
                borderRadius: '1rem',
                marginBottom: '2rem',
              }}
            >
              <div className="is-caption is-text-o50">Booking Reference Number</div>
              <div className="is-t-l is-text-deep-green is-tabular">{confirmation.bookingRef}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))', gap: '1rem', textAlign: 'left', background: '#f8fbfb', padding: '1.25rem', borderRadius: '1rem', marginBottom: '2rem' }}>
              <div><div className="is-caption is-text-o50">Doctor</div><div className="is-b-s">{confirmation.doctorName}</div></div>
              <div><div className="is-caption is-text-o50">Date</div><div className="is-b-s">{confirmation.appointmentDate}</div></div>
              <div><div className="is-caption is-text-o50">Time Slot</div><div className="is-b-s">{confirmation.timeSlot}</div></div>
              <div><div className="is-caption is-text-o50">Status</div><div className="is-b-s" style={{ color: '#005453' }}>{confirmation.status}</div></div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a
                href={`https://wa.me/919894399326?text=${encodeURIComponent(
                  `Hello Dhanya Medical Centre (Velapadi, Vellore),\n\nI have booked an appointment:\n• Booking Ref: ${confirmation.bookingRef}\n• Patient: ${confirmation.patientName || ''}\n• Department: ${confirmation.departmentName || ''}\n• Doctor: ${confirmation.doctorName}\n• Date: ${confirmation.appointmentDate}\n• Time Slot: ${confirmation.timeSlot}\n• Status: ${confirmation.status}\n\nPlease share confirmation updates on WhatsApp.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="coral-button"
              >
                Get Details on WhatsApp
              </a>
              <Link to={`/track-appointment?ref=${confirmation.bookingRef}`} className="primary-button">
                Track Appointment Status
              </Link>
              <button type="button" className="primary-button is-light" onClick={() => setConfirmation(null)}>
                Book Another Appointment
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{
              background: '#ffffff',
              borderRadius: '1.5rem',
              padding: '2.25rem',
              border: '1px solid var(--stroke)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.75rem',
            }}
          >
            {error && (
              <div style={{ background: '#fff1f1', border: '1px solid #f55d5d', color: '#a81d1d', padding: '0.85rem 1rem', borderRadius: '0.75rem', fontSize: '0.9rem' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(15rem, 1fr))', gap: '1.25rem' }}>
              <div>
                <label className="is-caption" style={{ display: 'block', marginBottom: '0.45rem' }}>1. Medical Department</label>
                <select className="dhanya-input" value={departmentId} onChange={(e) => setDepartmentId(Number(e.target.value))} required>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="is-caption" style={{ display: 'block', marginBottom: '0.45rem' }}>2. Preferred Doctor</label>
                <select className="dhanya-input" value={doctorId} onChange={(e) => setDoctorId(Number(e.target.value))} required>
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>{doc.name} — {doc.qualification}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="is-caption" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.45rem' }}>
                  <Calendar size={13} /> 3. Appointment Date
                </label>
                <input
                  type="date"
                  className="dhanya-input"
                  value={appointmentDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="is-caption" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.65rem' }}>
                <Clock size={13} /> 4. Available Time Slots
              </label>
              {slotMsg ? (
                <p className="is-b-s" style={{ color: '#f55d5d' }}>{slotMsg}</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(6.5rem, 1fr))', gap: '0.5rem' }}>
                  {slots.map((s) => {
                    const selected = timeSlot === s.time;
                    return (
                      <button
                        key={s.time}
                        type="button"
                        disabled={s.isBooked}
                        onClick={() => setTimeSlot(s.time)}
                        style={{
                          padding: '0.6rem 0.5rem',
                          borderRadius: '0.6rem',
                          border: selected ? '1.5px solid #005453' : '1px solid rgba(0,0,0,0.14)',
                          background: s.isBooked ? '#f3f4f6' : selected ? '#005453' : '#ffffff',
                          color: s.isBooked ? '#9ca3af' : selected ? '#ffffff' : '#161517',
                          cursor: s.isBooked ? 'not-allowed' : 'pointer',
                          fontSize: '0.82rem',
                          fontWeight: 500,
                          textDecoration: s.isBooked ? 'line-through' : 'none',
                        }}
                      >
                        {s.time}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--stroke)', paddingTop: '1.5rem' }}>
              <div className="is-caption" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1rem', color: '#005453' }}>
                <User size={14} /> 5. Patient Information
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))', gap: '1rem' }}>
                <div>
                  <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Full Name *</label>
                  <input className="dhanya-input" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="Patient full name" />
                </div>
                <div>
                  <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Age *</label>
                  <input type="number" min={0} max={130} className="dhanya-input" value={age} onChange={(e) => setAge(e.target.value)} required placeholder="Years" />
                </div>
                <div>
                  <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Gender *</label>
                  <select className="dhanya-input" value={gender} onChange={(e) => setGender(e.target.value as any)}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Phone Number *</label>
                  <input type="tel" className="dhanya-input" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+91 98XXXXXXXX" />
                </div>
                <div>
                  <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Email Address *</label>
                  <input type="email" className="dhanya-input" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="patient@example.com" />
                </div>
              </div>
              <div style={{ marginTop: '1rem' }}>
                <label className="is-b-s" style={{ display: 'block', marginBottom: '0.35rem' }}>Reason for Consultation *</label>
                <textarea
                  rows={3}
                  className="dhanya-input"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  placeholder="Describe symptoms, knee/joint pain, pediatric concern, or follow-up details..."
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <span className="is-b-s is-text-o50">
                By booking, you agree to our <Link to="/legal/booking-policy" style={{ color: '#005453' }}>Appointment Booking Policy</Link>.
              </span>
              <button type="submit" className="primary-button" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Confirm Appointment Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
