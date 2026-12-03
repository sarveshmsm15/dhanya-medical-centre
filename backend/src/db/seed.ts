import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db, initializeDatabase } from './database.js';

initializeDatabase();

function seed() {
  const existingDepts = db.prepare('SELECT COUNT(*) as count FROM departments').get() as { count: number };

  if (existingDepts.count === 0) {
    const insertDept = db.prepare(`
      INSERT INTO departments (slug, name, subtitle, description, services_json, is_emergency_capable, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const departments = [
      {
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
        emergency: 1,
        order: 1,
      },
      {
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
          'Childhood Fever & Infection Care',
        ],
        emergency: 1,
        order: 2,
      },
      {
        slug: 'general-medicine',
        name: 'General Medicine',
        subtitle: 'Primary Care & Acute Illness Management',
        description:
          'Comprehensive outpatient primary care for acute and chronic medical conditions including viral fevers, diabetes, hypertension, and preventive health screenings.',
        services: [
          'Viral Fever & Acute Care',
          'Diabetes & Hypertension Management',
          'Preventive Health Checkups',
          'Respiratory & Infectious Care',
        ],
        emergency: 1,
        order: 3,
      },
      {
        slug: 'diagnostics-laboratory',
        name: 'Diagnostics & Laboratory',
        subtitle: 'Clinical Pathology & Rapid Testing',
        description:
          'Accurate in-house diagnostic and routine laboratory testing supporting timely clinical decisions for orthopedic, pediatric, and general medicine consultations.',
        services: [
          'Routine Blood & Pathology Panels',
          'Fever & Infection Screening',
          'Pre-Operative Lab Workups',
          'Metabolic & Bone Health Profiles',
        ],
        emergency: 0,
        order: 4,
      },
    ];

    const deptIds: Record<string, number> = {};
    for (const d of departments) {
      const info = insertDept.run(
        d.slug,
        d.name,
        d.subtitle,
        d.description,
        JSON.stringify(d.services),
        d.emergency,
        d.order
      );
      deptIds[d.slug] = Number(info.lastInsertRowid);
    }

    const insertDoc = db.prepare(`
      INSERT INTO doctors (department_id, name, qualification, specialization, experience_years, bio, consultation_days_json, slot_duration_mins, start_time, end_time, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertDoc.run(
      deptIds['orthopedics-joint-care'],
      'Dr. Dhanesh Prasad',
      'MBBS, MS (Ortho)',
      'Orthopedic Surgeon — Knee Replacement, Arthroscopy & Joint Care',
      15,
      'Senior Orthopedic specialist associated with Dhanya Medical Centre in Vellore, focused on joint replacement, arthroplasty, arthroscopy, and trauma care.',
      JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
      20,
      '09:00',
      '19:00',
      1
    );

    insertDoc.run(
      deptIds['pediatrics-pediatric-orthopedics'],
      'Pediatric & Pediatric Ortho Team',
      'MBBS, DCH / MD (Pediatrics)',
      'Pediatrics & Pediatric Orthopedic Consultations',
      10,
      'Dedicated pediatric care team providing child health consultations and pediatric orthopedic assessments. (Update exact doctor name & qualifications in Admin Dashboard.)',
      JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
      20,
      '09:30',
      '18:30',
      1
    );

    insertDoc.run(
      deptIds['general-medicine'],
      'General Medicine Consultant',
      'MBBS, MD (General Medicine)',
      'Family Medicine, Fever & Chronic Care',
      12,
      'Experienced general physician handling viral fevers, chronic lifestyle conditions, and primary diagnostics. (Update exact doctor name & qualifications in Admin Dashboard.)',
      JSON.stringify(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']),
      15,
      '08:30',
      '20:00',
      1
    );
  }

  const upsertContent = db.prepare(`
    INSERT INTO hospital_content (key, value_json)
    VALUES (?, ?)
    ON CONFLICT(key) DO NOTHING
  `);

  upsertContent.run(
    'hospital_info',
    JSON.stringify({
      name: 'Dhanya Medical Centre',
      tagline: 'Precision Care. Engineered for Recovery.',
      address: 'No. 19, Pillaiyar Koil Street, Velapadi, RV Nagar, Vellore, Tamil Nadu 632001',
      landmark: 'Near Pillayar Kovil, Velapadi',
      phones: ['+91 98943 99326', '+91 73831 25104'],
      email: 'dhanyamedicalcentre@gmail.com',
      timings: 'Mon – Sat: 8:00 AM – 8:00 PM | Sun: Emergency & Prior Appointments',
      rating: '4.3 / 5 (Justdial Verified Listing)',
      mapsQuery: 'Dhanya+Medical+Centre+19+Pillaiyar+Koil+Street+Velapadi+Vellore+632001',
      vision:
        'To deliver accessible, ethical, and precision-driven orthopedic, pediatric, and family healthcare for the Vellore community.',
      mission:
        'Combining experienced clinical judgment, modern surgical and diagnostic standards, and compassionate patient support from consultation to full recovery.',
    })
  );

  upsertContent.run(
    'emergency_banner',
    JSON.stringify({
      active: true,
      title: '24/7 Trauma & Urgent Orthopedic Triage',
      message: 'For urgent fractures, acute injuries, or emergency consultations in Velapadi, Vellore, call +91 98943 99326 immediately.',
      hotline: '+91 98943 99326',
    })
  );

  upsertContent.run(
    'testimonials',
    JSON.stringify([
      {
        id: 1,
        patient: 'Vellore Patient Review (Justdial)',
        department: 'Orthopedics & Joint Care',
        rating: 5,
        quote:
          'Compassionate doctors and attentive support staff. Smooth orthopedic procedure and very caring post-treatment follow-up.',
      },
      {
        id: 2,
        patient: 'Velapadi Family Care Review',
        department: 'Pediatrics',
        rating: 4,
        quote:
          'Clean, well-maintained centre near Pillayar Kovil with accessible consultations for both children and elders.',
      },
      {
        id: 3,
        patient: 'General Medicine Patient',
        department: 'General Medicine & Diagnostics',
        rating: 4,
        quote:
          'Prompt fever evaluation and convenient in-house diagnostic testing without having to travel far across Vellore.',
      },
    ])
  );

  // Create initial Super Admin only if no admin user exists yet
  const adminCount = db
    .prepare("SELECT COUNT(*) as count FROM users WHERE role IN ('SUPER_ADMIN', 'ADMIN')")
    .get() as { count: number };

  if (adminCount.count === 0) {
    const initialAdminEmail = process.env.INITIAL_ADMIN_EMAIL || 'admin@dhanyamedicalcentre.in';
    const initialAdminPass = process.env.INITIAL_ADMIN_PASSWORD || 'DhanyaAdmin@2026!';
    const hash = bcrypt.hashSync(initialAdminPass, 12);

    db.prepare(`
      INSERT INTO users (email, password_hash, full_name, phone, role)
      VALUES (?, ?, ?, ?, 'SUPER_ADMIN')
    `).run(initialAdminEmail, hash, 'Hospital Administrator', '+91 98943 99326');
    console.log(`[Seed] Initial SUPER_ADMIN created (${initialAdminEmail}). Change password immediately after first login.`);
  }
}

seed();
console.log('[Seed] Database initialized successfully.');
