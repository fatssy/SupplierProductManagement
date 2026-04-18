import { useTranslation } from 'react-i18next';
import { useGetProductByIdQuery } from '@/store/api/productsApi';
import { formatCurrency, formatDate } from '@/utils';

interface Props {
  productId: string;
  onClose: () => void;
}

export function ProductDetailPanel({ productId, onClose }: Props) {
  const { t } = useTranslation();
  const { data: product, isLoading } = useGetProductByIdQuery(productId);

  if (isLoading) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 20, width: `${50 + Math.random() * 40}%` }} />
        ))}
      </div>
    );
  }

  if (!product) return null;

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
            {t('common.details')}
          </p>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', lineHeight: 1.25 }}>
            {product.name}
          </h3>
        </div>
        <button className="btn-icon" onClick={onClose}><CloseIcon /></button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <StatCard label={t('products.price')} value={formatCurrency(product.price)} accent />
        <StatCard
          label={t('products.stock')}
          value={product.stock.toString()}
          accent={false}
          warning={product.stock < 10}
          danger={product.stock === 0}
        />
      </div>

      {/* Fields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Field label={t('products.category')} value={product.category} badge />
        <Field label={t('products.supplier')} value={product.supplierName} />
        <Field label={t('products.description')} value={product.description} multiline />
        <Field label={t('products.createdAt')} value={formatDate(product.createdAt)} muted />
        {product.updatedAt && (
          <Field label="Updated" value={formatDate(product.updatedAt)} muted />
        )}
      </div>

      {/* ID */}
      <div style={{ marginTop: 'auto', padding: '10px 12px', background: 'var(--c-surface-2)', borderRadius: 'var(--radius-sm)', fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--c-text-dim)', wordBreak: 'break-all' }}>
        {product.id}
      </div>
    </div>
  );
}

// Sub-components
function StatCard({ label, value, accent, warning, danger }: {
  label: string; value: string; accent?: boolean; warning?: boolean; danger?: boolean;
}) {
  const color = danger ? 'var(--c-danger)' : warning ? 'var(--c-warning)' : accent ? 'var(--c-accent)' : 'var(--c-text)';
  return (
    <div style={{ background: 'var(--c-surface-2)', borderRadius: 'var(--radius-sm)', padding: '12px 14px', border: '1px solid var(--c-border)' }}>
      <p style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: '1.1rem', fontWeight: 600, color }}>{value}</p>
    </div>
  );
}

function Field({ label, value, badge, multiline, muted }: {
  label: string; value?: string | null; badge?: boolean; multiline?: boolean; muted?: boolean;
}) {
  return (
    <div>
      <p style={{ fontSize: '0.72rem', color: 'var(--c-text-dim)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 3 }}>{label}</p>
      {badge && value
        ? <span className="badge badge-blue">{value}</span>
        : <p style={{ fontSize: '0.883rem', color: muted ? 'var(--c-text-muted)' : 'var(--c-text)', lineHeight: multiline ? 1.6 : 1.4 }}>
            {value ?? <span style={{ color: 'var(--c-text-dim)' }}>—</span>}
          </p>
      }
    </div>
  );
}

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
