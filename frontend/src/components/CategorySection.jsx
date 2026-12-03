import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import InteractiveBikeImage from './InteractiveBikeImage';
import { Reveal } from './ui';

// Categories come from the database, so whatever the admin creates (Super Sport, Cruiser, Electric...) appears here.
export default function CategorySection({ categories = [] }) {
  if (!categories.length) return null;
  return (
    <section className="section" id="categories">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">The collection</span>
            <h2 className="display" style={{ marginTop: 10 }}>Find your machine.</h2>
            <p>From city streets to open highways and the track, start with the kind of riding you do.</p>
          </div>
          <Link to="/bikes" className="btn btn-outline btn-sm">All bikes <ArrowRight size={15} /></Link>
        </Reveal>
        <Reveal className="cat-grid2">
          {categories.map((c) => (
            <Link key={c._id} to={`/bikes?category=${c.slug}`} className="cat-card">
              <div className="cat-media"><InteractiveBikeImage image={c.image} alt={`${c.name} motorcycles`} aspect="4 / 3" tilt={0.7} hoverScale={1.03} /></div>
              <div className="cat-body">
                <div>
                  <h3>{c.name}</h3>
                  {c.description && <p className="muted">{c.description}</p>}
                  <small className="muted">{c.bikeCount} {c.bikeCount === 1 ? 'model' : 'models'}</small>
                </div>
                <span className="cat-go" aria-hidden="true"><ArrowRight size={18} /></span>
              </div>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
