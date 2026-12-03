import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, AlertCircle, Star, Stethoscope } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { UnicornShaderCanvas } from '../components/UnicornShaderCanvas';
import { apiFetch } from '../lib/api';

gsap.registerPlugin(ScrollTrigger);

interface Department {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  services: string[];
  is_emergency_capable: boolean;
}

interface Doctor {
  id: number;
  department_id: number;
  department_name: string;
  name: string;
  qualification: string;
  specialization: string;
  experience_years: number;
}

const IMG_BASE = `${import.meta.env.BASE_URL}images/`;

const KEY_PILLARS = [
  {
    label: 'In-House Diagnostics',
    heading: 'Rapid laboratory clarity',
    body: 'Clinical pathology and routine diagnostic panels coordinated in-house for timely, accurate treatment decisions.',
    image: `${IMG_BASE}diagnostics-lab.jpg`,
  },
  {
    label: 'Orthopedic Excellence',
    heading: 'A clean surgical track record',
    body: 'Specialized knee replacement, arthroscopy, arthroplasty, and trauma pathways built on clinical rigor so patients recover with certainty.',
    image: `${IMG_BASE}orthopedic-suite.jpg`,
  },
  {
    label: 'Pediatric & Family Care',
    heading: 'Dedicated child & family care',
    body: 'Compassionate pediatric consultations, pediatric orthopedics, and primary care for infants, children, and elders in Velapadi.',
    image: `${IMG_BASE}pediatric-clinic.jpg`,
  },
  {
    label: 'Seamless Scheduling',
    heading: 'One centre, full continuity',
    body: 'Real-time doctor slot booking, instant booking reference numbers, and transparent appointment status tracking.',
    image: `${IMG_BASE}hospital-exterior.jpg`,
  },
];

const CARE_PATHWAY = [
  {
    num: 1,
    title: 'Consultation & Evaluation',
    desc: 'Specialist review in Orthopedics, Pediatrics, or General Medicine.',
    image: `${IMG_BASE}pathway-1-consultation.jpg`,
  },
  {
    num: 2,
    title: 'Diagnostics & Definition',
    desc: 'In-house lab panels, imaging review, and personalized treatment planning.',
    image: `${IMG_BASE}pathway-2-diagnostics.jpg`,
  },
  {
    num: 3,
    title: 'Treatment & Recovery',
    desc: 'Surgical or medical care followed by structured rehabilitation & reminders.',
    image: `${IMG_BASE}pathway-3-recovery.jpg`,
  },
];

