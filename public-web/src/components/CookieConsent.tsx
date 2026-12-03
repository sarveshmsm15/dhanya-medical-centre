import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('dhanya_cookie_consent');
    if (!saved) setVisible(true);
  }, []);

  if (!visible) return null;

  const accept = (choice: 'all' | 'essential') => {
    localStorage.setItem('dhanya_cookie_consent', choice);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: 'fixed',
        bottom: '1.25rem',
        right: '1.25rem',
        left: '1.25rem',
        maxWidth: '34rem',
        marginLeft: 'auto',
        zIndex: 120,
        background: '#ffffff',
        color: '#161517',
        borderRadius: '1rem',
        padding: '1.25rem 1.5rem',
        boxShadow: '0 20px 50px rgba(0, 84, 83, 0.22)',
        border: '1px solid rgba(0, 84, 83, 0.16)',
      }}
    >
      <div className="is-b-s" style={{ color: '#005453', marginBottom: '0.4rem' }}>Privacy &amp; Cookie Preferences</div>
      <p className="is-b-s" style={{ fontWeight: 400, opacity: 0.75, margin: '0 0 1rem' }}>
        Dhanya Medical Centre uses essential session cookies to secure your appointment booking and patient portal. Read our{' '}
        <Link to="/legal/cookies" style={{ color: '#005453' }}>Cookie Policy</Link>.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button type="button" className="primary-button" onClick={() => accept('all')}>Accept All</button>
        <button
          type="button"
          onClick={() => accept('essential')}
          style={{
            background: '#e6efef',
            color: '#005453',
            border: 'none',
            borderRadius: '999px',
            padding: '0.65rem 1.1rem',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Essential Only
        </button>
      </div>
    </div>
  );
}
