import { useState } from 'react';
import Button from '../ui/Button';

const FORMATS   = ['paperback', 'ebook', 'audiobook', 'hardcover'];
const LANGUAGES = ['english', 'hindi', 'tamil', 'telugu'];
const SORT_OPTIONS = [
  { value: 'bestseller', label: 'Best Sellers' },
  { value: 'newest',     label: 'Newest First' },
  { value: 'price_asc',  label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'rating',     label: 'Top Rated' },
];

export default function FilterBar({ filters, onChange }) {
  const [localMin, setLocalMin] = useState(filters.min_price ?? '');
  const [localMax, setLocalMax] = useState(filters.max_price ?? '');

  const handleCheckbox = (key, value) => {
    const current = filters[key];
    const next = current === value ? '' : value;
    onChange({ [key]: next });
  };

  const applyPrice = () => {
    onChange({ min_price: localMin || undefined, max_price: localMax || undefined });
  };

  return (
    <div className="flex flex-wrap gap-4 items-end bg-white border border-gray-200 rounded-xl p-4 shadow-sm">

      {/* Sort */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Sort</label>
        <select
          value={filters.sort ?? ''}
          onChange={(e) => onChange({ sort: e.target.value || undefined })}
          className="input-field w-44 py-2"
        >
          <option value="">Default</option>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Format */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Format</label>
        <div className="flex gap-1.5 flex-wrap">
          {FORMATS.map((f) => (
            <button
              key={f}
              onClick={() => handleCheckbox('format', f)}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors capitalize
                ${filters.format === f
                  ? 'bg-brand-600 border-brand-600 text-white'
                  : 'border-gray-300 text-gray-600 hover:border-brand-400 hover:text-brand-600'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Language */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Language</label>
        <div className="flex gap-1.5 flex-wrap">
          {LANGUAGES.map((l) => (
            <button
              key={l}
              onClick={() => handleCheckbox('language', l)}
              className={`px-2.5 py-1 rounded-md border text-xs font-medium transition-colors capitalize
                ${filters.language === l
                  ? 'bg-brand-600 border-brand-600 text-white'
                  : 'border-gray-300 text-gray-600 hover:border-brand-400 hover:text-brand-600'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Price (₹)</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            className="input-field w-20 py-2 text-sm"
          />
          <span className="text-gray-400 text-xs">—</span>
          <input
            type="number"
            placeholder="Max"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            className="input-field w-20 py-2 text-sm"
          />
          <Button size="sm" variant="secondary" onClick={applyPrice}>Go</Button>
        </div>
      </div>

      {/* Clear */}
      {Object.values(filters).some(Boolean) && (
        <Button size="sm" variant="ghost" onClick={() => onChange(null)}>
          Clear all
        </Button>
      )}
    </div>
  );
}
