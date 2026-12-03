import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Scale, X, Plus } from 'lucide-react';
import api from '../services/api';
import useAsync from '../hooks/useAsync';
import usePageMeta from '../hooks/usePageMeta';
import { useCompare, MAX_COMPARE } from '../context/CompareContext';
import BikeImage from '../components/BikeImage';
import { EmptyState, ErrorState } from '../components/ui';
import { formatINR, ccText, mileageText } from '../utils/format';

const unitOf = (s) => (String(s).match(/[A-Za-z]+/) || [''])[0].toLowerCase();
const num = (s) => parseFloat(String(s).replace(/,/g, '')) || 0;

// better: 'max' | 'min' | undefined. numeric(b) returns a comparable number (or null to skip highlighting).
const ROWS = [
  { label: 'Price (ex-showroom)', show: (b) => formatINR(b.finalPrice), numeric: (b) => b.finalPrice, better: 'min' },
  { label: 'Engine capacity', show: ccText, numeric: (b) => b.engineCC, better: 'max' },
  { label: 'Maximum power', show: (b) => b.power || '-', numeric: (b) => num(b.power), unit: (b) => unitOf(b.power), better: 'max' },
  { label: 'Maximum torque', show: (b) => b.torque || '-', numeric: (b) => num(b.torque), unit: (b) => unitOf(b.torque), better: 'max' },
  { label: 'Mileage / range', show: mileageText, numeric: (b) => (b.fuelType === 'Electric' ? null : b.mileage), better: 'max' },
  { label: 'Fuel / battery capacity', show: (b) => (b.fuelCapacity ? `${b.fuelCapacity} ${b.fuelType === 'Electric' ? 'kWh' : 'L'}` : '-'), numeric: (b) => (b.fuelType === 'Electric' ? null : b.fuelCapacity), better: 'max' },
  { label: 'Kerb weight', show: (b) => (b.kerbWeight ? `${b.kerbWeight} kg` : '-'), numeric: (b) => b.kerbWeight || null, better: 'min' },
  { label: 'Braking system', show: (b) => b.brakes || '-' },
  { label: 'ABS', show: (b) => b.abs || '-' },
  { label: 'Transmission', show: (b) => b.transmission || '-' },
];

export default function Compare() {
  usePageMeta('Compare motorcycles', 'Compare up to three motorcycles side by side on price, power, torque, mileage, weight and brakes.');
  const cmp = useCompare();
  const [diffOnly, setDiffOnly] = useState(false);
  const key = cmp.ids.join(',');
  const { data, loading, error, reload } = useAsync(() => (key ? api.get('/bikes/by-ids', { params: { ids: key } }).then((r) => r.data.bikes) : Promise.resolve([])), [key]);
  const bikes = (data || []).filter((b) => cmp.ids.includes(b._id));

  const analyse = (row) => {
    const shown = bikes.map(row.show);
    const differs = new Set(shown).size > 1;
    let best = null;
    if (row.better && bikes.length > 1) {
      const nums = bikes.map(row.numeric);
      const units = row.unit ? bikes.map(row.unit) : [];
      if (nums.every((n) => n != null && n > 0 || n === 0 && row.label === 'Engine capacity') && new Set(units).size <= 1) {
        const target = row.better === 'max' ? Math.max(...nums) : Math.min(...nums);
        if (new Set(nums).size > 1) best = nums.map((n) => n === target);
      }
    }
    return { shown, differs, best };
  };

  return (
    <>
      <div className="page-head"><div className="container row between"><div><h1>Compare motorcycles</h1><p>Pick up to {MAX_COMPARE} bikes. Green cells show the best value in each row.</p></div>
        {bikes.length > 0 && <div className="row"><label className="check"><input type="checkbox" checked={diffOnly} onChange={(e) => setDiffOnly(e.target.checked)} />Show differences only</label><button className="btn btn-outline btn-sm" onClick={cmp.clear}>Clear all</button></div>}</div></div>
      <div className="container section-tight" style={{ paddingBottom: 72 }}>
        {error ? <ErrorState message={error} onRetry={reload} />
          : cmp.count === 0 ? <EmptyState icon={Scale} title="Nothing to compare yet" action={<Link className="btn btn-primary" to="/bikes">Browse motorcycles</Link>}>Use the Compare button on any motorcycle card to add it here.</EmptyState>
          : loading ? <div className="skeleton" style={{ height: 420 }} />
          : (
            <div className="table-wrap">
              <table className="compare-table">
                <thead><tr><th />
                  {bikes.map((b) => (
                    <th key={b._id}><div className="compare-head">
                      <Link to={`/bikes/${b.slug}`} className="media"><BikeImage src={b.images?.[0]} alt={`${b.brand} ${b.model}`} /></Link>
                      <div><small className="muted">{b.brand}</small><br /><Link to={`/bikes/${b.slug}`}><b style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>{b.model}</b></Link></div>
                      <button className="btn btn-outline btn-sm" onClick={() => cmp.remove(b._id)}><X size={14} />Remove</button>
                    </div></th>
                  ))}
                  {bikes.length < MAX_COMPARE && <th><Link to="/bikes" className="btn btn-outline"><Plus size={16} />Add a bike</Link></th>}
                </tr></thead>
                <tbody>
                  {ROWS.map((row) => {
                    const { shown, differs, best } = analyse(row);
                    if (diffOnly && !differs) return null;
                    return (
                      <tr key={row.label}><th scope="row">{row.label}</th>
                        {shown.map((v, i) => <td key={i} className={best?.[i] ? 'best' : differs ? 'diff' : ''}>{v}</td>)}
                        {bikes.length < MAX_COMPARE && <td />}
                      </tr>
                    );
                  })}
                  <tr><th scope="row">Test ride</th>{bikes.map((b) => <td key={b._id}><Link className="btn btn-primary btn-sm" to={`/test-ride?bike=${b._id}`}>Book test ride</Link></td>)}{bikes.length < MAX_COMPARE && <td />}</tr>
                </tbody>
              </table>
            </div>
          )}
      </div>
    </>
  );
}
