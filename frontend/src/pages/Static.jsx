import { Link } from 'react-router-dom';
import { ShieldCheck, Gauge, Users, Wrench } from 'lucide-react';
import usePageMeta from '../hooks/usePageMeta';
import { EmptyState } from '../components/ui';
import { BRAND } from '../utils/constants';

export function About() {
  usePageMeta('About us', 'Sparks Bikes is a multi-brand motorcycle showroom focused on honest pricing, test rides and after-sales care.');
  const pts = [[ShieldCheck, 'Honest pricing', 'Ex-showroom prices are shown upfront. Offers are real and time-bound.'], [Gauge, 'Ride first', 'Every motorcycle on this site can be test ridden before you commit.'], [Users, 'People who ride', 'Our advisers ride what they sell, so the advice is practical.'], [Wrench, 'After-sales care', 'Service, accessories and warranty support under one roof.']];
  return (
    <>
      <div className="page-head"><div className="container"><h1>About {BRAND}</h1><p>A showroom built around the test ride.</p></div></div>
      <div className="container section" style={{ maxWidth: 900 }}>
        <p style={{ fontSize: '1.15rem' }}>{BRAND} started with a simple idea: choosing a motorcycle should feel like riding one, not like reading a brochure. We stock bikes across sports, super, street, cruiser, adventure, commuter and electric segments, and we let you compare them, ride them and buy them without pressure.</p>
        <div className="features" style={{ marginTop: 36 }}>{pts.map(([Icon, t, d]) => <div key={t} className="card feature"><div className="ico"><Icon size={22} /></div><h3>{t}</h3><p>{d}</p></div>)}</div>
        <div className="row" style={{ marginTop: 36 }}><Link className="btn btn-primary btn-lg" to="/test-ride">Book a test ride</Link><Link className="btn btn-outline btn-lg" to="/contact">Visit a showroom</Link></div>
      </div>
    </>
  );
}

const Section = ({ t, children }) => <section style={{ marginTop: 28 }}><h3 style={{ marginBottom: 8 }}>{t}</h3><p className="muted">{children}</p></section>;

export function Privacy() {
  usePageMeta('Privacy policy');
  return (
    <div className="container section" style={{ maxWidth: 780 }}>
      <h1>Privacy policy</h1><p className="muted" style={{ marginTop: 8 }}>Template text. Have it reviewed against the laws that apply to your business before publishing.</p>
      <Section t="What we collect">Name, email, phone number and the details you enter in test ride bookings, enquiries and orders. If you create an account, we also store a securely hashed password.</Section>
      <Section t="How we use it">To confirm bookings, reply to enquiries, process orders and provide after-sales support. We do not sell your personal data.</Section>
      <Section t="Payments">Online payments are handled by Razorpay. Card and UPI details are entered on Razorpay's secure checkout and never reach our servers.</Section>
      <Section t="Your choices">You can update your details from your account page, or contact the showroom to have your data corrected or deleted.</Section>
    </div>
  );
}

export function Terms() {
  usePageMeta('Terms and conditions');
  return (
    <div className="container section" style={{ maxWidth: 780 }}>
      <h1>Terms and conditions</h1><p className="muted" style={{ marginTop: 8 }}>Template text. Have it reviewed by a lawyer before publishing.</p>
      <Section t="Pricing and availability">Prices shown are ex-showroom and may change without notice. Availability is subject to stock at the time the showroom confirms your order.</Section>
      <Section t="Test rides">A valid driving licence is required. The showroom may decline or reschedule a test ride for safety or availability reasons.</Section>
      <Section t="Orders and payment">An order is confirmed once the showroom accepts it. Pay-at-showroom orders reserve the motorcycle but may be released if you do not complete payment within the time agreed with the showroom.</Section>
      <Section t="Warranty">Warranty terms are set by the manufacturer and listed on each motorcycle's page.</Section>
    </div>
  );
}

export function NotFound() {
  usePageMeta('Page not found');
  return <div className="container section"><EmptyState title="We could not find that page" action={<Link className="btn btn-primary" to="/">Back to home</Link>}>The link may be outdated, or the motorcycle may no longer be listed.</EmptyState></div>;
}
