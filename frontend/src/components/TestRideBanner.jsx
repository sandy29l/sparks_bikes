import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import InteractiveBikeImage from './InteractiveBikeImage';
import { Reveal } from './ui';

// Links into the existing /test-ride booking form (which posts to the existing bookings API).
export default function TestRideBanner({ bike }) {
  const to = bike ? `/test-ride?bike=${bike._id}` : '/test-ride';
  return (
    <section className="section">
      <div className="container">
        <Reveal className="tr-banner">
          <div>
            <span className="eyebrow on-dark">Test ride facility</span>
            <h2 className="display" style={{ marginTop: 12 }}>Feel the power. Take the ride.</h2>
            <p>Pick a motorcycle, choose a slot and we will have it ready for you. No pressure, just the road.</p>
            <Link to={to} className="btn btn-dark btn-lg" style={{ marginTop: 24 }}><CalendarCheck size={18} />BOOK A TEST RIDE</Link>
          </div>
          <div className="tr-visual">
            <InteractiveBikeImage image={bike?.images?.[0]} alt={bike ? `${bike.brand} ${bike.model}` : ''} aspect="16 / 11" tilt={1} feather />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
