import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import InteractiveBikeImage from './InteractiveBikeImage';
import { formatINR, ccText } from '../utils/format';

// Full-screen hero. `bikes` comes from the database (featured first); the first one is shown, the rest can be picked.
export default function HeroSection({ bikes = [] }) {
  const [i, setI] = useState(0);
  const bike = bikes[Math.min(i, bikes.length - 1)];
  const name = bike ? `${bike.brand} ${bike.model}` : 'Motorcycle';

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-ring" />
        <span className="hero-slash" />
        <span className="hero-mark">Sparks</span>
      </div>
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="eyebrow">Premium motorcycle showroom</span>
          <h1 id="hero-title">Built to <em>rule</em> the road.</h1>
          <p className="lead">Experience extraordinary performance, precision engineering, and the freedom of every ride.</p>
          <div className="hero-cta">
            <Link to="/bikes" className="btn btn-primary btn-lg">Explore Collection <ArrowRight size={18} /></Link>
            <Link to="/test-ride" className="btn btn-outline btn-lg"><CalendarCheck size={18} />Book Test Ride</Link>
          </div>
        </div>

        <div className="hero-visual">
          <InteractiveBikeImage
            key={bike?._id || 'placeholder'}
            className="ibi-fade"
            image={bike?.images?.[0]}
            alt={bike ? name : ''}
            modelUrl={bike?.modelUrl}
            loading="eager"
            aspect="16 / 11"
            gyro
          />
          {bike && (
            <div className="hero-info">
              <div>
                <small className="muted">{bike.brand}</small>
                <h2>{bike.model}</h2>
              </div>
              <dl className="hero-stats">
                <div><dt>Engine</dt><dd>{ccText(bike)}</dd></div>
                <div><dt>Max power</dt><dd>{bike.power || '-'}</dd></div>
                <div><dt>Starting price</dt><dd>{formatINR(bike.finalPrice)}</dd></div>
              </dl>
              <Link to={`/bikes/${bike.slug}`} className="btn btn-dark btn-sm">View Details <ArrowRight size={15} /></Link>
            </div>
          )}
          {bikes.length > 1 && (
            <div className="hero-dots" role="group" aria-label="Choose featured motorcycle">
              {bikes.map((b, n) => (
                <button key={b._id} type="button" className={`hero-dot ${n === i ? 'on' : ''}`} onClick={() => setI(n)} aria-pressed={n === i} aria-label={`Show ${b.brand} ${b.model}`}>
                  {String(n + 1).padStart(2, '0')}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
