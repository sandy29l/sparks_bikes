import { Link } from 'react-router-dom';
import { Quote } from 'lucide-react';
import api from '../services/api';
import useAsync from '../hooks/useAsync';
import BikeCarousel from './BikeCarousel';
import { Reveal, Stars } from './ui';
import { TESTIMONIALS } from '../utils/constants';

// Shows the latest real customer reviews (GET /api/reviews/recent). Until the first reviews exist it falls back
// to the showroom's existing sample testimonials so the section is never empty.
export default function ReviewCarousel() {
  const { data } = useAsync(() => api.get('/reviews/recent').then((r) => r.data), []);
  const real = data?.reviews?.length > 0;
  const items = real
    ? data.reviews.map((r) => ({ id: r._id, rating: r.rating, text: r.comment, name: r.user?.name || 'Rider', bike: r.bike }))
    : TESTIMONIALS.map((t) => ({ id: t.name, rating: 5, text: t.text, name: t.name, bikeText: `Bought a ${t.bike}` }));

  return (
    <section className="section">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">Rider reviews</span>
            <h2 className="display" style={{ marginTop: 10 }}>What riders say.</h2>
          </div>
        </Reveal>
        <Reveal>
          <BikeCarousel label="Customer reviews" perView={3}>
            {items.map((r) => (
              <figure key={r.id} className="card quote review-card">
                <Quote size={26} color="var(--accent)" />
                <Stars value={r.rating} />
                <blockquote>{r.text}</blockquote>
                <figcaption>
                  <b>{r.name}</b><br />
                  <span className="muted" style={{ fontSize: '.88rem' }}>
                    {r.bike ? <Link to={`/bikes/${r.bike.slug}`}>{r.bike.brand} {r.bike.model}</Link> : r.bikeText}
                  </span>
                </figcaption>
              </figure>
            ))}
          </BikeCarousel>
        </Reveal>
      </div>
    </section>
  );
}
