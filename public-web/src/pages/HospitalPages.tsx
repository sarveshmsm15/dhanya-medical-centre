import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Building2, Clock, Mail, MapPin, Phone, Star, Stethoscope } from 'lucide-react';
import { apiFetch } from '../lib/api';

export function AboutPage() {
  const [info, setInfo] = useState<any>(null);
  useEffect(() => {
    apiFetch<any>('/public/hospital').then((d) => setInfo(d.hospital_info)).catch(() => {});
  }, []);

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem' }}>
      <div className="container">
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">About Dhanya Medical Centre</span>
        </div>
        <h1 className="is-h-l is-text-deep-green" style={{ marginBottom: '1.5rem', maxWidth: '52rem' }}>
          Compassionate, specialized healthcare in Velapadi, Vellore.
        </h1>
        <p className="is-b-l is-text-o50" style={{ maxWidth: '48rem', marginBottom: '3rem' }}>
          Located at No. 19, Pillaiyar Koil Street (near Pillayar Kovil), Velapadi, Vellore, Dhanya Medical Centre is recognized across the region for specialized Orthopedic &amp; Joint Care, Pediatric consultations, General Medicine, and in-house Diagnostic services.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(18rem, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
          <div style={{ background: 'var(--mist)', padding: '2.25rem', borderRadius: '1.25rem' }}>
            <div className="is-caption is-text-vibrant-green" style={{ marginBottom: '0.5rem' }}>Our Vision</div>
            <p className="is-t-s is-text-deep-green" style={{ margin: 0 }}>
              {info?.vision || 'To deliver accessible, ethical, and precision-driven orthopedic, pediatric, and family healthcare for the Vellore community.'}
            </p>
          </div>
          <div style={{ background: '#005453', color: '#ffffff', padding: '2.25rem', borderRadius: '1.25rem' }}>
            <div className="is-caption" style={{ color: '#c6eceb', marginBottom: '0.5rem' }}>Our Mission</div>
            <p className="is-t-s" style={{ margin: 0 }}>
              {info?.mission || 'Combining experienced clinical judgment, modern surgical and diagnostic standards, and compassionate patient support from consultation to full recovery.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DepartmentsPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  useEffect(() => {
    apiFetch<any[]>('/public/departments').then(setDepartments).catch(() => {});
  }, []);

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', background: 'var(--mist)', minHeight: '85vh' }}>
      <div className="container">
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Clinical Units &amp; Treatments</span>
        </div>
        <h1 className="is-h-l is-text-deep-green" style={{ marginBottom: '3rem' }}>Departments &amp; Specialities</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 1fr))', gap: '1.75rem' }}>
          {departments.map((d) => (
            <div key={d.id} style={{ background: '#ffffff', borderRadius: '1.25rem', padding: '2rem', border: '1px solid var(--stroke)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
              <div>
                <div className="is-caption is-text-vibrant-green" style={{ marginBottom: '0.4rem' }}>{d.subtitle}</div>
                <h2 className="is-t-l is-text-deep-green" style={{ margin: '0 0 0.75rem' }}>{d.name}</h2>
                <p className="is-b-m is-text-o50">{d.description}</p>
                <ul style={{ paddingLeft: '1.2rem', margin: '1rem 0 0', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {d.services?.map((s: string) => (
                    <li key={s} className="is-b-s">{s}</li>
                  ))}
                </ul>
              </div>
              <Link to={`/book-appointment?department=${d.id}`} className="primary-button" style={{ alignSelf: 'flex-start' }}>
                <span>Book in {d.name.split('&')[0]}</span>
                <span className="button_icon is-right"><ArrowRight size={15} /></span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DoctorsPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  useEffect(() => {
    apiFetch<any[]>('/public/doctors').then(setDoctors).catch(() => {});
  }, []);

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', background: 'var(--mist)', minHeight: '85vh' }}>
      <div className="container">
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Medical Specialists</span>
        </div>
        <h1 className="is-h-l is-text-deep-green" style={{ marginBottom: '3rem' }}>Doctors &amp; Medical Team</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(19rem, 1fr))', gap: '1.75rem' }}>
          {doctors.map((doc) => (
            <div key={doc.id} style={{ background: '#ffffff', borderRadius: '1.25rem', padding: '2rem', border: '1px solid var(--stroke)' }}>
              <div className="team-m_visual">
                <div className="team-m_square">
                  <div className="team-m_square_inner">
                    <Stethoscope size={50} color="#c6eceb" />
                  </div>
                </div>
              </div>
              <h2 className="is-t-m is-text-deep-green" style={{ margin: '0 0 0.25rem' }}>{doc.name}</h2>
              <div className="is-b-s" style={{ color: 'var(--vibrant-green)', marginBottom: '0.5rem' }}>{doc.qualification}</div>
              <div className="is-caption is-text-o50" style={{ marginBottom: '0.85rem' }}>{doc.department_name}</div>
              <p className="is-b-s is-text-o50" style={{ fontWeight: 400, marginBottom: '1rem' }}>{doc.bio}</p>
              <div className="is-b-s" style={{ marginBottom: '1.25rem' }}>
                <strong>Schedule:</strong> {doc.consultation_days?.join(', ')} ({doc.start_time} – {doc.end_time})
              </div>
              <Link to={`/book-appointment?department=${doc.department_id}&doctor=${doc.id}`} className="primary-button">
                <span>Book Appointment</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FacilitiesPage() {
  const [gallery, setGallery] = useState<any[]>([]);
  useEffect(() => {
    apiFetch<any>('/public/hospital').then((d) => setGallery(d.gallery || [])).catch(() => {});
  }, []);

  const facilities = [
    ['Orthopedic Procedure & Joint Care Suite', 'Equipped for knee replacement follow-up, arthroscopy, fracture casting, and joint mobility care.'],
    ['Pediatric & Family Consultation Rooms', 'Child-friendly outpatient rooms designed for comfortable family and infant consultations.'],
    ['Clinical Pathology & Diagnostics', 'In-house sample collection and routine blood/diagnostic panels for fast turnaround.'],
    ['Accessible Velapadi Location', 'Clean, well-maintained premises near Pillayar Kovil with convenient local road access.'],
  ];

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem' }}>
      <div className="container">
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Infrastructure &amp; Gallery</span>
        </div>
        <h1 className="is-h-l is-text-deep-green" style={{ marginBottom: '2.5rem' }}>Hospital Facilities &amp; Gallery</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(18rem, 1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
          {facilities.map(([title, desc]) => (
            <div key={title} style={{ background: 'var(--mist)', borderRadius: '1.25rem', padding: '2rem' }}>
              <Building2 size={24} color="#005453" style={{ marginBottom: '0.85rem' }} />
              <h2 className="is-t-s is-text-deep-green" style={{ margin: '0 0 0.5rem' }}>{title}</h2>
              <p className="is-b-m is-text-o50" style={{ margin: 0 }}>{desc}</p>
            </div>
          ))}
        </div>

        <h2 className="is-h-m is-text-deep-green" style={{ marginBottom: '1.5rem' }}>Hospital Gallery</h2>
        {gallery.length === 0 ? (
          <div style={{ background: '#f8fbfb', border: '1px dashed rgba(0,84,83,0.28)', borderRadius: '1.25rem', padding: '3rem', textAlign: 'center' }}>
            <p className="is-b-l is-text-o50" style={{ margin: 0 }}>
              Verified hospital photographs can be uploaded directly from the Hospital Admin Dashboard Gallery Manager.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(17rem, 1fr))', gap: '1.5rem' }}>
            {gallery.map((img) => (
              <div key={img.id} style={{ borderRadius: '1rem', overflow: 'hidden', border: '1px solid var(--stroke)', background: '#fff' }}>
                <img src={img.image_url} alt={img.title} style={{ width: '100%', height: '14rem', objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: '1rem' }}>
                  <div className="is-caption is-text-vibrant-green">{img.category}</div>
                  <div className="is-b-m" style={{ fontWeight: 500 }}>{img.title}</div>
                  {img.caption && <div className="is-b-s is-text-o50">{img.caption}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function EmergencyPage() {
  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', background: '#fff5f5', minHeight: '80vh' }}>
      <div className="container" style={{ maxWidth: '52rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#c82333', marginBottom: '1rem' }}>
          <AlertCircle size={20} />
          <span className="is-caption">Urgent Care &amp; Orthopedic Triage</span>
        </div>
        <h1 className="is-h-l" style={{ color: '#7f1d1d', marginBottom: '1.25rem' }}>Emergency Services</h1>
        <p className="is-b-l" style={{ marginBottom: '2rem', color: '#450a0a' }}>
          For acute orthopedic trauma, fractures, severe joint injuries, or urgent pediatric/medical evaluation in Vellore, contact our triage line immediately before arriving.
        </p>
        <div style={{ background: '#ffffff', border: '1px solid #fecaca', borderRadius: '1.25rem', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="is-t-m" style={{ color: '#991b1b' }}>Emergency Hotline: +91 98943 99326</div>
          <div className="is-b-m">Secondary Contact: +91 73831 25104</div>
          <div className="is-b-m">Location: No. 19, Pillaiyar Koil Street, Velapadi, Vellore, Tamil Nadu 632001</div>
          <a href="tel:+919894399326" className="primary-button" style={{ background: '#dc2626', alignSelf: 'flex-start' }}>
            <Phone size={15} /> Call Emergency Desk Now
          </a>
        </div>
      </div>
    </div>
  );
}

export function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  useEffect(() => {
    apiFetch<any>('/public/hospital').then((d) => setTestimonials(d.testimonials || [])).catch(() => {});
  }, []);

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', background: 'var(--mist)', minHeight: '80vh' }}>
      <div className="container">
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Verified Patient Feedback</span>
        </div>
        <h1 className="is-h-l is-text-deep-green" style={{ marginBottom: '2.5rem' }}>Patient Testimonials</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(18rem, 1fr))', gap: '1.5rem' }}>
          {testimonials.map((t) => (
            <div key={t.id} style={{ background: '#fff', borderRadius: '1.25rem', padding: '2rem', border: '1px solid var(--stroke)' }}>
              <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem', color: '#005453' }}>
                {Array.from({ length: t.rating || 5 }).map((_, i) => <Star key={i} size={16} fill="#005453" />)}
              </div>
              <p className="is-b-l" style={{ marginBottom: '1.25rem' }}>“{t.quote}”</p>
              <div className="is-b-s is-text-deep-green">{t.patient}</div>
              <div className="is-caption is-text-o50">{t.department}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiFetch<{ message: string }>('/public/contact', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, subject, message }),
    });
    setStatusMsg(res.message);
    setName(''); setEmail(''); setPhone(''); setSubject(''); setMessage('');
  };

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', background: 'var(--mist)' }}>
      <div className="container">
        <div className="eyebrow-wrappper">
          <div className="eyebrow_dot" />
          <span className="is-caption is-text-deep-green">Velapadi, Vellore</span>
        </div>
        <h1 className="is-h-l is-text-deep-green" style={{ marginBottom: '2.5rem' }}>Contact Dhanya Medical Centre</h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 1fr))', gap: '2rem' }}>
          <div style={{ background: '#005453', color: '#fff', borderRadius: '1.5rem', padding: '2.25rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 className="is-t-l" style={{ margin: 0 }}>Hospital Address &amp; Timings</h2>
            <div style={{ display: 'flex', gap: '0.65rem' }}><MapPin size={18} /> No. 19, Pillaiyar Koil Street (Near Pillayar Kovil), Velapadi, RV Nagar, Vellore, Tamil Nadu 632001</div>
            <div style={{ display: 'flex', gap: '0.65rem' }}><Phone size={18} /> +91 98943 99326 / +91 73831 25104</div>
            <div style={{ display: 'flex', gap: '0.65rem' }}><Mail size={18} /> dhanyamedicalcentre@gmail.com</div>
            <div style={{ display: 'flex', gap: '0.65rem' }}><Clock size={18} /> Mon – Sat: 8:00 AM – 8:00 PM | Sun: Emergency Only</div>

            <iframe
              title="Dhanya Medical Centre Vellore Map"
              src="https://maps.google.com/maps?q=19%20Pillaiyar%20Koil%20Street%20Velapadi%20Vellore%20632001&t=&z=15&ie=UTF8&iwloc=&output=embed"
              style={{ width: '100%', height: '14rem', border: 0, borderRadius: '0.9rem', marginTop: '0.5rem' }}
              loading="lazy"
            />
          </div>

          <form onSubmit={handleSubmit} style={{ background: '#ffffff', borderRadius: '1.5rem', padding: '2.25rem', border: '1px solid var(--stroke)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2 className="is-t-l is-text-deep-green" style={{ margin: 0 }}>Send an Inquiry</h2>
            {statusMsg && <div style={{ background: '#e6efef', color: '#005453', padding: '0.85rem 1rem', borderRadius: '0.75rem' }}>{statusMsg}</div>}
            <input className="dhanya-input" placeholder="Your Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input type="email" className="dhanya-input" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className="dhanya-input" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            <input className="dhanya-input" placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
            <textarea rows={4} className="dhanya-input" placeholder="How can we help you?" value={message} onChange={(e) => setMessage(e.target.value)} required />
            <button type="submit" className="primary-button" style={{ alignSelf: 'flex-start' }}>Send Message</button>
          </form>
        </div>
      </div>
    </div>
  );
}
