import { useEffect, useState } from 'react';
import {
  Activity,
  Bell,
  Building2,
  CalendarCheck,
  Download,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Shield,
  Stethoscope,
  Users,
} from 'lucide-react';
import { adminFetch } from './lib/api';
import './styles/admin.css';

type TabKey = 'overview' | 'appointments' | 'patients' | 'doctors' | 'departments' | 'content' | 'reports' | 'security';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tab, setTab] = useState<TabKey>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [apptFilter, setApptFilter] = useState('ALL');
  const [apptSearch, setApptSearch] = useState('');
  const [editingAppt, setEditingAppt] = useState<any>(null);
  const [apptHistory, setApptHistory] = useState<any[]>([]);

  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [reminderPatient, setReminderPatient] = useState<any>(null);
  const [reminderText, setReminderText] = useState('');
  const [doctors, setDoctors] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [content, setContent] = useState<any>({});
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [staffUsers, setStaffUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any>(null);
  const [reportRange, setReportRange] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  // New Doctor Form
  const [newDoc, setNewDoc] = useState({
    departmentId: 1,
    name: '',
    qualification: '',
    specialization: '',
    experienceYears: 5,
    startTime: '09:00',
    endTime: '18:00',
    slotDurationMins: 20,
  });

  // New Department Form
  const [newDept, setNewDept] = useState({ name: '', subtitle: '', description: '', isEmergencyCapable: false });

  // New Staff User Form
  const [newStaff, setNewStaff] = useState({ fullName: '', email: '', password: '', role: 'ADMIN' });

  // Gallery upload
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCategory, setGalleryCategory] = useState('Facility');

  const loadAll = async () => {
    try {
      const [ov, appts, docs, deps] = await Promise.all([
        adminFetch<any>('/admin/overview'),
        adminFetch<any[]>('/admin/appointments'),
        adminFetch<any[]>('/admin/doctors'),
        adminFetch<any[]>('/admin/departments'),
      ]);
      setOverview(ov);
      setAppointments(appts);
      setDoctors(docs);
      setDepartments(deps);
      if (deps.length > 0) setNewDoc((d) => ({ ...d, departmentId: deps[0].id }));
    } catch {
      // handled per tab
    }
  };

  useEffect(() => {
    adminFetch<{ user: any }>('/auth/me')
      .then((res) => {
        if (res.user && res.user.role !== 'PATIENT') {
          setUser(res.user);
          loadAll();
        }
      })
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    if (tab === 'patients') adminFetch<any[]>('/admin/patients').then(setPatients);
    if (tab === 'content') {
      adminFetch<any>('/admin/content').then(setContent);
      adminFetch<any[]>('/admin/gallery').then(setGallery);
    }
    if (tab === 'reports') adminFetch<any>(`/admin/reports?range=${reportRange}`).then(setReports);
    if (tab === 'security') {
      adminFetch<any[]>('/admin/audit-logs').then(setAuditLogs);
      if (user.role === 'SUPER_ADMIN') adminFetch<any[]>('/admin/users').then(setStaffUsers);
    }
  }, [tab, user, reportRange]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await adminFetch<{ user: any; token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, portal: 'admin' }),
      });
      localStorage.setItem('dhanya_admin_token', res.token);
      setUser(res.user);
      loadAll();
    } catch (err: any) {
      setLoginError(err.message || 'Invalid admin credentials');
    }
  };

  const handleLogout = async () => {
    await adminFetch('/auth/logout', { method: 'POST' });
    localStorage.removeItem('dhanya_admin_token');
    setUser(null);
  };

  const updateApptStatus = async (id: number, payload: any) => {
    await adminFetch(`/admin/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    setEditingAppt(null);
    loadAll();
  };

  const openApptDetails = async (appt: any) => {
    setEditingAppt({ ...appt });
    const hist = await adminFetch<any[]>(`/admin/appointments/${appt.id}/history`);
    setApptHistory(hist);
  };

  const sendReminder = async (id: number) => {
    await adminFetch(`/admin/appointments/${id}/remind`, { method: 'POST' });
    alert('Reminder notification queued/sent to patient.');
  };

  const openWhatsApp = (phone: string, text: string) => {
    const digits = phone.replace(/\D/g, '');
    const intl = digits.length === 10 ? `91${digits}` : digits;
    window.open(`https://wa.me/${intl}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const openPatientCheckupReminder = (patient: any) => {
    setReminderPatient(patient);
    setReminderText(
      `Hello ${patient.full_name}, this is Dhanya Medical Centre (Velapadi, Vellore). It is a good time to check your body and book your routine health & orthopedic/wellness appointment. Book online or call +91 98943 99326.`
    );
  };

  const submitPatientReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderPatient) return;
    await adminFetch(`/admin/patients/${reminderPatient.id}/remind`, {
      method: 'POST',
      body: JSON.stringify({ message: reminderText }),
    });
    openWhatsApp(reminderPatient.phone, reminderText);
    setReminderPatient(null);
  };

  const createDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch('/admin/doctors', {
      method: 'POST',
      body: JSON.stringify({
        ...newDoc,
        consultationDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        isAvailable: true,
      }),
    });
    setNewDoc({ ...newDoc, name: '', qualification: '', specialization: '' });
    loadAll();
  };

  const toggleDoctorAvail = async (doc: any) => {
    await adminFetch(`/admin/doctors/${doc.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isAvailable: !doc.is_available }),
    });
    loadAll();
  };

  const createDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch('/admin/departments', {
      method: 'POST',
      body: JSON.stringify(newDept),
    });
    setNewDept({ name: '', subtitle: '', description: '', isEmergencyCapable: false });
    loadAll();
  };

  const saveContentKey = async (key: string, value: any) => {
    await adminFetch(`/admin/content/${key}`, {
      method: 'PUT',
      body: JSON.stringify(value),
    });
    alert('Content updated successfully.');
  };

  const uploadGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryFile) return;
    const fd = new FormData();
    fd.append('image', galleryFile);
    fd.append('title', galleryTitle || 'Hospital Photo');
    fd.append('category', galleryCategory);
    await adminFetch('/admin/gallery', { method: 'POST', body: fd });
    setGalleryFile(null);
    setGalleryTitle('');
    adminFetch<any[]>('/admin/gallery').then(setGallery);
  };

  const createStaffUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch('/admin/users', { method: 'POST', body: JSON.stringify(newStaff) });
    setNewStaff({ fullName: '', email: '', password: '', role: 'ADMIN' });
    adminFetch<any[]>('/admin/users').then(setStaffUsers);
  };

  const downloadProtected = async (url: string, filename: string) => {
    const token = localStorage.getItem('dhanya_admin_token');
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'include',
    });
    const blob = await res.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  if (authLoading) {
    return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading Admin Console...</div>;
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <form onSubmit={handleLogin} className="admin-card" style={{ width: '100%', maxWidth: '26rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#005453', fontWeight: 700, fontSize: '1.1rem' }}>
            <Shield size={22} /> Dhanya Medical Centre — Admin
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', opacity: 0.65 }}>
            Authorized hospital staff and administrators only.
          </p>
          <input type="email" className="admin-input" placeholder="Staff Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" className="admin-input" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {loginError && <div style={{ color: '#dc2626', fontSize: '0.85rem' }}>{loginError}</div>}
          <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>Sign In to Admin Console</button>
        </form>
      </div>
    );
  }

  const filteredAppointments = appointments.filter((a) => {
    const matchStatus = apptFilter === 'ALL' || a.status === apptFilter;
    const q = apptSearch.toLowerCase();
    const matchQ =
      !q ||
      a.booking_ref.toLowerCase().includes(q) ||
      a.patient_name.toLowerCase().includes(q) ||
      a.patient_phone.includes(q);
    return matchStatus && matchQ;
  });

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <div style={{ padding: '0.5rem 0.75rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.14)', marginBottom: '1rem' }}>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>DHANYA ADMIN</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.72 }}>Velapadi, Vellore</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {[
              ['overview', 'Overview', LayoutDashboard],
              ['appointments', 'Appointments', CalendarCheck],
              ['patients', 'Patients', Users],
              ['doctors', 'Doctors', Stethoscope],
              ['departments', 'Departments', Building2],
              ['content', 'Content & Gallery', ImageIcon],
              ['reports', 'Reports & Export', FileText],
              ['security', 'Audit & Security', Shield],
            ].map(([key, label, Icon]: any) => (
              <button
                key={key}
                type="button"
                className={`admin-nav-btn ${tab === key ? 'is-active' : ''}`}
                onClick={() => setTab(key)}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: '1rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{user.full_name}</div>
          <div style={{ fontSize: '0.72rem', opacity: 0.7, marginBottom: '0.75rem' }}>{user.role}</div>
          <button type="button" className="admin-nav-btn" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {tab === 'overview' && overview && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h1 style={{ margin: 0, color: '#005453' }}>Hospital Dashboard Overview</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))', gap: '1rem' }}>
              {[
                ['Total Appointments', overview.appointments.total || 0],
                ['Pending Requests', overview.appointments.pending || 0],
                ['Approved', overview.appointments.approved || 0],
                ['Rejected', overview.appointments.rejected || 0],
                ['Completed', overview.appointments.completed || 0],
                ["Today's Visits", overview.appointments.today || 0],
                ['Upcoming', overview.appointments.upcoming || 0],
                ['Total Patients', overview.patients || 0],
              ].map(([label, val]) => (
                <div key={String(label)} className="admin-card">
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.6 }}>{label}</div>
                  <div style={{ fontSize: '1.85rem', fontWeight: 700, color: '#005453', marginTop: '0.35rem' }}>{val}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 1fr))', gap: '1.5rem' }}>
              <div className="admin-card">
                <h2 style={{ marginTop: 0, fontSize: '1.05rem', color: '#005453', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Activity size={18} /> Department-wise Appointments
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {overview.byDepartment?.map((d: any) => (
                    <div key={d.department}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                        <span>{d.department}</span>
                        <strong>{d.count}</strong>
                      </div>
                      <div style={{ height: 8, background: '#e6efef', borderRadius: 999, overflow: 'hidden' }}>
                        <div style={{ width: `${Math.min(100, (d.count || 0) * 15)}%`, height: '100%', background: '#005453' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card">
                <h2 style={{ marginTop: 0, fontSize: '1.05rem', color: '#005453', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Bell size={18} /> Recent Admin Notifications
                </h2>
                {overview.recentNotifications?.length === 0 ? (
                  <p style={{ opacity: 0.6, fontSize: '0.88rem' }}>No notifications yet.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {overview.recentNotifications?.map((n: any) => (
                      <div key={n.id} style={{ borderBottom: '1px solid var(--stroke)', paddingBottom: '0.5rem', fontSize: '0.85rem' }}>
                        <strong>{n.subject}</strong>
                        <div style={{ opacity: 0.7 }}>{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'appointments' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <h1 style={{ margin: 0, color: '#005453' }}>Appointment Management</h1>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <input
                  className="admin-input"
                  style={{ width: '16rem' }}
                  placeholder="Search ref, patient, phone..."
                  value={apptSearch}
                  onChange={(e) => setApptSearch(e.target.value)}
                />
                <select className="admin-input" style={{ width: '11rem' }} value={apptFilter} onChange={(e) => setApptFilter(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="RESCHEDULED">Rescheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            <div className="admin-card" style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Patient</th>
                    <th>Department / Doctor</th>
                    <th>Schedule</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAppointments.map((a) => (
                    <tr key={a.id}>
                      <td><strong>{a.booking_ref}</strong></td>
                      <td>
                        <div>{a.patient_name} ({a.patient_age}/{a.patient_gender})</div>
                        <div style={{ fontSize: '0.78rem', opacity: 0.65 }}>{a.patient_phone}</div>
                      </td>
                      <td>
                        <div>{a.doctor_name}</div>
                        <div style={{ fontSize: '0.78rem', opacity: 0.65 }}>{a.department_name}</div>
                      </td>
                      <td>{a.appointment_date} · {a.time_slot}</td>
                      <td><strong>{a.status}</strong></td>
                      <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button type="button" className="btn-soft" onClick={() => updateApptStatus(a.id, { status: 'APPROVED' })}>Approve</button>
                        <button type="button" className="btn-danger" onClick={() => updateApptStatus(a.id, { status: 'REJECTED' })}>Reject</button>
                        <button type="button" className="btn-soft" onClick={() => openApptDetails(a)}>Manage / Reschedule</button>
                        <button type="button" className="btn-soft" onClick={() => sendReminder(a.id)}>Remind</button>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() =>
                            openWhatsApp(
                              a.patient_phone,
                              `Hello ${a.patient_name}, update from Dhanya Medical Centre (Velapadi, Vellore):\n• Booking Ref: ${a.booking_ref}\n• Status: ${a.status}\n• Doctor: ${a.doctor_name}\n• Date: ${a.appointment_date}\n• Time Slot: ${a.time_slot}\n\nAddress: No. 19, Pillaiyar Koil St, Velapadi, Vellore 632001.`
                            )
                          }
                        >
                          WhatsApp
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {editingAppt && (
              <div className="admin-card" style={{ border: '2px solid #005453' }}>
                <h2 style={{ marginTop: 0, color: '#005453' }}>Manage Appointment: {editingAppt.booking_ref}</h2>
                <p style={{ fontSize: '0.9rem' }}><strong>Reason:</strong> {editingAppt.reason}</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem' }}>Status</label>
                    <select className="admin-input" value={editingAppt.status} onChange={(e) => setEditingAppt({ ...editingAppt, status: e.target.value })}>
                      {['PENDING', 'APPROVED', 'RESCHEDULED', 'COMPLETED', 'REJECTED', 'CANCELLED'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem' }}>Date</label>
                    <input type="date" className="admin-input" value={editingAppt.appointment_date} onChange={(e) => setEditingAppt({ ...editingAppt, appointment_date: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem' }}>Time Slot</label>
                    <input className="admin-input" value={editingAppt.time_slot} onChange={(e) => setEditingAppt({ ...editingAppt, time_slot: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem' }}>Assign Doctor</label>
                    <select className="admin-input" value={editingAppt.doctor_id} onChange={(e) => setEditingAppt({ ...editingAppt, doctor_id: Number(e.target.value) })}>
                      {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>
                <textarea
                  rows={2}
                  className="admin-input"
                  placeholder="Internal administrative notes..."
                  value={editingAppt.admin_notes || ''}
                  onChange={(e) => setEditingAppt({ ...editingAppt, admin_notes: e.target.value })}
                  style={{ marginBottom: '1rem' }}
                />
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() =>
                      updateApptStatus(editingAppt.id, {
                        status: editingAppt.status,
                        appointmentDate: editingAppt.appointment_date,
                        timeSlot: editingAppt.time_slot,
                        doctorId: editingAppt.doctor_id,
                        adminNotes: editingAppt.admin_notes || '',
                      })
                    }
                  >
                    Save Changes &amp; Notify Patient
                  </button>
                  <button type="button" className="btn-soft" onClick={() => setEditingAppt(null)}>Close</button>
                </div>
                <div style={{ fontSize: '0.82rem', opacity: 0.75 }}>
                  <strong>History:</strong>
                  {apptHistory.map((h) => (
                    <div key={h.id}>• {h.new_status} — {h.note} ({h.created_at})</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'patients' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h1 style={{ margin: 0, color: '#005453' }}>Patient Records</h1>
            <div className="admin-card">
              <table className="admin-table">
                <thead>
                  <tr><th>Name</th><th>Age / Gender</th><th>Phone</th><th>Email</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.full_name}</strong></td>
                      <td>{p.age} / {p.gender}</td>
                      <td>{p.phone}</td>
                      <td>{p.email}</td>
                      <td style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-soft"
                          onClick={() => adminFetch(`/admin/patients/${p.id}`).then(setSelectedPatient)}
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => openPatientCheckupReminder(p)}
                        >
                          Send Checkup Reminder
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {reminderPatient && (
              <form onSubmit={submitPatientReminder} className="admin-card" style={{ border: '2px solid #16aba9' }}>
                <h2 style={{ marginTop: 0, color: '#005453' }}>
                  Send Body Checkup &amp; Appointment Reminder — {reminderPatient.full_name}
                </h2>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                  <button
                    type="button"
                    className="btn-soft"
                    onClick={() =>
                      setReminderText(
                        `Hello ${reminderPatient.full_name}, it is time to check your body and book your routine wellness & lab screening at Dhanya Medical Centre, Velapadi, Vellore. Call +91 98943 99326.`
                      )
                    }
                  >
                    Body &amp; Wellness Checkup
                  </button>
                  <button
                    type="button"
                    className="btn-soft"
                    onClick={() =>
                      setReminderText(
                        `Hello ${reminderPatient.full_name}, friendly reminder for your Orthopedic & Joint Care follow-up at Dhanya Medical Centre, Vellore. Book your slot anytime or call +91 98943 99326.`
                      )
                    }
                  >
                    Orthopedic Follow-up
                  </button>
                </div>
                <textarea
                  rows={3}
                  className="admin-input"
                  value={reminderText}
                  onChange={(e) => setReminderText(e.target.value)}
                  required
                  style={{ marginBottom: '0.85rem' }}
                />
                <div style={{ display: 'flex', gap: '0.65rem' }}>
                  <button type="submit" className="btn-primary">Send Notification &amp; Open WhatsApp</button>
                  <button type="button" className="btn-soft" onClick={() => setReminderPatient(null)}>Cancel</button>
                </div>
              </form>
            )}
            {selectedPatient && (
              <div className="admin-card">
                <h2 style={{ marginTop: 0, color: '#005453' }}>{selectedPatient.patient.full_name} — Profile &amp; History</h2>
                <p>Phone: {selectedPatient.patient.phone} | Email: {selectedPatient.patient.email}</p>
                {selectedPatient.appointments.map((a: any) => (
                  <div key={a.id} style={{ padding: '0.5rem 0', borderTop: '1px solid var(--stroke)' }}>
                    {a.booking_ref} — {a.department_name} ({a.doctor_name}) on {a.appointment_date} [{a.status}]
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'doctors' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h1 style={{ margin: 0, color: '#005453' }}>Doctor Management</h1>
            <form onSubmit={createDoctor} className="admin-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))', gap: '0.85rem' }}>
              <select className="admin-input" value={newDoc.departmentId} onChange={(e) => setNewDoc({ ...newDoc, departmentId: Number(e.target.value) })}>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input className="admin-input" placeholder="Doctor Full Name" value={newDoc.name} onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} required />
              <input className="admin-input" placeholder="Qualification (e.g. MBBS, MS)" value={newDoc.qualification} onChange={(e) => setNewDoc({ ...newDoc, qualification: e.target.value })} required />
              <input className="admin-input" placeholder="Specialization" value={newDoc.specialization} onChange={(e) => setNewDoc({ ...newDoc, specialization: e.target.value })} required />
              <input type="time" className="admin-input" value={newDoc.startTime} onChange={(e) => setNewDoc({ ...newDoc, startTime: e.target.value })} />
              <input type="time" className="admin-input" value={newDoc.endTime} onChange={(e) => setNewDoc({ ...newDoc, endTime: e.target.value })} />
              <button type="submit" className="btn-primary">Add Doctor</button>
            </form>

            <div className="admin-card">
              <table className="admin-table">
                <thead><tr><th>Doctor</th><th>Department</th><th>Schedule</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {doctors.map((d) => (
                    <tr key={d.id}>
                      <td><strong>{d.name}</strong><div style={{ fontSize: '0.78rem', opacity: 0.65 }}>{d.qualification}</div></td>
                      <td>{d.department_name}</td>
                      <td>{d.start_time} – {d.end_time} ({d.slot_duration_mins}m)</td>
                      <td>{d.is_available ? 'Available' : 'Unavailable'}</td>
                      <td><button type="button" className="btn-soft" onClick={() => toggleDoctorAvail(d)}>Toggle Availability</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'departments' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h1 style={{ margin: 0, color: '#005453' }}>Department Management</h1>
            <form onSubmit={createDepartment} className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input className="admin-input" placeholder="Department Name" value={newDept.name} onChange={(e) => setNewDept({ ...newDept, name: e.target.value })} required />
              <input className="admin-input" placeholder="Subtitle" value={newDept.subtitle} onChange={(e) => setNewDept({ ...newDept, subtitle: e.target.value })} />
              <textarea className="admin-input" placeholder="Description" value={newDept.description} onChange={(e) => setNewDept({ ...newDept, description: e.target.value })} required />
              <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>Add Department</button>
            </form>
            <div className="admin-card">
              {departments.map((d) => (
                <div key={d.id} style={{ padding: '0.85rem 0', borderBottom: '1px solid var(--stroke)' }}>
                  <strong>{d.name}</strong> — <span style={{ opacity: 0.65 }}>{d.subtitle}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'content' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h1 style={{ margin: 0, color: '#005453' }}>Content, Emergency &amp; Gallery</h1>
            {content.emergency_banner && (
              <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Emergency Announcement Banner</h2>
                <input
                  className="admin-input"
                  value={content.emergency_banner.title}
                  onChange={(e) => setContent({ ...content, emergency_banner: { ...content.emergency_banner, title: e.target.value } })}
                />
                <input
                  className="admin-input"
                  value={content.emergency_banner.hotline}
                  onChange={(e) => setContent({ ...content, emergency_banner: { ...content.emergency_banner, hotline: e.target.value } })}
                />
                <button type="button" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => saveContentKey('emergency_banner', content.emergency_banner)}>
                  Save Emergency Banner
                </button>
              </div>
            )}

            <form onSubmit={uploadGallery} className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Upload Verified Hospital Image</h2>
              <input className="admin-input" placeholder="Image Title" value={galleryTitle} onChange={(e) => setGalleryTitle(e.target.value)} required />
              <input className="admin-input" placeholder="Category (e.g. Facility, OT, Reception)" value={galleryCategory} onChange={(e) => setGalleryCategory(e.target.value)} />
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setGalleryFile(e.target.files?.[0] || null)} required />
              <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start' }}>Upload Image</button>
            </form>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))', gap: '1rem' }}>
              {gallery.map((g) => (
                <div key={g.id} className="admin-card">
                  <img src={g.image_url} alt={g.title} style={{ width: '100%', height: '9rem', objectFit: 'cover', borderRadius: '0.5rem' }} />
                  <div style={{ marginTop: '0.5rem', fontWeight: 600 }}>{g.title}</div>
                  <button
                    type="button"
                    className="btn-danger"
                    style={{ marginTop: '0.5rem' }}
                    onClick={() => adminFetch(`/admin/gallery/${g.id}`, { method: 'DELETE' }).then(() => adminFetch<any[]>('/admin/gallery').then(setGallery))}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'reports' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <h1 style={{ margin: 0, color: '#005453' }}>Reports &amp; Exports</h1>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {(['daily', 'weekly', 'monthly'] as const).map((r) => (
                  <button key={r} type="button" className={reportRange === r ? 'btn-primary' : 'btn-soft'} onClick={() => setReportRange(r)}>
                    {r.toUpperCase()}
                  </button>
                ))}
                <button type="button" className="btn-primary" onClick={() => downloadProtected('/api/admin/reports/export', 'dhanya-appointments-report.csv')}>
                  <Download size={15} /> Export CSV
                </button>
              </div>
            </div>
            <div className="admin-card">
              <div style={{ marginBottom: '1rem' }}>Total Appointments in <strong>{reportRange}</strong> window: <strong>{reports?.count ?? 0}</strong></div>
              <table className="admin-table">
                <thead><tr><th>Ref</th><th>Date</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Status</th></tr></thead>
                <tbody>
                  {reports?.rows?.map((r: any) => (
                    <tr key={r.booking_ref}>
                      <td>{r.booking_ref}</td>
                      <td>{r.appointment_date}</td>
                      <td>{r.patient_name}</td>
                      <td>{r.doctor_name}</td>
                      <td>{r.department_name}</td>
                      <td>{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ margin: 0, color: '#005453' }}>Security, Staff &amp; Audit Logs</h1>
              {user.role === 'SUPER_ADMIN' && (
                <button type="button" className="btn-primary" onClick={() => downloadProtected('/api/admin/backup', 'dhanya-hospital-backup.json')}>
                  <Download size={15} /> Download DB Backup
                </button>
              )}
            </div>

            {user.role === 'SUPER_ADMIN' && (
              <form onSubmit={createStaffUser} className="admin-card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))', gap: '0.75rem' }}>
                <input className="admin-input" placeholder="Staff Full Name" value={newStaff.fullName} onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })} required />
                <input type="email" className="admin-input" placeholder="Staff Email" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} required />
                <input type="password" className="admin-input" placeholder="Temp Password (8+)" value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} required />
                <select className="admin-input" value={newStaff.role} onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}>
                  <option value="ADMIN">ADMIN</option>
                  <option value="DOCTOR">DOCTOR</option>
                  <option value="RECEPTIONIST">RECEPTIONIST</option>
                </select>
                <button type="submit" className="btn-primary">Create Staff Account</button>
              </form>
            )}

            {staffUsers.length > 0 && (
              <div className="admin-card">
                <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Staff &amp; User Accounts</h2>
                <table className="admin-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
                  <tbody>
                    {staffUsers.map((u) => (
                      <tr key={u.id}>
                        <td>{u.full_name}</td>
                        <td>{u.email}</td>
                        <td><strong>{u.role}</strong></td>
                        <td>{u.is_active ? 'Active' : 'Disabled'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="admin-card">
              <h2 style={{ marginTop: 0, fontSize: '1.05rem' }}>Audit Log</h2>
              <table className="admin-table">
                <thead><tr><th>Time</th><th>User</th><th>Role</th><th>Action</th><th>Resource</th></tr></thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td>{log.created_at}</td>
                      <td>{log.user_email || 'System'}</td>
                      <td>{log.user_role || '-'}</td>
                      <td><strong>{log.action}</strong></td>
                      <td>{log.resource_type} #{log.resource_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
