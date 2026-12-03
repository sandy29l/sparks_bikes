import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BikeCard from './BikeCard';
import { Reveal } from './ui';

export default function NewArrivals({ bikes }) {
  if (!bikes?.length) return null;
  return (
    <section className="section section-alt">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <span className="eyebrow">Just landed</span>
            <h2 className="display" style={{ marginTop: 10 }}>New arrivals.</h2>
            <p>The latest motorcycles to reach the showroom floor.</p>
          </div>
          <Link to="/bikes?sort=newest" className="btn btn-outline btn-sm">View all <ArrowRight size={15} /></Link>
        </Reveal>
        <Reveal className="grid-bikes">{bikes.map((b) => <BikeCard key={b._id} bike={b} />)}</Reveal>
      </div>
    </section>
  );
}
