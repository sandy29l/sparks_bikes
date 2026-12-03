import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Horizontal scroll-snap carousel. Works with touch swipe and keyboard, adds arrow buttons on desktop,
// and hides the arrows when everything already fits. `perView` is the desktop count (tablet 3, small 2, phone 1.15).
export default function BikeCarousel({ children, label = 'Carousel', perView = 4 }) {
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const next = { start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 };
    setEdge((cur) => (cur.start === next.start && cur.end === next.end ? cur : next));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', update); ro.disconnect(); };
  }, [update, children]);

  const go = (dir) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };
  const fits = edge.start && edge.end;

  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={label} style={{ '--per-max': perView }}>
      <div className="carousel-track" ref={ref} tabIndex={0}>
        {Children.toArray(children).map((child, i) => <div className="carousel-item" key={child.key ?? i}>{child}</div>)}
      </div>
      {!fits && (
        <>
          <button type="button" className="carousel-btn prev" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous"><ChevronLeft size={22} /></button>
          <button type="button" className="carousel-btn next" onClick={() => go(1)} disabled={edge.end} aria-label="Next"><ChevronRight size={22} /></button>
        </>
      )}
    </div>
  );
}
