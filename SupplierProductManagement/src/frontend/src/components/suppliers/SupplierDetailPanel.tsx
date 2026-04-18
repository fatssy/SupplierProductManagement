import { useTranslation } from 'react-i18next';
import { useGetSupplierByIdQuery } from '@/store/api/suppliersApi';
import { formatDate, formatCurrency } from '@/utils';

interface Props {
  supplierId: string;
  onClose: () => void;
  onEdit: (supplierId: string) => void;
}

export function SupplierDetailPanel({ supplierId, onClose, onEdit }: Props) {
  const { t } = useTranslation();
  const { data: supplier, isLoading } = useGetSupplierByIdQuery(supplierId);

  if (isLoading) {
    return (
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 20, width: `${50 + Math.random() * 40}%` }} />
        ))}
      </div>
    );
  }

  if (!supplier) return null;

  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20, height: '100%', overflowY: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
            {t('suppliers.title')}
          </p>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', lineHeight: 1.25 }}>
            {supplier.name}
          </h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(supplierId)}
            title={t('common.edit')}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <EditIcon /> {t('common.edit')}
          </button>
          <button className="btn-icon" onClick={onClose}><CloseIcon /></button>
        </div>
      </div>

      {/* Contact */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--c-surface-2)', borderRadius: 'var(--radius)', padding: 14, border: '1px solid var(--c-border)' }}>
        <ContactRow icon={<MailIcon />} value={supplier.email} mono />
        {supplier.phone && <ContactRow icon={<PhoneIcon />} value={supplier.phone} />}
        {supplier.address && <ContactRow icon={<MapIcon />} value={supplier.address} />}
      </div>

      {/* Products */}
      <div>
        <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          {t('suppliers.productCount')} ({supplier.products.length})
        </p>
        {supplier.products.length === 0 ? (
          <p style={{ fontSize: '0.883rem', color: 'var(--c-text-dim)' }}>No products linked.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {supplier.products.map((p) => (
              <div key={p.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: 'var(--c-surface-2)', padding: '8px 12px',
                borderRadius: 'var(--radius-sm)', border: '1px solid var(--c-border-soft)',
              }}>
                <div>
                  <p style={{ fontSize: '0.867rem', fontWeight: 500 }}>{p.name}</p>
                  {p.category && <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>{p.category}</p>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '0.867rem', color: 'var(--c-accent)', fontWeight: 600 }}>{formatCurrency(p.price)}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>stock: {p.stock}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meta */}
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.75rem', color: 'var(--c-text-dim)' }}>
        <span>Created: {formatDate(supplier.createdAt)}</span>
        {supplier.updatedAt && <span>Updated: {formatDate(supplier.updatedAt)}</span>}
        <span style={{ fontFamily: 'monospace', wordBreak: 'break-all', marginTop: 4 }}>{supplier.id}</span>
      </div>
    </div>
  );
}

function ContactRow({ icon, value, mono }: { icon: React.ReactNode; value: string; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
      <span style={{ color: 'var(--c-text-dim)', marginTop: 1, flexShrink: 0 }}>{icon}</span>
      <span style={{ fontSize: '0.867rem', fontFamily: mono ? 'monospace' : undefined, wordBreak: 'break-all' }}>{value}</span>
    </div>
  );
}

const CloseIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const EditIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const MailIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
const PhoneIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.59 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 5.53 5.53l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16.92z"/></svg>;
const MapIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;

