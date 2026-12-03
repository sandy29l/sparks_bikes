import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Scale, ShoppingCart, CalendarCheck, MessageSquare, Phone, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import api, { errMsg, imgUrl } from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BikeImage from '../components/BikeImage';
import InteractiveBikeImage from '../components/InteractiveBikeImage';
import BikeCard from '../components/BikeCard';
import EnquiryModal from '../components/EnquiryModal';
import { Breadcrumb, EmptyState, ErrorState, Stars, Field } from '../components/ui';
import { formatINR, formatDate, unitPrice, ccText, mileageText } from '../utils/format';

function Reviews({ bike }) {
  const { user } = useAuth();
  const toast = useToast();
  const { data, reload } = useAsync(() => api.get(`/reviews/bike/${bike._id}`).then((r) => r.data), [bike._id]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 5) { toast.error('Write a short review first'); return; }
    setBusy(true);
    try { await api.post(`/reviews/bike/${bike._id}`, { rating, comment }); toast.success('Thanks for your review'); setComment(''); reload(); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <section className="section-tight">
      <div className="row between" style={{ marginBottom: 18 }}>
        <h2>Owner reviews</h2>
        {data && data.count > 0 && <div className="row"><Stars value={data.average} /><b>{data.average}</b><span className="muted">({data.count})</span></div>}
      </div>
      <div className="two-col">
        <div className="stack">
          {data && data.count === 0 && <EmptyState icon={MessageSquare} title="No reviews yet">Be the first to share how this motorcycle rides.</EmptyState>}
          {data?.reviews.map((r) => (
            <div key={r._id} className="card panel"><div className="row between"><b>{r.user?.name || 'Rider'}</b><span className="muted">{formatDate(r.createdAt)}</span></div><Stars value={r.rating} size={15} /><p style={{ marginTop: 8 }}>{r.comment}</p></div>
          ))}
        </div>
        <div className="card panel">
          {user ? (
            <form className="stack" onSubmit={submit}>
              <h3>Write a review</h3>
              <Field label="Rating"><select className="select" value={rating} onChange={(e) => setRating(+e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}</select></Field>
              <Field label="Your review"><textarea className="textarea" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} /></Field>
              <button className="btn btn-primary" disabled={busy}>{busy ? 'Posting...' : 'Post review'}</button>
            </form>
          ) : <div className="stack"><h3>Write a review</h3><p className="muted">Log in to share your experience with this motorcycle.</p><Link className="btn btn-outline" to="/login" state={{ from: `/bikes/${bike.slug}` }}>Log in</Link></div>}
        </div>
      </div>
    </section>
  );
}

