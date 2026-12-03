import { useParams } from 'react-router-dom';

const POLICIES: Record<string, { title: string; updated: string; sections: Array<[string, string]> }> = {
  terms: {
    title: 'Terms & Conditions',
    updated: 'December 2026',
    sections: [
      ['1. Acceptance of Terms', 'By accessing the Dhanya Medical Centre (Velapadi, Vellore) website and appointment portal, you agree to comply with these Terms & Conditions and applicable Indian laws.'],
      ['2. Clinical Services', 'Online appointment requests are subject to specialist availability and clinical triage. Emergency trauma cases should contact +91 98943 99326 directly.'],
      ['3. User Responsibilities', 'Patients must provide accurate demographic and contact details when booking consultations.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 2026',
    sections: [
      ['1. Information We Collect', 'We collect your name, age, gender, phone number, email address, and consultation reason solely to schedule and coordinate medical care at Dhanya Medical Centre.'],
      ['2. Data Security & Access', 'Patient records are stored in an access-controlled database with role-based permissions, encrypted transport, and audit logging.'],
      ['3. Contact for Privacy Requests', 'To request access, correction, or deletion of your personal data, email dhanyamedicalcentre@gmail.com.'],
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    updated: 'December 2026',
    sections: [
      ['1. Essential Cookies', 'We use HttpOnly, SameSite=Strict session cookies to authenticate patient portal sessions and protect against CSRF attacks.'],
      ['2. Preference Storage', 'Your cookie consent choice is stored locally in your browser.'],
    ],
  },
  'booking-policy': {
    title: 'Appointment Booking Policy',
    updated: 'December 2026',
    sections: [
      ['1. Booking Confirmation', 'Every submitted request receives a unique Booking Reference Number (DMC-...). Requests are reviewed by our Vellore front desk and updated to APPROVED or RESCHEDULED.'],
      ['2. Arrival Time', 'Please arrive 15 minutes prior to your scheduled time slot at No. 19, Pillaiyar Koil Street, Velapadi, Vellore.'],
    ],
  },
  'cancellation-policy': {
    title: 'Cancellation & Rescheduling Policy',
    updated: 'December 2026',
    sections: [
      ['1. Patient Cancellations', 'Patients may cancel upcoming appointments via the Patient Portal or by calling +91 98943 99326 at least 2 hours before the slot.'],
      ['2. Hospital Rescheduling', 'In case of emergency surgical duties, administrators may reschedule your slot and notify you immediately via email/SMS.'],
    ],
  },
  'data-protection': {
    title: 'Patient Data Protection Policy (India DPDP Act)',
    updated: 'December 2026',
    sections: [
      ['1. Compliance with DPDP Act 2023', 'Dhanya Medical Centre processes personal and health-related data in accordance with the Digital Personal Data Protection Act, 2023 and applicable Indian medical record regulations.'],
      ['2. Principle of Least Privilege', 'Only authorized clinical and administrative staff may view patient records required for care coordination.'],
    ],
  },
  disclaimer: {
    title: 'Website & Medical Disclaimer',
    updated: 'December 2026',
    sections: [
      ['1. Informational Purpose', 'Content on this website is for general healthcare information and appointment scheduling. It does not substitute for an in-person clinical examination.'],
      ['2. Emergency Notice', 'Do not rely on online forms for life-threatening emergencies; call +91 98943 99326 or visit the nearest emergency department immediately.'],
    ],
  },
};

export function LegalPage() {
  const { slug = 'terms' } = useParams();
  const doc = POLICIES[slug] || POLICIES.terms;

  return (
    <div style={{ paddingTop: '7.5rem', paddingBottom: '5rem', minHeight: '80vh' }}>
      <div className="container" style={{ maxWidth: '48rem' }}>
        <div className="is-caption is-text-vibrant-green" style={{ marginBottom: '0.5rem' }}>
          Last Updated: {doc.updated}
        </div>
        <h1 className="is-h-m is-text-deep-green" style={{ marginBottom: '2.5rem' }}>{doc.title}</h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {doc.sections.map(([heading, body]) => (
            <div key={heading} style={{ borderTop: '1px solid var(--stroke)', paddingTop: '1.25rem' }}>
              <h2 className="is-t-s is-text-deep-green" style={{ margin: '0 0 0.5rem' }}>{heading}</h2>
              <p className="is-b-m is-text-o50" style={{ margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
