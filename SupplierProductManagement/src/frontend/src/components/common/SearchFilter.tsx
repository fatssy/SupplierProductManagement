import { useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

// ── Search bar ────────────────────────────────────────────────────────────────
interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}
export function SearchBar({ value, onChange, placeholder }: SearchBarProps) {
  const { t } = useTranslation();
  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 180, maxWidth: 320 }}>
      <SearchIcon style={{
        position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
        color: 'var(--c-text-dim)', pointerEvents: 'none',
      }} />
      <input
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder={placeholder ?? t('common.search')}
        style={{ paddingLeft: 34 }}
      />
    </div>
  );
}

// ── Filter logic toggle ───────────────────────────────────────────────────────
interface FilterLogicProps {
  value: 'AND' | 'OR';
  onChange: (v: 'AND' | 'OR') => void;
}
export function FilterLogicToggle({ value, onChange }: FilterLogicProps) {
  const { t } = useTranslation();
  return (
    <div className="lang-toggle" style={{ fontSize: '0.75rem' }}>
      <button
        className={`lang-btn${value === 'OR' ? ' active' : ''}`}
        onClick={() => onChange('OR')}
      >
        OR
      </button>
      <button
        className={`lang-btn${value === 'AND' ? ' active' : ''}`}
        onClick={() => onChange('AND')}
      >
        AND
      </button>
    </div>
  );
}

// ── Advanced filter panel ─────────────────────────────────────────────────────
interface FilterField {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select';
  options?: { value: string; label: string }[];
  placeholder?: string;
}
interface AdvancedFilterProps {
  fields: FilterField[];
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
  onClear: () => void;
  onApply: () => void;
  logic: 'AND' | 'OR';
  onLogicChange: (v: 'AND' | 'OR') => void;
  currency?: 'try' | 'usd' | 'eur';
  onCurrencyChange?: (c: 'try' | 'usd' | 'eur') => void;
}

export function AdvancedFilterPanel({
  fields, values, onChange, onClear, onApply, logic, onLogicChange, currency, onCurrencyChange,
}: AdvancedFilterProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const activeCount = Object.values(values).filter(Boolean).length + (currency && currency !== 'try' ? 1 : 0);

  return (
    <div style={{ position: 'relative' }}>
      <button
        className={`btn btn-ghost btn-sm${activeCount > 0 ? ' active' : ''}`}
        onClick={() => setOpen((o) => !o)}
        style={activeCount > 0 ? { borderColor: 'var(--c-accent)', color: 'var(--c-accent)' } : {}}
      >
        <FilterIcon />
        {t('common.filter')}
        {activeCount > 0 && (
          <span className="badge badge-blue" style={{ marginLeft: 2 }}>{activeCount}</span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute', top: 'calc(100% + 6px)', right: 0,
            background: 'var(--c-surface)', border: '1px solid var(--c-border)',
            borderRadius: 'var(--radius)', padding: 16, minWidth: 280,
            zIndex: 100, boxShadow: 'var(--shadow-md)',
            animation: 'slideUp 150ms ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {t('filter.logic')}
            </span>
            <FilterLogicToggle value={logic} onChange={onLogicChange} />
          </div>

          {/* ── Para Birimi Seçici ───────────────────────────────────── */}
          {onCurrencyChange && currency && (
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 8 }}>
                Para Birimi
              </span>
              <div style={{ display: 'flex', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--c-border)' }}>
                {(['try', 'usd', 'eur'] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => onCurrencyChange(c)}
                    style={{
                      flex: 1, padding: '7px 0', border: 'none', cursor: 'pointer',
                      fontWeight: 700, fontSize: '0.82rem',
                      background: currency === c ? 'var(--c-accent)' : 'transparent',
                      color: currency === c ? '#fff' : 'var(--c-text-muted)',
                      transition: 'background 0.15s, color 0.15s',
                    }}
                  >
                    {c === 'try' ? '₺ TRY' : c === 'usd' ? '$ USD' : '€ EUR'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {fields.map((f) => (
              <div key={f.key} className="form-group">
                <label className="form-label">{f.label}</label>
                {f.type === 'select' && f.options ? (
                  <select
                    value={values[f.key] ?? ''}
                    onChange={(e) => onChange(f.key, e.target.value)}
                    style={{ padding: '6px 10px', fontSize: '0.875rem', width: '100%' }}
                  >
                    <option value="">{f.placeholder ?? `— Tümü —`}</option>
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={f.type ?? 'text'}
                    value={values[f.key] ?? ''}
                    onChange={(e) => onChange(f.key, e.target.value)}
                    placeholder={f.placeholder ?? `${f.label} ile filtrele…`}
                  />
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => { onClear(); setOpen(false); }}>
              {t('filter.clear')}
            </button>
            <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => { onApply(); setOpen(false); }}>
              {t('filter.apply')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);
const FilterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);
