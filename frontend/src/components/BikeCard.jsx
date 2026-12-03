import { Link } from 'react-router-dom';
import { Heart, Scale, Check } from 'lucide-react';
import InteractiveBikeImage from './InteractiveBikeImage';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { formatINR, ccText } from '../utils/format';

export default function BikeCard({ bike }) {
  const wish = useWishlist();
  const cmp = useCompare();
  const liked = wish.has(bike._id);
  const comparing = cmp.has(bike._id);
  const out = bike.stock < 1;
  const offer = bike.offer?.active && bike.offer.discountPercent > 0;
  const to = `/bikes/${bike.slug}`;
  const electric = bike.fuelType === 'Electric';

  return (
    <article className="card bike-card">
      <Link to={to} className="bike-media" aria-label={`${bike.brand} ${bike.model}`}>
        <InteractiveBikeImage image={bike.images?.[0]} alt={`${bike.brand} ${bike.model}`} modelUrl={bike.modelUrl} aspect="1 / 0.92" tilt={0.85}>
          <div className="media-badges">
            {offer && <span className="badge badge-accent">{bike.offer.discountPercent}% off</span>}
            <span className={`badge ${out ? 'badge-bad' : bike.stock <= 5 ? 'badge-warn' : 'badge-dark'}`}>{bike.availability}</span>
            {bike.fuelType !== 'Petrol' && <span className="badge badge-dark">{bike.fuelType}</span>}
          </div>
        </InteractiveBikeImage>
      </Link>
      <button type="button" className={`fav ${liked ? 'on' : ''}`} onClick={() => wish.toggle(bike)} aria-pressed={liked} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}>
        <Heart size={18} />
      </button>
      <div className="bike-body">
        <div>
          <div className="bike-brand">{bike.brand}</div>
          <h3 className="bike-title"><Link to={to}>{bike.model}</Link></h3>
        </div>
        <div className="price">{formatINR(bike.finalPrice)}{offer && <s>{formatINR(bike.price)}</s>}</div>
        <div className="specs">
          <div><span>Engine</span><b>{ccText(bike)}</b></div>
          <div><span>Power</span><b>{bike.power || '-'}</b></div>
          <div><span>{electric ? 'Range' : 'Mileage'}</span><b>{electric ? `${bike.rangeKm} km` : `${bike.mileage} km/l`}</b></div>
        </div>
        <div className="card-actions">
          <Link to={to} className="btn btn-primary btn-sm">View Details</Link>
          <button type="button" className={`btn btn-sm ${comparing ? 'btn-dark' : 'btn-outline'}`} onClick={() => cmp.toggle(bike)} aria-pressed={comparing} title="Compare">
            {comparing ? <Check size={15} /> : <Scale size={15} />}<span className="compare-label"> Compare</span>
          </button>
        </div>
      </div>
    </article>
  );
}
