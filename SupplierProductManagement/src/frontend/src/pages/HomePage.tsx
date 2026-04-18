import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useGetSuppliersQuery } from '@/store/api/suppliersApi';
import { formatCurrency, formatDate } from '@/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockChartData = [
  { name: 'Ocak', tedarik: 45 },
  { name: 'Şubat', tedarik: 62 },
  { name: 'Mart', tedarik: 85 },
  { name: 'Nisan', tedarik: 50 },
  { name: 'Mayıs', tedarik: 90 },
  { name: 'Haziran', tedarik: 110 },
  { name: 'Temmuz', tedarik: 30 },
  { name: 'Ağustos', tedarik: 140 },
];

export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: productsData, isLoading: loadingProducts } = useGetProductsQuery({ page: 1, pageSize: 3, sortColumn: 'createdAt', sortDirection: 'desc' });
  const { data: suppliersData, isLoading: loadingSuppliers } = useGetSuppliersQuery({ page: 1, pageSize: 3, sortColumn: 'createdAt', sortDirection: 'desc' });

  const products = productsData?.items ?? [];
  const suppliers = suppliersData?.items ?? [];

  return (
    <div style={{ padding: 28, height: '100%', overflowY: 'auto', animation: 'slideDown 0.5s ease-out forwards' }}>
      {/* Hero */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', lineHeight: 1.2, marginBottom: 6 }}>
          {t('home.title')}
        </h1>
        <p style={{ color: 'var(--c-text-muted)', fontSize: '0.95rem' }}>{t('home.subtitle')}</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 36 }}>
        <StatCard
          label={t('home.totalProducts')}
          value={productsData?.totalCount ?? '—'}
          color="var(--c-accent)"
          icon={<PackageIcon />}
          onClick={() => navigate('/products')}
        />
        <StatCard
          label={t('home.totalSuppliers')}
          value={suppliersData?.totalCount ?? '—'}
          color="var(--c-success)"
          icon={<TruckIcon />}
          onClick={() => navigate('/suppliers')}
        />
      </div>

      {/* Recent lists */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, marginBottom: 36 }}>
        {/* Products */}
        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--c-border)' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t('home.recentProducts')}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/products')}>
              {t('home.viewAll')} →
            </button>
          </div>
          <div>
            {loadingProducts
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
              : products.length === 0
                ? <div style={{ padding: '24px 20px', color: 'var(--c-text-muted)', fontSize: '0.883rem' }}>{t('common.noData')}</div>
                : products.map((p) => (
                  <div key={p.id} className="hover-row" onClick={() => navigate('/products')} role="button" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid var(--c-border-soft)', cursor: 'pointer' }}>
                    <div>
                      <p style={{ fontWeight: 500, fontSize: '0.883rem' }}>{p.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)' }}>{p.category ?? '—'} · stock {p.stock}</p>
                    </div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--c-accent)' }}>{formatCurrency(p.price)}</span>
                  </div>
                ))}
          </div>
        </section>

        {/* Suppliers */}
        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--c-border)' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t('home.recentSuppliers')}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/suppliers')}>
              {t('home.viewAll')} →
            </button>
          </div>
          <div>
            {loadingSuppliers
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
              : suppliers.length === 0
                ? <div style={{ padding: '24px 20px', color: 'var(--c-text-muted)', fontSize: '0.883rem' }}>{t('common.noData')}</div>
                : suppliers.map((s) => (
                  <div key={s.id} onClick={() => navigate('/suppliers')} role="button"
                    style={{ cursor: 'pointer', padding: '12px 20px', borderBottom: '1px solid var(--c-border-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontWeight: 500, fontSize: '0.883rem' }}>{s.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', fontFamily: 'monospace' }}>{s.email}</p>
                    </div>
                    <span className="badge badge-blue">{s.productCount} {t('suppliers.productCount')}</span>
                  </div>
                ))}
          </div>
        </section>
      </div>

      {/* Monthly Supply Chart */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 600 }}>Aylık Tedarik Hacmi</h2>
            <span className="badge badge-blue">Bu Yıl</span>
        </div>
        <div style={{ width: '100%', height: 280 }}>
          <ResponsiveContainer>
            <BarChart data={mockChartData} margin={{ top: 5, right: 0, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--c-border-soft)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--c-text-muted)" tick={{ fill: 'var(--c-text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis stroke="var(--c-text-muted)" tick={{ fill: 'var(--c-text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--c-surface-2)', borderColor: 'var(--c-border)', borderRadius: 8, color: 'var(--c-text)' }}
                itemStyle={{ color: 'var(--c-accent)' }}
                cursor={{ fill: 'var(--c-accent-dim)' }}
              />
              <Bar dataKey="tedarik" name="Tedarik (Birim)" fill="var(--c-accent)" radius={[4, 4, 0, 0]} barSize={45} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, icon, onClick }: {
  label: string; value: number | string; color: string;
  icon: React.ReactNode; onClick: () => void;
}) {
  return (
    <div className="card" style={{ cursor: 'pointer', display: 'flex', gap: 14, alignItems: 'center', transition: 'border-color var(--t-fast)' }}
      onClick={onClick}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = color)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = '')}>
      <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: '0.75rem', color: 'var(--c-text-muted)', marginBottom: 2 }}>{label}</p>
        <p style={{ fontSize: '1.6rem', fontWeight: 700, color, lineHeight: 1, fontFamily: 'var(--font-display)' }}>{value}</p>
      </div>
    </div>
  );
}

const SkeletonRow = () => (
  <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--c-border-soft)', display: 'flex', justifyContent: 'space-between' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div className="skeleton" style={{ height: 14, width: 140 }} />
      <div className="skeleton" style={{ height: 11, width: 90 }} />
    </div>
    <div className="skeleton" style={{ height: 16, width: 60 }} />
  </div>
);

const PackageIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>;
const TruckIcon = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>;
