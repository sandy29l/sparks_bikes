import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import InteractiveBikeImage from './InteractiveBikeImage';
import useParallax from '../hooks/useParallax';
import { formatINR } from '../utils/format';

// Full-width cinematic band with scroll parallax. Shows a real motorcycle from the database.
export default function PromotionalBanner({ bike }) {
  const ref = useParallax(0.12);
  return (
    <section className="promo" ref={ref} aria-labelledby="promo-title">
      <div className="promo-bg" aria-hidden="true"><span className="promo-orb a" /><span className="promo-orb b" /><span className="promo-lines" /></div>
      <div className="container promo-inner">
        <div className="promo-copy">
          <span className="eyebrow on-dark">{bike ? `${bike.brand} ${bike.model}` : 'Performance'}</span>
          <h2 id="promo-title" className="display">Power has a new definition.</h2>
          <p>Every machine on our floor is chosen for how it feels at the limit and how easy it is to live with. Find the one that matches the way you ride.</p>
          {bike && <p className="promo-price">From {formatINR(bike.finalPrice)}</p>}
          <div className="hero-cta">
            <Link to={bike ? `/bikes/${bike.slug}` : '/bikes'} className="btn btn-primary btn-lg">Explore Now <ArrowRight size={18} /></Link>
          </div>
        </div>
        <div className="promo-visual">
          <InteractiveBikeImage image={bike?.images?.[0]} alt={bike ? `${bike.brand} ${bike.model}` : ''} modelUrl={bike?.modelUrl} aspect="16 / 11" tilt={1.1} />
        </div>
      </div>
    </section>
  );
}
