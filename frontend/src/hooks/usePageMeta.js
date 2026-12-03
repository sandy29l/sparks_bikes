import { useEffect } from 'react';
import { BRAND } from '../utils/constants';

export default function usePageMeta(title, description, jsonLd) {
  useEffect(() => {
    document.title = title ? `${title} | ${BRAND}` : `${BRAND} | Premium Motorcycle Showroom`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    if (description) meta.content = description;
    let script;
    if (jsonLd) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
    return () => { if (script) script.remove(); };
  }, [title, description, jsonLd && JSON.stringify(jsonLd)]); // eslint-disable-line react-hooks/exhaustive-deps
}