export function HomePage() {
  const [loaderDone, setLoaderDone] = useState(false);
  const [activePillar, setActivePillar] = useState(0);
  const [activeStep, setActiveStep] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hospitalData, setHospitalData] = useState<any>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoaderDone(true), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    apiFetch<Department[]>('/public/departments').then(setDepartments).catch(() => {});
    apiFetch<Doctor[]>('/public/doctors').then(setDoctors).catch(() => {});
    apiFetch<any>('/public/hospital').then(setHospitalData).catch(() => {});
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-reveal]', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        delay: 0.3,
      });

      gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [departments.length, doctors.length]);

  const circumference = 2 * Math.PI * 170;
  const ringOffset = circumference * (1 - (activePillar + 1) / KEY_PILLARS.length);
  const emergency = hospitalData?.emergency_banner;
  const testimonials: any[] = hospitalData?.testimonials || [];
  const gallery: any[] = hospitalData?.gallery || [];

  return (
    <div ref={rootRef}>
      {/* Preloader */}
      <div className={`loader_component ${loaderDone ? 'is-done' : ''}`} aria-hidden={loaderDone}>
        <p className="is-b-m is-text-deep-green">Precision Care</p>
        <div className="loader_deco-square">
          <div className="loader_deco-fill" />
        </div>
        <p className="is-b-m is-text-deep-green">Vellore</p>
      </div>

      {/* Emergency Top Alert Strip */}
      {emergency?.active && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            left: '1.25rem',
            zIndex: 80,
            background: '#f55d5d',
            color: '#fff',
            padding: '0.5rem 0.95rem',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.78rem',
            fontWeight: 500,
            boxShadow: '0 10px 26px rgba(245,93,93,0.34)',
          }}
        >
          <AlertCircle size={14} />
          <span>Emergency: {emergency.hotline}</span>
        </div>
      )}

      {/* 1. HERO SECTION — Matches Image 1 Exactly */}
      <section
        data-nav-theme="dark"
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          paddingTop: '5rem',
          paddingBottom: '6rem',
          overflow: 'hidden',
          color: '#ffffff',
        }}
      >
        <UnicornShaderCanvas variant="hero" />

        <div className="container" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h1
            data-hero-reveal
            className="is-h-l is-text-lab-white"
            style={{ maxWidth: '42rem', marginBottom: '1.35rem' }}
          >
            Recovery isn’t
            <br />
            left to chance. It’s
            <br />
            engineered.
          </h1>
          <p data-hero-reveal className="is-t-s" style={{ opacity: 0.9, maxWidth: '28rem' }}>
            Precision in every consultation — Vellore.
          </p>
        </div>

        {/* Centered circular glass arrow button on dome (Image 1) */}
        <a
          href="#section-what-we-do"
          aria-label="Scroll down"
          style={{
            position: 'absolute',
            bottom: '2.5rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 3,
            width: '3.6rem',
            height: '3.6rem',
            borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.85)',
            background: 'rgba(255,255,255,0.52)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 10px 26px rgba(0, 52, 52, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#005453',
          }}
        >
          <ArrowDown size={19} />
        </a>

        {/* Bottom-right glossy 4-dot pill CTA (Image 1) */}
        <Link
          to="/book-appointment"
          className="pill-btn"
          style={{ position: 'fixed', bottom: '1.25rem', right: '1.5rem', zIndex: 80 }}
        >
          <span className="btn-border" />
          <div className="btn-content-wrapper">
            <div className="readmore_dots">
              <div className="readmore_dot" />
              <div className="readmore_dot" />
              <div className="readmore_dot" />
              <div className="readmore_dot" />
            </div>
            <span className="is-b-s">Book Appointment</span>
          </div>
        </Link>
      </section>

      {/* 2. DARK GLASS BUBBLES + FRAMED GLASS SQUARE & STATS — Matches Images 2 & 3 */}
      <section
        id="section-what-we-do"
        data-nav-theme="dark"
        className="section-dark"
        style={{ position: 'relative', minHeight: '95vh', display: 'flex', alignItems: 'center', padding: '6rem 0', overflow: 'hidden' }}
      >
        <UnicornShaderCanvas variant="bubbles" />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 1fr))',
              gap: '3.5rem',
              alignItems: 'center',
            }}
          >
            {/* Left Column: Clean circular image (no outer square box) DIRECTLY ABOVE WHAT WE DO */}
            <div data-scroll-reveal style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2.25rem' }}>
              <div
                style={{
                  width: 'min(19rem, 74vw)',
                  height: 'min(19rem, 74vw)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  border: '1.5px solid rgba(255, 255, 255, 0.45)',
                  boxShadow: '0 24px 60px rgba(0, 28, 28, 0.32)',
                }}
              >
                <img
                  src={`${IMG_BASE}orthopedic-suite.jpg`}
                  alt="Dhanya Medical Centre Orthopedic Suite"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>

              <div>
                <div className="eyebrow-wrappper">
                  <div className="eyebrow_dot" />
                  <span className="is-caption" style={{ color: '#ffffff' }}>WHAT WE DO</span>
                </div>
                <h2 className="is-h-s is-text-lab-white" style={{ maxWidth: '28rem' }}>
                  We deliver impact-driven care. From diagnosis to full recovery.
                </h2>
              </div>
            </div>

            {/* Right Column: Hairline-divided stats */}
            <div data-scroll-reveal style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {[
                ['Patient Rating (Justdial)', '4.3 / 5'],
                ['Operating from Velapadi', 'Vellore · Tamil Nadu'],
                ['Clinical Standards', 'Orthopedics · Pediatrics · General · Labs'],
                ['Consultation Hours', 'Mon – Sat · 8:00 AM – 8:00 PM'],
              ].map(([label, val]) => (
                <div key={label} style={{ borderTop: '1px solid rgba(255,255,255,0.22)', paddingTop: '1rem' }}>
                  <div className="is-b-s" style={{ opacity: 0.7, marginBottom: '0.25rem' }}>{label}</div>
                  <div className="is-t-m is-text-lab-white">{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR GOAL CURVED MIST SPLIT — Matches Image 4 */}
      <section data-nav-theme="light" style={{ background: '#f2f7f7', padding: '5.5rem 0', overflow: 'hidden' }}>
        <div className="container">
          <div
            data-scroll-reveal
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(18rem, 1fr))',
              gap: '3rem',
              alignItems: 'center',
            }}
          >
            {/* Left curved mist visual */}
            <div
              style={{
                background: '#e6efef',
                borderRadius: '0 999px 999px 0',
                padding: '2rem',
                overflow: 'hidden',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <img
                src={`${IMG_BASE}hospital-exterior.jpg`}
                alt="Dhanya Medical Centre Vellore Exterior"
                style={{
                  width: '100%',
                  maxWidth: '24rem',
                  height: '22rem',
                  objectFit: 'cover',
                  borderRadius: '1.5rem',
                  boxShadow: '0 24px 50px rgba(0,84,83,0.16)',
                }}
              />
            </div>

            {/* Right 2-column "Our goal" + large serif statement + teal diamond (Image 4) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2rem', alignItems: 'start' }}>
              <div className="is-t-s is-text-deep-green" style={{ paddingTop: '0.4rem' }}>Our goal</div>
              <div>
                <h2 className="is-h-s is-text-deep-green" style={{ marginBottom: '2rem' }}>
                  To keep every patient’s care seamlessly moving as one system, from consultation to complete recovery.
                </h2>
                <div
                  style={{
                    width: '2.75rem',
                    height: '2.75rem',
                    borderRadius: '0.55rem',
                    background: '#16aba9',
                    transform: 'rotate(45deg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '2.5rem',
                  }}
                >
                  <div style={{ width: '1.65rem', height: '1.65rem', borderRadius: '0.35rem', background: '#ffffff', transform: 'rotate(-45deg)' }} />
                </div>
                <p className="is-b-s is-text-deep-green" style={{ opacity: 0.78, margin: 0 }}>
                  Full clinical care lifecycle.
                  <br />
                  One coordinated Vellore team.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KEY PILLARS WITH CIRCULAR PROGRESS RING & DIAMOND MASK — Matches Image 5 */}
      <section data-nav-theme="light" style={{ padding: '6rem 0', background: '#ffffff' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(17rem, 1fr))',
              gap: '2.5rem',
              alignItems: 'center',
            }}
          >
            {/* Left Copy + Coral Button + 4 Hairline Steps */}
            <div>
              <div className="eyebrow-wrappper">
                <div className="eyebrow_dot" />
                <span className="is-caption is-text-deep-green">KEY PILLARS</span>
              </div>
              <h2 className="is-h-s is-text-deep-green" style={{ marginBottom: '1rem' }}>
                {KEY_PILLARS[activePillar].heading}
              </h2>
              <p className="is-b-m is-text-o50" style={{ marginBottom: '1.75rem', minHeight: '4.5rem' }}>
                {KEY_PILLARS[activePillar].body}
              </p>

              <Link to="/book-appointment" className="coral-button" style={{ marginBottom: '3rem' }}>
                Book with us
              </Link>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {KEY_PILLARS.map((pillar, idx) => {
                  const active = idx === activePillar;
                  return (
                    <button
                      key={pillar.label}
                      type="button"
                      onClick={() => setActivePillar(idx)}
                      style={{
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        borderTop: '1px solid var(--stroke)',
                        padding: '0.8rem 0',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: active ? 'var(--deep-green)' : 'rgba(22,21,23,0.38)',
                        fontWeight: active ? 600 : 500,
                      }}
                    >
                      {active && <ArrowRight size={13} />}
                      <span className="is-caption">{pillar.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Center Circular SVG Progress Ring + Diamond-Masked Photo (Image 5) */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', minHeight: '24rem' }}>
              <svg width="370" height="370" viewBox="0 0 370 370" style={{ transform: 'rotate(-90deg)', maxWidth: '100%' }}>
                <circle cx="185" cy="185" r="170" fill="none" stroke="#e6efef" strokeWidth="1.5" />
                <circle
                  cx="185"
                  cy="185"
                  r="170"
                  fill="none"
                  stroke="#005453"
                  strokeWidth="2"
                  strokeDasharray={circumference}
                  strokeDashoffset={ringOffset}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  width: '14.5rem',
                  height: '14.5rem',
                  borderRadius: '2rem',
                  overflow: 'hidden',
                  transform: 'rotate(45deg)',
                  boxShadow: '0 24px 55px rgba(0,84,83,0.16)',
                  background: '#e6efef',
                }}
              >
                <img
                  src={KEY_PILLARS[activePillar].image}
                  alt={KEY_PILLARS[activePillar].label}
                  style={{
                    width: '141.42%',
                    height: '141.42%',
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%) rotate(-45deg)',
                    objectFit: 'cover',
                  }}
                />
              </div>
            </div>

            {/* Right Outline Diamond Pager (Image 5) */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: '11rem',
                  height: '11rem',
                  borderRadius: '1.5rem',
                  border: '1px solid rgba(0, 84, 83, 0.14)',
                  transform: 'rotate(45deg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ transform: 'rotate(-45deg)', display: 'flex', gap: '0.6rem' }}>
                  {KEY_PILLARS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Select pillar ${idx + 1}`}
                      onClick={() => setActivePillar(idx)}
                      style={{
                        width: idx === activePillar ? 9 : 6,
                        height: idx === activePillar ? 9 : 6,
                        borderRadius: 999,
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        background: idx === activePillar ? '#005453' : 'rgba(0, 84, 83, 0.25)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LIGHT-GREEN MINT SECTION — Matches Image 6 */}
      <section data-nav-theme="light" className="section-mint" style={{ padding: '6rem 0', position: 'relative' }}>
        <div className="container">
          <div
            data-scroll-reveal
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(17rem, 1fr))',
              gap: '3rem',
              alignItems: 'center',
            }}
          >
            <div>
              <h2 className="is-h-m is-text-deep-green" style={{ marginBottom: '1.5rem' }}>
                Ready to move from pain to mobility — with specialist orthopedic &amp; family care
              </h2>
              <p className="is-b-m" style={{ opacity: 0.85, maxWidth: '24rem', marginBottom: '1.75rem' }}>
                Book an appointment online in seconds and receive an instant reference number for tracking.
              </p>
              <Link to="/book-appointment" className="primary-button is-light">
                <span>Book an appointment</span>
                <span className="button_icon is-right"><ArrowRight size={15} /></span>
              </Link>
            </div>

            {/* Translucent circle + rounded diamond CTA (Image 6) */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Link
                to="/facilities"
                style={{
                  width: '12rem',
                  height: '12rem',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.28)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textDecoration: 'none',
                  color: '#005453',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: '8.5rem',
                    height: '8.5rem',
                    borderRadius: '1.25rem',
                    background: 'rgba(255,255,255,0.45)',
                    transform: 'rotate(45deg)',
                    position: 'absolute',
                  }}
                />
                <span className="is-b-s" style={{ position: 'relative', zIndex: 2, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  Explore Facility <ArrowRight size={14} />
                </span>
              </Link>
            </div>

            {/* Right glossy image card + two short paragraphs (Image 6) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ borderRadius: '1rem', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,84,83,0.12)' }}>
                <img
                  src={`${IMG_BASE}diagnostics-lab.jpg`}
                  alt="Diagnostics Lab"
                  style={{ width: '100%', height: '10rem', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <p className="is-b-s" style={{ margin: 0, opacity: 0.85 }}>Our patients are at the heart of every clinical decision.</p>
              <p className="is-b-s" style={{ margin: 0, opacity: 0.85 }}>
                We bring together experienced orthopedic surgeons, pediatricians, general physicians, and lab specialists in Velapadi, Vellore.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 3-STEP CLINICAL PATHWAY — Matches Image 7 */}
      <section data-nav-theme="light" style={{ padding: '6rem 0', background: '#ffffff' }}>
        <div className="container">
          <div
            data-scroll-reveal
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(18rem, 1fr))',
              gap: '3.5rem',
              alignItems: 'center',
            }}
          >
            {/* Left vertical clinical visual synced to active Care Pathway step */}
            <div style={{ borderRadius: '1.5rem', overflow: 'hidden', background: '#f2f7f7', boxShadow: '0 24px 60px rgba(0,84,83,0.1)' }}>
              <img
                src={CARE_PATHWAY[activeStep - 1]?.image || CARE_PATHWAY[0].image}
                alt={CARE_PATHWAY[activeStep - 1]?.title || 'Care Pathway'}
                style={{ width: '100%', height: '28rem', objectFit: 'cover', display: 'block' }}
              />
            </div>

            {/* Right 3-Step List */}
            <div>
              <div className="eyebrow-wrappper" style={{ marginBottom: '2.5rem' }}>
                <div className="eyebrow_dot" />
                <span className="is-caption is-text-deep-green">CARE PATHWAY</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {CARE_PATHWAY.map((step) => {
                  const isAct = activeStep === step.num;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => setActiveStep(step.num)}
                      style={{
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        borderTop: '1px solid var(--stroke)',
                        padding: '1.5rem 0',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '1.25rem',
                        opacity: isAct ? 1 : 0.42,
                        transition: 'opacity 0.25s ease',
                      }}
                    >
                      <div
                        style={{
                          width: '2rem',
                          height: '2rem',
                          borderRadius: '0.4rem',
                          border: `1.5px solid ${isAct ? '#16aba9' : 'rgba(0,84,83,0.35)'}`,
                          transform: 'rotate(45deg)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '0.2rem',
                        }}
                      >
                        <span className="is-b-s is-tabular" style={{ transform: 'rotate(-45deg)', color: '#005453' }}>{step.num}</span>
                      </div>
                      <div>
                        <div className="is-t-m is-text-deep-green">{step.title}</div>
                        {isAct && <p className="is-b-m is-text-o50" style={{ margin: '0.4rem 0 0' }}>{step.desc}</p>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. HOSPITAL FACILITY GALLERY SHOWCASE */}
      <section data-nav-theme="light" className="section-mist" style={{ padding: '5.5rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
            <div>
              <div className="eyebrow-wrappper">
                <div className="eyebrow_dot" />
                <span className="is-caption is-text-deep-green">Velapadi Infrastructure</span>
              </div>
              <h2 className="is-h-m is-text-deep-green">Inside Dhanya Medical Centre</h2>
            </div>
            <Link to="/facilities" className="readmore_wrapper">
              <span>Full Gallery</span>
              <div className="readmore_underline" />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(16rem, 1fr))', gap: '1.5rem' }}>
            {(gallery.length > 0
              ? gallery
              : [
                  { id: 1, title: 'Velapadi Main Exterior', category: 'Facility', image_url: `${IMG_BASE}hospital-exterior.jpg` },
                  { id: 2, title: 'Orthopedic & Joint Suite', category: 'Orthopedics', image_url: `${IMG_BASE}orthopedic-suite.jpg` },
                  { id: 3, title: 'Pediatric Consultation Room', category: 'Pediatrics', image_url: `${IMG_BASE}pediatric-clinic.jpg` },
                  { id: 4, title: 'Diagnostics & Pathology Lab', category: 'Diagnostics', image_url: `${IMG_BASE}diagnostics-lab.jpg` },
                ]
            ).map((item: any) => (
              <div key={item.id} style={{ background: '#ffffff', borderRadius: '1.15rem', overflow: 'hidden', border: '1px solid var(--stroke)' }}>
                <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '13.5rem', objectFit: 'cover', display: 'block' }} />
                <div style={{ padding: '1rem 1.25rem' }}>
                  <div className="is-caption is-text-vibrant-green">{item.category}</div>
                  <div className="is-b-m" style={{ fontWeight: 500, marginTop: '0.2rem' }}>{item.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DEPARTMENTS TABLE */}
      <section data-nav-theme="light" className="section-light-gradient" style={{ padding: '6rem 0' }}>
        <div className="container">
          <div data-scroll-reveal style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 className="is-h-l is-text-deep-green" style={{ marginBottom: '0.75rem' }}>
              Medical departments
            </h2>
            <p className="is-t-s is-text-o50">Specialized clinical units serving Vellore and surrounding communities.</p>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '1rem', border: '1px solid var(--stroke)', overflow: 'hidden' }}>
            <div style={{ background: 'var(--mist)' }} className="pipeline_table_header_grid">
              <div className="is-caption">Department</div>
              <div className="is-caption">Focus Area</div>
              <div className="is-caption">Key Treatments</div>
              <div className="is-caption">Emergency</div>
              <div className="is-caption">Availability</div>
              <div className="is-caption">Action</div>
            </div>

            {departments.map((dept) => (
              <div key={dept.id} className="pipeline_table_row_wrapper">
                <div className="pipeline_table_row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 500 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: '#005453', flexShrink: 0 }} />
                    <span>{dept.name}</span>
                  </div>
                  <div className="is-b-m is-text-o50">{dept.subtitle}</div>
                  <div className="is-b-m is-text-o50">{dept.services.slice(0, 2).join(', ')}</div>
                  <div className="is-b-s" style={{ color: dept.is_emergency_capable ? '#005453' : '#666' }}>
                    {dept.is_emergency_capable ? 'Urgent Triage' : 'Scheduled'}
                  </div>
                  <div className="is-b-m is-text-o50">Mon – Sat</div>
                  <div>
                    <Link to={`/book-appointment?department=${dept.id}`} className="readmore_wrapper is-b-s">
                      <div className="readmore_dots">
                        <div className="readmore_dot" />
                        <div className="readmore_dot" />
                        <div className="readmore_dot" />
                        <div className="readmore_dot" />
                      </div>
                      <span>Book now</span>
                      <div className="readmore_underline" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. DOCTORS DIAMOND CAROUSEL */}
      <section data-nav-theme="light" className="section-mist" style={{ padding: '6rem 0' }}>
        <div className="container">
          <div data-scroll-reveal style={{ marginBottom: '3rem' }}>
            <h2 className="is-h-m is-text-deep-green" style={{ marginBottom: '0.6rem' }}>
              Meet the doctors behind every consultation
            </h2>
            <p className="is-t-s is-text-o50">Dedicated specialists. Patient-first by intention.</p>
          </div>

          <Swiper
            modules={[Autoplay]}
            spaceBetween={24}
            slidesPerView={1.2}
            autoplay={{ delay: 3200, disableOnInteraction: false }}
            breakpoints={{
              640: { slidesPerView: 2.1 },
              1024: { slidesPerView: 3 },
            }}
          >
            {doctors.map((doc) => (
              <SwiperSlide key={doc.id}>
                <div
                  style={{
                    background: '#ffffff',
                    borderRadius: '1.25rem',
                    padding: '1.75rem',
                    border: '1px solid var(--stroke)',
                    textAlign: 'center',
                  }}
                >
                  <div className="team-m_visual">
                    <div className="team-m_square">
                      <div className="team-m_square_inner">
                        <Stethoscope size={52} color="#c6eceb" />
                      </div>
                    </div>
                  </div>
                  <div className="is-t-s is-text-deep-green" style={{ marginBottom: '0.35rem' }}>{doc.name}</div>
                  <div className="is-b-s" style={{ color: 'var(--vibrant-green)', marginBottom: '0.35rem' }}>{doc.qualification}</div>
                  <div className="is-b-s is-text-o50" style={{ marginBottom: '1.25rem' }}>{doc.department_name}</div>
                  <Link to={`/book-appointment?department=${doc.department_id}&doctor=${doc.id}`} className="primary-button">
                    <span>Book Consultation</span>
                    <span className="button_icon is-right">
                      <ArrowRight size={15} />
                    </span>
                  </Link>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      {/* 10. TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section data-nav-theme="light" style={{ padding: '5.5rem 0', background: '#ffffff' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
              <div>
                <div className="eyebrow-wrappper">
                  <div className="eyebrow_dot" />
                  <span className="is-caption is-text-deep-green">Patient Voices</span>
                </div>
                <h2 className="is-h-m is-text-deep-green">Trusted across Vellore</h2>
              </div>
              <Link to="/testimonials" className="readmore_wrapper">
                <span>View all reviews</span>
                <div className="readmore_underline" />
              </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(17rem, 1fr))', gap: '1.5rem' }}>
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  style={{
                    background: 'var(--mist)',
                    borderRadius: '1.25rem',
                    padding: '2rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.25rem', color: '#005453' }}>
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} size={16} fill="#005453" />
                    ))}
                  </div>
                  <p className="is-b-l" style={{ margin: 0 }}>“{t.quote}”</p>
                  <div>
                    <div className="is-b-s is-text-deep-green">{t.patient}</div>
                    <div className="is-caption is-text-o50">{t.department}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