export default function BikeDetails() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useAsync(() => api.get(`/bikes/${slug}`).then((r) => r.data), [slug]);
  const wish = useWishlist();
  const cmp = useCompare();
  const cart = useCart();
  const [idx, setIdx] = useState(0);
  const [color, setColor] = useState('');
  const [variant, setVariant] = useState('');
  const [enquiry, setEnquiry] = useState(false);
  const bike = data?.bike;

  useEffect(() => { setIdx(0); setColor(bike?.colors?.[0]?.name || ''); setVariant(bike?.variants?.[0]?.name || ''); }, [bike?._id]); // eslint-disable-line
  const ld = useMemo(() => bike && ({
    '@context': 'https://schema.org', '@type': 'Product', name: `${bike.brand} ${bike.model}`, brand: { '@type': 'Brand', name: bike.brand },
    description: bike.description, image: bike.images?.filter((i) => /^https?:/.test(i)),
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: bike.finalPrice, availability: bike.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  }), [bike]);
  usePageMeta(bike ? `${bike.brand} ${bike.model} price, specs and test ride` : 'Motorcycle', bike && `${bike.brand} ${bike.model}: ${ccText(bike)}, ${bike.power}. Price ${formatINR(bike.finalPrice)}. Book a test ride at Sparks Bikes.`, ld);

  if (loading) return <div className="container section"><div className="detail"><div className="skeleton" style={{ aspectRatio: '4/3' }} /><div className="stack"><div className="skeleton" style={{ height: 40 }} /><div className="skeleton" style={{ height: 120 }} /></div></div></div>;
  if (error) return <div className="container"><ErrorState message={error === 'Motorcycle not found' ? 'This motorcycle is no longer listed.' : error} onRetry={reload} /><div style={{ textAlign: 'center' }}><Link className="btn btn-primary" to="/bikes">Browse all bikes</Link></div></div>;

  const images = bike.images?.length ? bike.images : [''];
  const price = unitPrice(bike, variant);
  const list = bike.variants?.find((v) => v.name === variant)?.price || bike.price;
  const offer = bike.offer?.active && bike.offer.discountPercent > 0;
  const out = bike.stock < 1;
  const liked = wish.has(bike._id);
  const comparing = cmp.has(bike._id);
  const go = (d) => setIdx((i) => (i + d + images.length) % images.length);
  const specs = [
    ['Engine capacity', ccText(bike)], ['Maximum power', bike.power], ['Maximum torque', bike.torque],
    [bike.fuelType === 'Electric' ? 'Range' : 'Mileage', mileageText(bike)], ['Transmission', bike.transmission],
    [bike.fuelType === 'Electric' ? 'Battery capacity' : 'Fuel capacity', bike.fuelCapacity ? `${bike.fuelCapacity} ${bike.fuelType === 'Electric' ? 'kWh' : 'litres'}` : ''],
    ['Brakes', bike.brakes], ['ABS', bike.abs], ['Kerb weight', bike.kerbWeight ? `${bike.kerbWeight} kg` : ''], ['Fuel type', bike.fuelType], ['Warranty', bike.warranty],
  ].filter(([, v]) => v);

  return (
    <>
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'All Bikes', to: '/bikes' }, ...(bike.category ? [{ label: bike.category.name, to: `/bikes?category=${bike.category.slug}` }] : []), { label: `${bike.brand} ${bike.model}` }]} />
      <div className="container detail">
        <div>
          <div className="gallery-main">
            <InteractiveBikeImage
              key={`${bike._id}-${idx}`}
              className="ibi-fade"
              image={images[idx]}
              alt={`${bike.brand} ${bike.model} photo ${idx + 1}`}
              modelUrl={bike.modelUrl}
              loading="eager"
              aspect="4 / 3"
              gyro
            >
              {images.length > 1 && <>
                <button className="arrow" style={{ left: 12 }} onClick={() => go(-1)} aria-label="Previous photo"><ChevronLeft size={22} /></button>
                <button className="arrow" style={{ right: 12 }} onClick={() => go(1)} aria-label="Next photo"><ChevronRight size={22} /></button>
              </>}
            </InteractiveBikeImage>
          </div>
          {images.length > 1 && <div className="gallery-thumbs">{images.slice(0, 5).map((src, i) => <button key={i} className={`thumb ${i === idx ? 'on' : ''}`} onClick={() => setIdx(i)} aria-label={`Show photo ${i + 1}`}><BikeImage src={src} alt="" /></button>)}</div>}
        </div>

        <div className="buy">
          <div>
            <div className="row" style={{ gap: 8, marginBottom: 6 }}>
              <span className="muted" style={{ fontWeight: 600 }}>{bike.brand}</span>
              <span className={`badge ${out ? 'badge-bad' : bike.stock <= 5 ? 'badge-warn' : 'badge-ok'}`}>{bike.availability}</span>
              {offer && <span className="badge badge-accent">{bike.offer.label || `${bike.offer.discountPercent}% off`}</span>}
            </div>
            <h1 style={{ fontSize: 'clamp(2.2rem,4vw,3.2rem)' }}>{bike.model}</h1>
          </div>
          <div><div className="price">{formatINR(price)}{offer && <s>{formatINR(list)}</s>}</div><span className="hint">Ex-showroom price. On-road price depends on your city and registration.</span></div>
          {bike.description && <p className="muted">{bike.description}</p>}
          {bike.variants?.length > 0 && <div><div className="label" style={{ marginBottom: 8 }}>Variant</div>
            <div className="swatches">{bike.variants.map((v) => <button key={v.name} className={`swatch ${variant === v.name ? 'on' : ''}`} style={{ padding: '8px 14px' }} onClick={() => setVariant(v.name)} aria-pressed={variant === v.name}>{v.name} · {formatINR(v.price)}</button>)}</div></div>}
          {bike.colors?.length > 0 && <div><div className="label" style={{ marginBottom: 8 }}>Colour: {color}</div>
            <div className="swatches">{bike.colors.map((c) => <button key={c.name} className={`swatch ${color === c.name ? 'on' : ''}`} onClick={() => setColor(c.name)} aria-pressed={color === c.name}><i style={{ background: c.hex }} />{c.name}</button>)}</div></div>}
          <div className="btn-row">
            <Link to={`/test-ride?bike=${bike._id}`} className="btn btn-primary btn-lg"><CalendarCheck size={18} />Book Test Ride</Link>
            <button className="btn btn-outline btn-lg" onClick={() => setEnquiry(true)}><MessageSquare size={18} />Enquire Now</button>
            <button className="btn btn-dark btn-lg" disabled={out} onClick={() => cart.add(bike, { color, variant })}><ShoppingCart size={18} />{out ? 'Out of stock' : cart.has(bike._id) ? 'Update cart' : 'Add to cart'}</button>
            {cart.has(bike._id) && <Link to="/cart" className="btn btn-outline btn-lg">Go to cart</Link>}
            <button className="btn btn-outline" onClick={() => wish.toggle(bike)} aria-pressed={liked}><Heart size={18} fill={liked ? 'var(--accent)' : 'none'} color={liked ? 'var(--accent)' : 'currentColor'} />{liked ? 'Wishlisted' : 'Add to Wishlist'}</button>
            <button className="btn btn-outline" onClick={() => cmp.toggle(bike)} aria-pressed={comparing}>{comparing ? <Check size={18} /> : <Scale size={18} />}{comparing ? 'In compare' : 'Add to Compare'}</button>
            <Link to={`/contact?bike=${encodeURIComponent(`${bike.brand} ${bike.model}`)}`} className="btn btn-ghost full" style={{ gridColumn: '1 / -1' }}><Phone size={18} />Contact Showroom</Link>
          </div>
        </div>
      </div>

      <div className="container">
        <section className="section-tight">
          <h2 style={{ marginBottom: 18 }}>Specifications</h2>
          <div className="card"><table className="spec-table"><tbody>{specs.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
            {bike.colors?.length > 0 && <tr><th scope="row">Available colours</th><td>{bike.colors.map((c) => c.name).join(', ')}</td></tr>}
            {bike.variants?.length > 0 && <tr><th scope="row">Available variants</th><td>{bike.variants.map((v) => `${v.name} (${formatINR(v.price)})`).join(', ')}</td></tr>}</tbody></table></div>
        </section>
        <Reviews bike={bike} />
        {data.similar.length > 0 && (
          <section className="section-tight" style={{ paddingBottom: 72 }}>
            <h2 style={{ marginBottom: 18 }}>Similar motorcycles</h2>
            <div className="grid-bikes">{data.similar.map((b) => <BikeCard key={b._id} bike={b} />)}</div>
          </section>
        )}
      </div>
      {enquiry && <EnquiryModal bike={bike} onClose={() => setEnquiry(false)} />}
    </>
  );
}
