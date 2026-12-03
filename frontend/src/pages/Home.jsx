import { Link } from 'react-router-dom';
import { ShieldCheck, Store, Landmark, Gauge, Wrench, Headset } from 'lucide-react';
import api from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import { useCategories } from '../hooks/useShared';
import BikeCard from '../components/BikeCard';
import HeroSection from '../components/HeroSection';
import CategorySection from '../components/CategorySection';
import FeaturedBikes from '../components/FeaturedBikes';
import PromotionalBanner from '../components/PromotionalBanner';
import NewArrivals from '../components/NewArrivals';
import TestRideBanner from '../components/TestRideBanner';
import ReviewCarousel from '../components/ReviewCarousel';
import { Reveal, BikeGridSkeleton, ErrorState } from '../components/ui';
import { Newsletter } from '../components/Footer';

const FEATURES = [
  [ShieldCheck, 'Genuine motorcycles', 'Every bike is sourced directly from the manufacturer with full documentation.'],
  [Store, 'Trusted dealership', 'A multi-brand showroom with transparent pricing and no surprises at delivery.'],
  [Landmark, 'Easy financing', 'Low-paperwork loans and clear EMI options from partner banks.'],
  [Gauge, 'Test ride facility', 'Ride before you decide. Pick a slot online and the bike will be ready.'],
  [Wrench, 'Expert assistance', 'Product specialists who ride, to help you choose the right machine.'],
  [Headset, 'Customer support', 'Service bookings, accessories and warranty help from one team.'],
];

// De-duplicate bikes by id while keeping order.
const uniq = (list) => { const seen = new Set(); return list.filter((b) => b && !seen.has(b._id) && seen.add(b._id)); };

export default function Home() {
  usePageMeta('', 'Browse new motorcycles from top brands, compare specs, book a test ride and buy online at Sparks Bikes.');
  const { data, loading, error, reload } = useAsync(() => api.get('/bikes/home').then((r) => r.data), []);
  const cats = useCategories();

  const featured = data?.featured || [];
  const trending = data?.trending || [];
  const bestSellers = data?.bestSellers || [];
  const newArrivals = data?.newArrivals || [];
  const offers = data?.offers || [];

  const heroBikes = uniq([...featured, ...trending, ...bestSellers, ...newArrivals]).slice(0, 3);
  const featuredList = uniq([...featured, ...bestSellers, ...trending, ...newArrivals]).slice(0, 4);
  const heroIds = new Set(heroBikes.map((b) => b._id));
  const promoBike = uniq([...trending, ...bestSellers, ...newArrivals, ...featured]).find((b) => !heroIds.has(b._id)) || heroBikes[0];
  const bannerBike = uniq([...bestSellers, ...trending, ...featured]).find((b) => b._id !== promoBike?._id) || promoBike;

  return (
    <>
      <HeroSection bikes={heroBikes} />
      <CategorySection categories={cats} />

      {loading && <section className="section section-alt"><div className="container"><BikeGridSkeleton count={4} /></div></section>}
      {error && <div className="container"><ErrorState message={error} onRetry={reload} /></div>}

      {data && (
        <>
          <FeaturedBikes alt bikes={featuredList} title="Engineered to perform." text="Hand-picked motorcycles that define what the showroom stands for." to="/bikes?flag=featured" />
          <PromotionalBanner bike={promoBike} />
          <FeaturedBikes eyebrow="This week" title="Trending bikes" text="What riders are looking at right now." bikes={trending} to="/bikes?sort=popularity" />
          <FeaturedBikes alt eyebrow="Rider favourites" title="Best sellers" bikes={bestSellers} to="/bikes?flag=bestSeller" />
          <NewArrivals bikes={newArrivals.slice(0, 8)} />
          {offers.length > 0 && (
            <>
              <section className="offer-band"><div className="container" style={{ padding: '36px 24px' }}><Reveal><h2>Special offers</h2><p style={{ opacity: .9, marginTop: 6 }}>Limited-time savings on selected models while stock lasts.</p></Reveal></div></section>
              <section className="section"><div className="container"><Reveal className="grid-bikes">{offers.map((b) => <BikeCard key={b._id} bike={b} />)}</Reveal><div style={{ marginTop: 24 }}><Link to="/bikes?flag=offer" className="btn btn-outline">See all offers</Link></div></div></section>
            </>
          )}
        </>
      )}

      <section className="section section-alt">
        <div className="container">
          <Reveal className="section-head"><div><span className="eyebrow">Why Sparks Bikes</span><h2 className="display" style={{ marginTop: 10 }}>Why choose us.</h2></div></Reveal>
          <Reveal className="features six">
            {FEATURES.map(([Icon, t, d]) => (
              <div key={t} className="card feature"><div className="ico"><Icon size={22} /></div><h3>{t}</h3><p>{d}</p></div>
            ))}
          </Reveal>
        </div>
      </section>

      <TestRideBanner bike={bannerBike} />
      <ReviewCarousel />

      <section className="section section-alt">
        <div className="container">
          <Reveal className="row between" style={{ alignItems: 'center', gap: 32 }}>
            <div style={{ maxWidth: 520 }}><h2>Be first to know</h2><p className="muted" style={{ marginTop: 8 }}>New arrivals, launch offers and test ride events, once or twice a month. Unsubscribe any time.</p></div>
            <div style={{ flex: '1 1 380px', display: 'flex', justifyContent: 'flex-end' }}><Newsletter /></div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
