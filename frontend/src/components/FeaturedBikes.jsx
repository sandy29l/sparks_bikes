import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BikeCard from './BikeCard';
import BikeCarousel from './BikeCarousel';
import { Reveal } from './ui';

// A titled carousel of BikeCards. Used for featured, trending and best-selling machines.
export default function FeaturedBikes({ bikes, title = 'Engineered to perform.', text, eyebrow = 'Featured machines', to = '/bikes?flag=featured', alt = false, perView = 4 }) {
  if (!bikes?.length) return null;
  return (
    <section className={`section ${alt ? 'section-alt' : ''}`}>
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2 className="display" style={{ marginTop: 10 }}>{title}</h2>
            {text && <p>{text}</p>}
          </div>
          {to && <Link to={to} className="btn btn-outline btn-sm">View all <ArrowRight size={15} /></Link>}
        </Reveal>
        <Reveal>
          <BikeCarousel label={title} perView={perView}>
            {bikes.map((b) => <BikeCard key={b._id} bike={b} />)}
          </BikeCarousel>
        </Reveal>
      </div>
    </section>
  );
}
