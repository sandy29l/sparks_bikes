import { useState } from 'react';
import { imgUrl } from '../services/api';

export function BikeFallback({ label }) {
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={label || 'Motorcycle'} preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="bf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#23262b" /><stop offset="1" stopColor="#101214" /></linearGradient></defs>
      <rect width="400" height="300" fill="url(#bf)" />
      <g fill="none" stroke="#ff5a2c" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity=".9">
        <circle cx="120" cy="190" r="42" /><circle cx="290" cy="190" r="42" />
        <path d="M120 190 165 130h55l30 60M165 130l-15-24h-28M220 130l18-28h32M205 162h-40" />
      </g>
    </svg>
  );
}

export default function BikeImage({ src, alt, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <BikeFallback label={alt} />;
  return <img src={imgUrl(src)} alt={alt} loading="lazy" onError={() => setFailed(true)} {...rest} />;
}
