import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';

export function Navbar() {
  const [onLight, setOnLight] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDropdownOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const checkTheme = () => {
      if (location.pathname !== '/') {
        setOnLight(true);
        return;
      }
      const sections = document.querySelectorAll<HTMLElement>('[data-nav-theme]');
      const navY = 48;
      let currentTheme = 'dark';
      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= navY && rect.bottom >= navY) {
          currentTheme = sec.dataset.navTheme || 'dark';
        }
      });
      setOnLight(currentTheme === 'light');
    };

    checkTheme();
    window.addEventListener('scroll', checkTheme, { passive: true });
    return () => window.removeEventListener('scroll', checkTheme);
  }, [location.pathname]);

  const pillStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '2.5rem',
    padding: '0 1.05rem',
    borderRadius: '999px',
    background: onLight ? '#ffffff' : 'rgba(230, 239, 239, 0.14)',
    border: onLight ? '1px solid #e5e5e5' : '1px solid rgba(255, 255, 255, 0.22)',
    backdropFilter: onLight ? 'none' : 'blur(16px)',
    WebkitBackdropFilter: onLight ? 'none' : 'blur(16px)',
    boxShadow: onLight
      ? '0 4px 14px rgba(0, 84, 83, 0.06)'
      : 'inset -1px 1px 2px rgba(255, 255, 255, 0.2), 0 8px 20px rgba(0, 30, 30, 0.16)',
    color: 'inherit',
    textDecoration: 'none',
    fontSize: '0.82rem',
    fontWeight: 500,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
  };

  return (
    <>
      <header className={`nav_component ${onLight ? 'is-nav-on-light' : ''}`}>
        <Link to="/" className="nav_brand" aria-label="Dhanya Medical Centre Home">
          <svg width="42" height="22" viewBox="0 0 42 22" fill="none" aria-hidden="true">
            <path
              d="M21 2.8C21 1.25 19.75 0 18.2 0H2.8C1.25 0 0 1.25 0 2.8V19.2C0 20.75 1.25 22 2.8 22H18.2C19.75 22 21 20.75 21 19.2V2.8ZM10.5 18.8C6.35 18.8 3 15.4 3 11C3 6.6 6.35 3.2 10.5 3.2C14.65 3.2 18 6.6 18 11C18 15.4 14.65 18.8 10.5 18.8Z"
              fill="currentColor"
            />
            <circle cx="32.5" cy="11" r="9.5" fill="currentColor" />
          </svg>
          <div style={{ lineHeight: 1.04 }}>
            <div style={{ fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.03em' }}>DHANYA</div>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.02em' }}>MEDICAL CENTRE</div>
          </div>
        </Link>

        <div className="nav_right_cluster">
          <nav aria-label="Main navigation" className="nav_menu_pills">
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                style={{ ...pillStyle, gap: '0.35rem', fontFamily: 'inherit' }}
                aria-expanded={dropdownOpen}
              >
                <span>Hospital</span>
                <ChevronDown size={13} style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {dropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '3rem',
                    left: 0,
                    background: '#ffffff',
                    color: '#005453',
                    borderRadius: '1rem',
                    padding: '0.5rem',
                    minWidth: '13rem',
                    boxShadow: '0 16px 40px rgba(0,0,0,0.14)',
                    border: '1px solid #e5e5e5',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                    zIndex: 100,
                  }}
                >
                  <Link to="/about" className="is-b-s" style={{ padding: '0.55rem 0.85rem', borderRadius: '0.6rem', color: '#005453', textDecoration: 'none' }}>About Us</Link>
                  <Link to="/facilities" className="is-b-s" style={{ padding: '0.55rem 0.85rem', borderRadius: '0.6rem', color: '#005453', textDecoration: 'none' }}>Facilities &amp; Gallery</Link>
                  <Link to="/emergency" className="is-b-s" style={{ padding: '0.55rem 0.85rem', borderRadius: '0.6rem', color: '#f55d5d', textDecoration: 'none' }}>Emergency Care</Link>
                  <Link to="/testimonials" className="is-b-s" style={{ padding: '0.55rem 0.85rem', borderRadius: '0.6rem', color: '#005453', textDecoration: 'none' }}>Testimonials</Link>
                </div>
              )}
            </div>

            <Link to="/departments" style={pillStyle}>Departments</Link>
            <Link to="/doctors" style={pillStyle}>Doctors</Link>
            <Link to="/track-appointment" style={pillStyle}>Track</Link>
            <Link to="/contact" style={pillStyle}>Contact</Link>
          </nav>

          <Link to="/book-appointment" className="coral-button">
            Book Now
          </Link>

          <button
            type="button"
            aria-label="Toggle mobile menu"
            onClick={() => setMobileOpen((v) => !v)}
            style={{
              display: 'none',
              background: 'rgba(255,255,255,0.18)',
              border: '1px solid currentColor',
              borderRadius: '999px',
              padding: '0.5rem',
              color: 'inherit',
              cursor: 'pointer',
            }}
            className="mobile-menu-toggle"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <style>{`
        .nav_menu_pills {
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }
        @media (max-width: 991px) {
          .nav_menu_pills { display: none !important; }
          .mobile-menu-toggle { display: inline-flex !important; }
        }
      `}</style>

      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 85,
            background: '#005453',
            color: '#ffffff',
            padding: '5.5rem 1.5rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            overflowY: 'auto',
          }}
        >
          {[
            ['Home', '/'],
            ['About Us', '/about'],
            ['Departments & Specialities', '/departments'],
            ['Doctors & Medical Team', '/doctors'],
            ['Facilities & Gallery', '/facilities'],
            ['Emergency Services', '/emergency'],
            ['Patient Testimonials', '/testimonials'],
            ['Track Appointment Status', '/track-appointment'],
            ['Patient Portal', '/patient-portal'],
            ['Contact Us', '/contact'],
          ].map(([label, to]) => (
            <Link
              key={to}
              to={to}
              className="is-t-m"
              style={{ color: '#fff', textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '0.75rem' }}
            >
              {label}
            </Link>
          ))}
          <Link to="/book-appointment" className="coral-button" style={{ marginTop: '0.5rem', justifyContent: 'center' }}>
            Book an Appointment
          </Link>
        </div>
      )}
    </>
  );
}
