import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import './styles/polpharma-design.css';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CookieConsent } from './components/CookieConsent';
import { HomePage } from './pages/HomePage';
import { BookAppointmentPage } from './pages/BookAppointmentPage';
import { TrackAppointmentPage } from './pages/TrackAppointmentPage';
import { PatientPortalPage } from './pages/PatientPortalPage';
import {
  AboutPage,
  ContactPage,
  DepartmentsPage,
  DoctorsPage,
  EmergencyPage,
  FacilitiesPage,
  TestimonialsPage,
} from './pages/HospitalPages';
import { LegalPage } from './pages/LegalPage';

function ScrollManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollManager />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/facilities" element={<FacilitiesPage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="/testimonials" element={<TestimonialsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/book-appointment" element={<BookAppointmentPage />} />
          <Route path="/track-appointment" element={<TrackAppointmentPage />} />
          <Route path="/patient-portal" element={<PatientPortalPage />} />
          <Route path="/legal/:slug" element={<LegalPage />} />
        </Routes>
      </main>
      <Footer />
      <CookieConsent />
    </BrowserRouter>
  );
}
