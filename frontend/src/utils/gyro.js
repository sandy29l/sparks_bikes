// Shared device-orientation (gyroscope) feed for InteractiveBikeImage.
// Only active on touch devices, and on iOS only after the rider grants permission.
const subs = new Set();
let enabled = false;
let listening = false;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const onOrient = (e) => {
  if (e.gamma == null || e.beta == null) return;
  // gamma: left/right tilt, beta: front/back tilt (about 45 degrees when a phone is held naturally)
  const nx = clamp(e.gamma / 30, -1, 1);
  const ny = clamp((e.beta - 45) / 30, -1, 1);
  subs.forEach((fn) => fn(nx, ny));
};

export const gyroSupported = () =>
  typeof window !== 'undefined' && 'DeviceOrientationEvent' in window && !!window.matchMedia?.('(pointer: coarse)').matches;

export const gyroNeedsPermission = () =>
  typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';

// On iOS this must be called from a user gesture (a tap). Elsewhere it simply starts listening.
export async function enableGyro() {
  if (enabled || !gyroSupported()) return enabled;
  try {
    if (gyroNeedsPermission()) {
      const result = await DeviceOrientationEvent.requestPermission();
      if (result !== 'granted') return false;
    }
    if (!listening) { window.addEventListener('deviceorientation', onOrient); listening = true; }
    enabled = true;
  } catch { /* unsupported or denied: fall back to touch movement */ }
  return enabled;
}

export const subscribeGyro = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};
