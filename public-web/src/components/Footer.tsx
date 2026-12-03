import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { UnicornShaderCanvas } from './UnicornShaderCanvas';

export function Footer() {
  return (
    <footer
      data-nav-theme="dark"
      style={{
        position: 'relative',
        backgroundColor: '#004847',
        color: '#ffffff',
        padding: '5rem 0 2.5rem',
        overflow: 'hidden',
      }}
    >
      <UnicornShaderCanvas variant="glass" />
      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(15rem, 1fr))',
            gap: '2.5rem',
            paddingBottom: '3.5rem',
            borderBottom: '1px solid rgba(255,255,255,0.16)',
          }}
        >
          <div>
            <div className="is-t-l" style={{ marginBottom: '0.75rem' }}>Dhanya Medical Centre</div>
            <p className="is-b-m" style={{ opacity: 0.78, maxWidth: '22rem' }}>
              Precision-led Orthopedics, Joint Care, Pediatrics, General Medicine, and Diagnostics in Velapadi, Vellore.
            </p>
            <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', opacity: 0.88 }}>
              <span style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                No. 19, Pillaiyar Koil Street, Velapadi, RV Nagar, Vellore, Tamil Nadu 632001
              </span>
              <span style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Phone size={16} /> +91 98943 99326 / +91 73831 25104
              </span>
              <span style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Mail size={16} /> dhanyamedicalcentre@gmail.com
              </span>
              <span style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Clock size={16} /> Mon – Sat: 8:00 AM – 8:00 PM
              </span>
            </div>
          </div>

          <div>
            <div className="is-caption" style={{ opacity: 0.6, marginBottom: '1rem' }}>Hospital &amp; Care</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <Link to="/about" style={{ color: '#fff', textDecoration: 'none' }}>About Us</Link>
              <Link to="/departments" style={{ color: '#fff', textDecoration: 'none' }}>Departments &amp; Specialities</Link>
              <Link to="/doctors" style={{ color: '#fff', textDecoration: 'none' }}>Doctors &amp; Medical Team</Link>
              <Link to="/facilities" style={{ color: '#fff', textDecoration: 'none' }}>Facilities &amp; Gallery</Link>
              <Link to="/emergency" style={{ color: '#c6eceb', textDecoration: 'none' }}>Emergency Services</Link>
              <Link to="/testimonials" style={{ color: '#fff', textDecoration: 'none' }}>Patient Testimonials</Link>
            </div>
          </div>

          <div>
            <div className="is-caption" style={{ opacity: 0.6, marginBottom: '1rem' }}>Patient Services</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <Link to="/book-appointment" style={{ color: '#c6eceb', textDecoration: 'none', fontWeight: 500 }}>Book an Appointment</Link>
              <Link to="/track-appointment" style={{ color: '#fff', textDecoration: 'none' }}>Check Appointment Status</Link>
              <Link to="/patient-portal" style={{ color: '#fff', textDecoration: 'none' }}>Patient Portal Login</Link>
              <Link to="/contact" style={{ color: '#fff', textDecoration: 'none' }}>Contact &amp; Directions</Link>
            </div>
          </div>

          <div>
            <div className="is-caption" style={{ opacity: 0.6, marginBottom: '1rem' }}>Legal &amp; Policies</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <Link to="/legal/terms" style={{ color: '#fff', textDecoration: 'none', opacity: 0.85 }}>Terms &amp; Conditions</Link>
              <Link to="/legal/privacy" style={{ color: '#fff', textDecoration: 'none', opacity: 0.85 }}>Privacy Policy</Link>
              <Link to="/legal/cookies" style={{ color: '#fff', textDecoration: 'none', opacity: 0.85 }}>Cookie Policy</Link>
              <Link to="/legal/booking-policy" style={{ color: '#fff', textDecoration: 'none', opacity: 0.85 }}>Appointment Booking Policy</Link>
              <Link to="/legal/cancellation-policy" style={{ color: '#fff', textDecoration: 'none', opacity: 0.85 }}>Cancellation &amp; Rescheduling</Link>
              <Link to="/legal/data-protection" style={{ color: '#fff', textDecoration: 'none', opacity: 0.85 }}>Patient Data Protection (DPDP)</Link>
              <Link to="/legal/disclaimer" style={{ color: '#fff', textDecoration: 'none', opacity: 0.85 }}>Website &amp; Medical Disclaimer</Link>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            paddingTop: '1.75rem',
            fontSize: '0.85rem',
            opacity: 0.72,
          }}
        >
          <div>© {new Date().getFullYear()} Dhanya Medical Centre, Velapadi, Vellore. All rights reserved.</div>
          <div>Near Pillayar Kovil · Tamil Nadu 632001</div>
        </div>
      </div>
    </footer>
  );
}
