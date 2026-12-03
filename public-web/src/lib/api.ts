const API_BASE = import.meta.env.VITE_API_URL || '/api';

const BASE = import.meta.env.BASE_URL || '/';

const STATIC_DEPARTMENTS = [
  {
    id: 1,
    slug: 'orthopedics-joint-care',
    name: 'Orthopedics & Joint Care',
    subtitle: 'Joint Replacement, Arthroscopy & Trauma',
    description:
      'Specialized bone, joint, and musculoskeletal care in Velapadi, Vellore—covering knee replacements, arthroscopy, arthroplasty, fracture management, and arthritis treatment.',
    services: [
      'Total & Partial Knee Replacement',
      'Arthroscopy & Sports Injury',
      'Arthroplasty & Joint Reconstruction',
      'Fracture & Trauma Stabilization',
      'Back Pain & Spine Care',
    ],
    is_emergency_capable: true,
  },
  {
    id: 2,
    slug: 'pediatrics-pediatric-orthopedics',
    name: 'Pediatrics & Pediatric Orthopedics',
    subtitle: 'Child Healthcare & Developmental Orthopedics',
    description:
      'Compassionate medical and orthopedic consultations for infants, children, and adolescents—addressing growth-related musculoskeletal conditions and general pediatric care.',
    services: [
      'Infant & Child Consultations',
      'Pediatric Orthopedic Evaluation',
      'Growth & Limb Alignment Care',
      'Pediatric Fracture Management',
    ],
    is_emergency_capable: true,
  },
  {
    id: 3,
    slug: 'general-medicine',
    name: 'General Medicine',
    subtitle: 'Primary Care & Acute Illness Management',
    description:
      'Comprehensive outpatient primary care for acute and chronic medical conditions including viral fevers, diabetes, hypertension, and preventive health screenings.',
    services: ['Viral Fever & Acute Care', 'Diabetes & Hypertension Management', 'Preventive Health Checkups'],
    is_emergency_capable: true,
  },
  {
    id: 4,
    slug: 'diagnostics-laboratory',
    name: 'Diagnostics & Laboratory',
    subtitle: 'Clinical Pathology & Rapid Testing',
    description:
      'Accurate in-house diagnostic and routine laboratory testing supporting timely clinical decisions for orthopedic, pediatric, and general medicine consultations.',
    services: ['Routine Blood & Pathology Panels', 'Fever & Infection Screening', 'Pre-Operative Lab Workups'],
    is_emergency_capable: false,
  },
];

const STATIC_DOCTORS = [
  {
    id: 1,
    department_id: 1,
    department_name: 'Orthopedics & Joint Care',
    name: 'Dr. Dhanesh Prasad',
    qualification: 'MBBS, MS (Ortho)',
    specialization: 'Orthopedic Surgeon — Knee Replacement, Arthroscopy & Joint Care',
    experience_years: 15,
    bio: 'Senior Orthopedic specialist associated with Dhanya Medical Centre in Vellore, focused on joint replacement, arthroplasty, arthroscopy, and trauma care.',
    consultation_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    start_time: '09:00',
    end_time: '19:00',
  },
  {
    id: 2,
    department_id: 2,
    department_name: 'Pediatrics & Pediatric Orthopedics',
    name: 'Pediatric & Pediatric Ortho Team',
    qualification: 'MBBS, DCH / MD (Pediatrics)',
    specialization: 'Pediatrics & Pediatric Orthopedic Consultations',
    experience_years: 10,
    bio: 'Dedicated pediatric care team providing child health consultations and pediatric orthopedic assessments.',
    consultation_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    start_time: '09:30',
    end_time: '18:30',
  },
  {
    id: 3,
    department_id: 3,
    department_name: 'General Medicine',
    name: 'General Medicine Consultant',
    qualification: 'MBBS, MD (General Medicine)',
    specialization: 'Family Medicine, Fever & Chronic Care',
    experience_years: 12,
    bio: 'Experienced general physician handling viral fevers, chronic lifestyle conditions, and primary diagnostics.',
    consultation_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    start_time: '08:30',
    end_time: '20:00',
  },
];

const STATIC_HOSPITAL = {
  hospital_info: {
    name: 'Dhanya Medical Centre',
    address: 'No. 19, Pillaiyar Koil Street, Velapadi, RV Nagar, Vellore, Tamil Nadu 632001',
    phones: ['+91 98943 99326', '+91 73831 25104'],
    email: 'dhanyamedicalcentre@gmail.com',
    vision:
      'To deliver accessible, ethical, and precision-driven orthopedic, pediatric, and family healthcare for the Vellore community.',
    mission:
      'Combining experienced clinical judgment, modern surgical and diagnostic standards, and compassionate patient support from consultation to full recovery.',
  },
  emergency_banner: {
    active: true,
    title: '24/7 Trauma & Urgent Orthopedic Triage',
    hotline: '+91 98943 99326',
  },
  testimonials: [
    {
      id: 1,
      patient: 'Vellore Patient Review (Justdial)',
      department: 'Orthopedics & Joint Care',
      rating: 5,
      quote: 'Compassionate doctors and attentive support staff. Smooth orthopedic procedure and very caring post-treatment follow-up.',
    },
    {
      id: 2,
      patient: 'Velapadi Family Care Review',
      department: 'Pediatrics',
      rating: 4,
      quote: 'Clean, well-maintained centre near Pillayar Kovil with accessible consultations for both children and elders.',
    },
    {
      id: 3,
      patient: 'General Medicine Patient',
      department: 'General Medicine & Diagnostics',
      rating: 4,
      quote: 'Prompt fever evaluation and convenient in-house diagnostic testing without having to travel far across Vellore.',
    },
  ],
  gallery: [
    { id: 1, title: 'Dhanya Medical Centre — Velapadi Exterior', category: 'Facility', image_url: `${BASE}images/hospital-exterior.jpg` },
    { id: 2, title: 'Orthopedic & Joint Care Suite', category: 'Orthopedics', image_url: `${BASE}images/orthopedic-suite.jpg` },
    { id: 3, title: 'Pediatric & Family Consultation Room', category: 'Pediatrics', image_url: `${BASE}images/pediatric-clinic.jpg` },
    { id: 4, title: 'Clinical Diagnostics & Pathology Lab', category: 'Diagnostics', image_url: `${BASE}images/diagnostics-lab.jpg` },
  ],
};

function staticFallback(path: string): unknown | null {
  if (path === '/public/departments') return STATIC_DEPARTMENTS;
  if (path.startsWith('/public/doctors?')) {
    const id = Number(new URLSearchParams(path.split('?')[1]).get('departmentId'));
    return id ? STATIC_DOCTORS.filter((d) => d.department_id === id) : STATIC_DOCTORS;
  }
  if (path === '/public/doctors') return STATIC_DOCTORS;
  if (path === '/public/hospital') return STATIC_HOSPITAL;
  if (path.includes('/slots?')) {
    return {
      available: true,
      slots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '04:00 PM', '05:00 PM', '06:00 PM'].map((time) => ({
        time,
        isBooked: false,
      })),
    };
  }
  return null;
}

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('dhanya_patient_token');
  const headers: Record<string, string> = {
    ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> | undefined),
  };

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      const fb = (!options?.method || options.method === 'GET') ? staticFallback(path) : null;
      if (fb !== null) return fb as T;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err) {
    const fb = (!options?.method || options.method === 'GET') ? staticFallback(path) : null;
    if (fb !== null) return fb as T;
    throw err;
  }
}
