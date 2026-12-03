import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import api from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import { useWishlist } from '../context/WishlistContext';
import BikeCard from '../components/BikeCard';
import { BikeGridSkeleton, EmptyState, ErrorState } from '../components/ui';

export default function Wishlist() {
  usePageMeta('Wishlist', 'Motorcycles you have saved.');
  const wish = useWishlist();
  const key = wish.ids.join(',');
  const { data, loading, error, reload } = useAsync(() => (key ? api.get('/bikes/by-ids', { params: { ids: key } }).then((r) => r.data.bikes) : Promise.resolve([])), [key]);
  const bikes = (data || []).filter((b) => wish.ids.includes(b._id));
  return (
    <>
      <div className="page-head"><div className="container"><h1>Your wishlist</h1><p>{wish.count} saved {wish.count === 1 ? 'motorcycle' : 'motorcycles'}. Sign in to keep them across devices.</p></div></div>
      <div className="container section-tight" style={{ paddingBottom: 72 }}>
        {error ? <ErrorState message={error} onRetry={reload} />
          : wish.count === 0 ? <EmptyState icon={Heart} title="No saved motorcycles" action={<Link className="btn btn-primary" to="/bikes">Explore bikes</Link>}>Tap the heart on any motorcycle to save it here.</EmptyState>
          : loading && bikes.length === 0 ? <BikeGridSkeleton count={Math.min(wish.count, 4)} />
          : <div className="grid-bikes">{bikes.map((b) => <BikeCard key={b._id} bike={b} />)}</div>}
      </div>
    </>
  );
}
