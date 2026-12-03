export const formatINR = (n) => (n || n === 0 ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n) : '-');
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '-');
export const formatDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');
export const formatTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`;
};
export const isValidPhone = (p) => /^(\+91|91|0)?[6-9]\d{9}$/.test(String(p || '').replace(/[\s-]/g, ''));
export const isValidEmail = (e) => /^\S+@\S+\.\S+$/.test(e || '');
export const todayISO = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
export const bikeName = (b) => (b ? `${b.brand} ${b.model}` : '');
export const mileageText = (b) => (b.fuelType === 'Electric' ? `${b.rangeKm} km range` : `${b.mileage} km/l`);
export const ccText = (b) => (b.fuelType === 'Electric' ? 'Electric' : `${b.engineCC} cc`);
// Mirrors the server: a chosen variant replaces the base price, then any active offer applies.
export const unitPrice = (bike, variant) => {
  const base = (bike.variants?.find((v) => v.name === variant) || {}).price || bike.price;
  return bike.offer?.active && bike.offer.discountPercent ? Math.round(base * (1 - bike.offer.discountPercent / 100)) : base;
};
