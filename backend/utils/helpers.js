const PHONE_RE = /^(\+91|91|0)?[6-9]\d{9}$/;

const normalizePhone = (p = '') => String(p).replace(/[\s-]/g, '');
const isValidPhone = (p) => PHONE_RE.test(normalizePhone(p));
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nowIST = () => {
  const d = new Date();
  return {
    date: d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }), // YYYY-MM-DD
    time: d.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }), // HH:MM
  };
};
const isObjectId = (v) => /^[a-f\d]{24}$/i.test(String(v));

module.exports = { isValidPhone, normalizePhone, escapeRegex, nowIST, isObjectId };
