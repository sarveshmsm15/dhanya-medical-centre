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

  return (
    <>
      <header className={`nav_component ${onLight ? 'is-nav-on-light' : ''}`}>
        <Link to="/" className="nav_brand" aria-label="Dhanya Medical Centre Home">
          {/* Polpharma-style geometric square+circle emblem */}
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
          <nav aria-label="Main navigation" className="nav_menu">
            <div aria-hidden="true" className="nav_menu-blur" />
            <svg className="nav_menu-bg" viewBox="0 0 544 42" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <filter id="navInnerShadow" colorInterpolationFilters="sRGB">
                  <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha" />
                  <feOffset dx="-1.12875" dy="1.12875" />
                  <feGaussianBlur stdDeviation="1.12875" />
                  <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
                  <feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.15 0" />
                  <feBlend mode="normal" in2="SourceGraphic" />
                </filter>
              </defs>
              <path
                className="nav_menu-shape is-frost"
                d="M21 0.5H95C102.252 0.5 108.624 4.26553 112.269 9.9502C114.196 12.9561 117.278 15.5 121 15.5C124.722 15.5 127.804 12.9561 129.731 9.9502C133.376 4.26553 139.748 0.5 147 0.5H198C205.252 0.5 211.624 4.26553 215.269 9.9502C217.196 12.9561 220.278 15.5 224 15.5C227.722 15.5 230.804 12.9561 232.731 9.9502C236.376 4.26553 242.748 0.5 250 0.5H326C333.252 0.5 339.624 4.26553 343.269 9.9502C345.196 12.9561 348.278 15.5 352 15.5C355.722 15.5 358.804 12.9561 360.731 9.9502C364.376 4.26553 370.748 0.5 378 0.5H424C431.252 0.5 437.624 4.26553 441.269 9.9502C443.196 12.9561 446.278 15.5 450 15.5C453.722 15.5 456.804 12.9561 458.731 9.9502C462.262 4.44305 468.353 0.736825 475.323 0.510742L476 0.5H523C534.322 0.5 543.5 9.67816 543.5 21C543.5 32.3218 534.322 41.5 523 41.5H476C468.748 41.5 462.376 37.7345 458.731 32.0498C456.804 29.0439 453.722 26.5 450 26.5C446.278 26.5 443.196 29.0439 441.269 32.0498C437.624 37.7345 431.252 41.5 424 41.5H378C370.748 41.5 364.376 37.7345 360.731 32.0498C358.804 29.0439 355.722 26.5 352 26.5C348.278 26.5 345.196 29.0439 343.269 32.0498C339.624 37.7345 333.252 41.5 326 41.5H250C242.748 41.5 236.376 37.7345 232.731 32.0498C230.804 29.0439 227.722 26.5 224 26.5C220.278 26.5 217.196 29.0439 215.269 32.0498C211.624 37.7345 205.252 41.5 198 41.5H147C139.748 41.5 133.376 37.7345 129.731 32.0498C127.804 29.0439 124.722 26.5 121 26.5C117.278 26.5 114.196 29.0439 112.269 32.0498C108.624 37.7345 102.252 41.5 95 41.5H21C9.67816 41.5 0.5 32.3218 0.5 21C0.5 9.67816 9.67816 0.5 21 0.5Z"
              />
              <path
                className="nav_menu-shape is-plain"
                d="M21 0.5H95C102.252 0.5 108.624 4.26553 112.269 9.9502C114.196 12.9561 117.278 15.5 121 15.5C124.722 15.5 127.804 12.9561 129.731 9.9502C133.376 4.26553 139.748 0.5 147 0.5H198C205.252 0.5 211.624 4.26553 215.269 9.9502C217.196 12.9561 220.278 15.5 224 15.5C227.722 15.5 230.804 12.9561 232.731 9.9502C236.376 4.26553 242.748 0.5 250 0.5H326C333.252 0.5 339.624 4.26553 343.269 9.9502C345.196 12.9561 348.278 15.5 352 15.5C355.722 15.5 358.804 12.9561 360.731 9.9502C364.376 4.26553 370.748 0.5 378 0.5H424C431.252 0.5 437.624 4.26553 441.269 9.9502C443.196 12.9561 446.278 15.5 450 15.5C453.722 15.5 456.804 12.9561 458.731 9.9502C462.262 4.44305 468.353 0.736825 475.323 0.510742L476 0.5H523C534.322 0.5 543.5 9.67816 543.5 21C543.5 32.3218 534.322 41.5 523 41.5H476C468.748 41.5 462.376 37.7345 458.731 32.0498C456.804 29.0439 453.722 26.5 450 26.5C446.278 26.5 443.196 29.0439 441.269 32.0498C437.624 37.7345 431.252 41.5 424 41.5H378C370.748 41.5 364.376 37.7345 360.731 32.0498C358.804 29.0439 355.722 26.5 352 26.5C348.278 26.5 345.196 29.0439 343.269 32.0498C339.624 37.7345 333.252 41.5 326 41.5H250C242.748 41.5 236.376 37.7345 232.731 32.0498C230.804 29.0439 227.722 26.5 224 26.5C220.278 26.5 217.196 29.0439 215.269 32.0498C211.624 37.7345 205.252 41.5 198 41.5H147C139.748 41.5 133.376 37.7345 129.731 32.0498C127.804 29.0439 124.722 26.5 121 26.5C117.278 26.5 114.196 29.0439 112.269 32.0498C108.624 37.7345 102.252 41.5 95 41.5H21C9.67816 41.5 0.5 32.3218 0.5 21C0.5 9.67816 9.67816 0.5 21 0.5Z"
              />
            </svg>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="nav_link"
                aria-expanded={dropdownOpen}
              >
                Hospital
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

            <Link to="/departments" className="nav_link">Departments</Link>
            <Link to="/doctors" className="nav_link">Doctors</Link>
            <Link to="/track-appointment" className="nav_link">Track</Link>
            <Link to="/contact" className="nav_link">Contact</Link>
          </nav>

          {/* Coral-Red CTA matching Screenshots 1–7 */}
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
        @media (max-width: 991px) {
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
