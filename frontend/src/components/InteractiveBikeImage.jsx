import { memo, useEffect, useRef, useState } from 'react';
import BikeImage from './BikeImage';
import { enableGyro, gyroNeedsPermission, subscribeGyro } from '../utils/gyro';

/*
 * InteractiveBikeImage: the one image component used for every motorcycle on the site.
 *
 * Default mode is a flat image with a cursor-driven 3D tilt (CSS perspective + rotateX/rotateY/translateZ).
 * That is an effect, not a real 3D model. If you pass `modelUrl` (a .glb/.gltf) the component lazy-loads
 * Google's <model-viewer> (built on Three.js) and shows the real model instead, falling back to the image.
 *
 * Props
 *   image        image path or URL from the bike record (resolved by BikeImage)
 *   alt          accessible description
 *   position     CSS object-position for the photo (default 'center')
 *   tilt         tilt intensity multiplier (1 = up to 12deg left/right and 8deg up/down)
 *   hoverScale   scale while the pointer is over the image (default 1.04)
 *   shadow       floor-shadow intensity 0 to 1.5 (default 1)
 *   modelUrl     optional .glb/.gltf URL for genuine 3D
 *   gyro         enable gyroscope tilt on touch devices (iOS asks permission on first tap)
 *   aspect       CSS aspect-ratio for the container (default '4 / 3')
 *   feather      softly fade photo edges into the background (default true)
 *   children     overlay content (badges, arrows) that stays flat and does not tilt
 *
 * Movement is written straight to CSS variables inside requestAnimationFrame, so moving the pointer never
 * re-renders React. Frames, listeners and the gyro subscription are cleaned up on unmount.
 */

const MAX_X = 8; // degrees, rotateX (cursor up / down)
const MAX_Y = 12; // degrees, rotateY (cursor left / right)
const EASE = 0.14; // 0..1, higher is snappier
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const prefersReduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let modelViewerPromise;
const MODEL_VIEWER_SRC = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
function loadModelViewer() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.customElements?.get('model-viewer')) return Promise.resolve(true);
  modelViewerPromise ||= new Promise((resolve) => {
    const s = document.createElement('script');
    s.type = 'module';
    s.src = MODEL_VIEWER_SRC;
    s.onload = () => resolve(true);
    s.onerror = () => { modelViewerPromise = undefined; resolve(false); };
    document.head.appendChild(s);
  });
  return modelViewerPromise;
}

function InteractiveBikeImage({
  image, alt, position = 'center', tilt = 1, hoverScale = 1.04, shadow = 1, modelUrl, gyro = false,
  aspect = '4 / 3', feather = true, loading, className = '', children,
}) {
  const root = useRef(null);
  const s = useRef({ cx: 0, cy: 0, cs: 1, tx: 0, ty: 0, ts: 1, raf: 0, pointer: false, visible: true });
  const [model, setModel] = useState(false);

  // Smoothly ease the current values toward the targets and publish them as CSS variables.
  useEffect(() => {
    const st = s.current;
    const el = root.current;
    const frame = () => {
      st.raf = 0;
      st.cx += (st.tx - st.cx) * EASE;
      st.cy += (st.ty - st.cy) * EASE;
      st.cs += (st.ts - st.cs) * EASE;
      el.style.setProperty('--nx', st.cx.toFixed(4));
      el.style.setProperty('--ny', st.cy.toFixed(4));
      el.style.setProperty('--rx', `${(-st.cy * MAX_X * tilt).toFixed(3)}deg`);
      el.style.setProperty('--ry', `${(st.cx * MAX_Y * tilt).toFixed(3)}deg`);
      el.style.setProperty('--sc', st.cs.toFixed(4));
      const settled = Math.abs(st.tx - st.cx) < 0.001 && Math.abs(st.ty - st.cy) < 0.001 && Math.abs(st.ts - st.cs) < 0.0005;
      if (!settled) st.raf = requestAnimationFrame(frame);
    };
    st.kick = () => { if (!st.raf) st.raf = requestAnimationFrame(frame); };
    return () => { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; };
  }, [tilt]);

  // Gyroscope support: only while visible, only on touch devices, never fights an active touch.
  useEffect(() => {
    if (!gyro || prefersReduced()) return undefined;
    const st = s.current;
    if (!gyroNeedsPermission()) enableGyro();
    const io = new IntersectionObserver(([e]) => { st.visible = e.isIntersecting; });
    io.observe(root.current);
    const off = subscribeGyro((nx, ny) => {
      if (st.pointer || !st.visible) return;
      st.tx = nx * 0.6; st.ty = ny * 0.6; st.ts = 1; st.kick?.();
    });
    return () => { io.disconnect(); off(); };
  }, [gyro]);

  useEffect(() => {
    if (!modelUrl) { setModel(false); return undefined; }
    let on = true;
    loadModelViewer().then((ok) => on && setModel(ok));
    return () => { on = false; };
  }, [modelUrl]);

  const onMove = (e) => {
    if (prefersReduced() || model) return;
    const st = s.current;
    const r = root.current.getBoundingClientRect();
    const k = e.pointerType === 'touch' ? 0.6 : 1; // gentler for touch
    st.pointer = true;
    st.tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1) * k;
    st.ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1) * k;
    st.ts = hoverScale;
    st.kick?.();
  };
  const reset = () => {
    const st = s.current;
    st.pointer = false; st.tx = 0; st.ty = 0; st.ts = 1; st.kick?.();
  };

  return (
    <div
      ref={root}
      className={`ibi ${className}`}
      style={{ aspectRatio: aspect, '--shadow': shadow }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onPointerUp={(e) => { if (e.pointerType === 'touch') reset(); }}
      onClick={gyro && gyroNeedsPermission() ? () => enableGyro() : undefined}
    >
      <div className="ibi-stage">
        <div className="ibi-shadow" aria-hidden="true" />
        {model && modelUrl ? (
          <model-viewer src={modelUrl} alt={alt} camera-controls="true" interaction-prompt="none" shadow-intensity="1" touch-action="pan-y" />
        ) : (
          <div className="ibi-plane">
            <BikeImage
              src={image}
              alt={alt}
              loading={loading}
              decoding="async"
              draggable={false}
              className={`ibi-img ${feather ? 'feather' : ''}`}
              style={{ objectFit: 'contain', objectPosition: position }}
            />
          </div>
        )}
      </div>
      {children && <div className="ibi-overlay">{children}</div>}
    </div>
  );
}

export default memo(InteractiveBikeImage);
