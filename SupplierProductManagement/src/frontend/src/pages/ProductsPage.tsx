import { useState, useCallback, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useValidateProductsCsvMutation,
  useImportProductsCsvMutation,
} from '@/store/api/productsApi';
import { useGetSuppliersQuery } from '@/store/api/suppliersApi';
import { useTableState } from '@/hooks/useTableState';
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard';
import { useToast } from '@/components/common/Toast';
import { SearchBar, AdvancedFilterPanel } from '@/components/common/SearchFilter';
import { Pagination } from '@/components/common/Pagination';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { Product, CreateProductPayload } from '@/types';
import { formatCurrency, formatDate, formatCurrencyMulti, PRODUCT_CSV_TEMPLATE } from '@/utils';

// Lazy-load detail panel + CSV dialog
const CsvUploadDialog = lazy(() =>
  import('@/components/csv/CsvUploadDialog').then((m) => ({ default: m.CsvUploadDialog }))
);
const ProductDetailPanel = lazy(() =>
  import('@/components/products/ProductDetailPanel').then((m) => ({ default: m.ProductDetailPanel }))
);

interface EditRow extends Partial<CreateProductPayload> { _key: string; isNew?: boolean; }

export function ProductsPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const { params, setSearch, setSort, setPage, setPageSize, setFilterLogic, setFilters } = useTableState();
  const { markDirty, markClean } = useUnsavedGuard();

  // ── Remote state ───────────────────────────────────────────────────────────
  const { data, isFetching } = useGetProductsQuery(params);
  const { data: suppliersData } = useGetSuppliersQuery({ pageSize: 500 });
  const [createProduct] = useCreateProductMutation();
  const [updateProduct] = useUpdateProductMutation();
  const [deleteProduct] = useDeleteProductMutation();
  const [validateCsv] = useValidateProductsCsvMutation();
  const [importCsv] = useImportProductsCsvMutation();

  // ── Local UI state ─────────────────────────────────────────────────────────
  const [editRows, setEditRows] = useState<EditRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [showCsv, setShowCsv] = useState(false);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [search, setLocalSearch] = useState('');
  const [currency, setCurrency] = useState<'try' | 'usd' | 'eur'>('try');

  const suppliers = suppliersData?.items ?? [];
  const products = data?.items ?? [];

  // ── Inline edit helpers ────────────────────────────────────────────────────
  const startEdit = useCallback((p: Product) => {
    setEditRows((rows) => {
      if (rows.find((r) => r._key === p.id)) return rows;
      markDirty();
      return [...rows, {
        _key: p.id, name: p.name, description: p.description,
        price: p.price, stock: p.stock, category: p.category, supplierId: p.supplierId,
      }];
    });
  }, [markDirty]);

  const addNewRow = useCallback(() => {
    const key = `new-${Date.now()}`;
    setEditRows((rows) => [...rows, { _key: key, isNew: true, name: '', price: 0, stock: 0 }]);
    markDirty();
  }, [markDirty]);

  const updateEditRow = useCallback((key: string, field: string, value: unknown) => {
    setEditRows((rows) => rows.map((r) => r._key === key ? { ...r, [field]: value } : r));
  }, []);

  const removeEditRow = useCallback((key: string) => {
    setEditRows((rows) => {
      const next = rows.filter((r) => r._key !== key);
      if (next.length === 0) markClean();
      return next;
    });
  }, [markClean]);

  // ── Save batch ─────────────────────────────────────────────────────────────
  const handleSaveAll = async () => {
    const errors: string[] = [];
    for (let i = 0; i < editRows.length; i++) {
      const row = editRows[i];
      const rowNum = i + 1;
      
      const missingFields = [];
      if (!row.name || !row.name.trim()) missingFields.push('Ürün adı');
      if (row.price === undefined || String(row.price).trim() === '' || Number(row.price) <= 0) missingFields.push('Fiyat');

      if (missingFields.length > 0) {
        if (!row.name || !row.name.trim()) {
          errors.push(`Ürün adı boş bırakılamaz. ${rowNum}. satırı boş bıraktınız veya ürün adı girmediniz.`);
        } else {
          errors.push(`${rowNum}. satırda (${row.name}) tutar/fiyat girilmesi zorunludur (0'dan büyük olmalı).`);
        }
        continue;
      }

      const payload: CreateProductPayload = {
        name: row.name!, description: row.description, price: Number(row.price),
        stock: Number(row.stock), category: row.category, supplierId: row.supplierId,
      };

      try {
        if (row.isNew) await createProduct(payload).unwrap();
        else await updateProduct({ id: row._key, body: payload }).unwrap();
      } catch {
        errors.push(`Failed to save "${row.name}"`);
      }
    }
    if (errors.length) { toast(errors.join('\n'), 'error'); }
    else { toast(t('common.save') + ' ✓', 'success'); setEditRows([]); markClean(); }
  };

  const handleDiscard = () => { setEditRows([]); markClean(); };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct(deleteTarget.id).unwrap();
      toast(t('common.delete') + ' ✓', 'success');
      if (selectedId === deleteTarget.id) setSelectedId(null);
    } catch { toast('Delete failed', 'error'); }
    setDeleteTarget(null);
  };

  // ── CSV ────────────────────────────────────────────────────────────────────
  const handleCsvValidate = async (file: File) => {
    const fd = new FormData(); fd.append('file', file);
    const res = await validateCsv(fd).unwrap();
    return { valid: res.valid, count: res.count, errors: res.errors };
  };
  const handleCsvImport = async (file: File) => {
    const fd = new FormData(); fd.append('file', file);
    const res = await importCsv(fd).unwrap();
    toast(t('csv.importSuccess', { count: res.importedCount }), 'success');
  };

  // ── Filter ─────────────────────────────────────────────────────────────────
  const handleSearchChange = (val: string) => {
    setLocalSearch(val);
    setSearch(val);
  };

  const stockOptions = [
    { value: 'instock', label: '✅ Stokta Var (≥10)' },
    { value: 'low', label: '⚠️ Düşük Stok (<10)' },
    { value: 'out', label: '❌ Tükendi (0)' },
  ];

  const supplierOptions = suppliers.map((s) => ({ value: s.id, label: s.name }));

  const filterFields = [
    { key: 'name', label: t('products.name'), placeholder: 'Ürün adı ile filtrele…' },
    { key: 'category', label: t('products.category'), placeholder: 'Kategori ile filtrele…' },
    { key: 'supplierId', label: t('products.supplier'), type: 'select' as const, options: supplierOptions, placeholder: '— Tüm Tedarikçiler —' },
    { key: 'stockStatus', label: 'Stok Durumu', type: 'select' as const, options: stockOptions, placeholder: '— Tüm Stok —' },
    { key: 'minPrice', label: 'Min Fiyat', type: 'number' as const, placeholder: 'Min fiyat (₺)…' },
    { key: 'maxPrice', label: 'Max Fiyat', type: 'number' as const, placeholder: 'Max fiyat (₺)…' },
  ];

  const formatPrice = (price: number) => {
    const m = formatCurrencyMulti(price);
    return m[currency];
  };

  const sortIcon = (col: string) => {
    if (params.sortColumn !== col) return <SortIcon />;
    return params.sortDirection === 'asc' ? <SortAscIcon /> : <SortDescIcon />;
  };

  const isEditing = (id: string) => editRows.some((r) => r._key === id && !r.isNew);
  const getEditRow = (id: string) => editRows.find((r) => r._key === id);

  return (
    <div className="split-layout" style={{ height: 'calc(100dvh - var(--header-h))', gridTemplateColumns: selectedId ? '1fr 380px' : '1fr' }}>
      {/* ── Main table pane ─────────────────────────────────────────────── */}
      <div className="split-main" style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderBottom: '1px solid var(--c-border)', flexShrink: 0, flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={handleSearchChange} />
          <AdvancedFilterPanel
            fields={filterFields}
            values={filterValues}
            onChange={(k, v) => setFilterValues((prev) => ({ ...prev, [k]: v }))}
            onClear={() => { setFilterValues({}); setFilters({}); setCurrency('try'); }}
            onApply={() => setFilters(filterValues)}
            logic={params.filterLogic ?? 'OR'}
            onLogicChange={setFilterLogic}
            currency={currency}
            onCurrencyChange={setCurrency}
          />
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
            {editRows.length > 0 && (
              <>
                <button className="btn btn-ghost btn-sm" onClick={handleDiscard}>{t('common.cancel')}</button>
                <button className="btn btn-primary btn-sm" onClick={handleSaveAll}>{t('common.save')} ({editRows.length})</button>
              </>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => setShowCsv(true)}>
              <UploadIcon /> {t('products.csvUpload')}
            </button>
            <button className="btn btn-primary btn-sm" onClick={addNewRow}>
              <PlusIcon /> {t('products.new')}
            </button>
          </div>
        </div>

        {/* New rows banner */}
        {editRows.filter((r) => r.isNew).length > 0 && (
          <div style={{ background: 'var(--c-accent-dim)', borderBottom: '1px solid var(--c-accent)', padding: '6px 20px', fontSize: '0.8rem', color: 'var(--c-accent)' }}>
            {editRows.filter((r) => r.isNew).length} new row(s) pending — save to commit.
          </div>
        )}

        {/* Table */}
        <div className="table-wrap" style={{ flex: 1, overflowY: 'auto' }}>
          <table>
            <thead>
              <tr>
                {[
                  ['name', t('products.name')],
                  ['category', t('products.category')],
                  ['price', t('products.price')],
                  ['stock', t('products.stock')],
                  ['supplierName', t('products.supplier')],
                  ['createdAt', t('products.createdAt')],
                ].map(([col, label]) => (
                  <th key={col} className={params.sortColumn === col ? 'active' : ''} onClick={() => setSort(col)}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{label} {sortIcon(col)}</span>
                  </th>
                ))}
                <th>{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {/* Pending new rows */}
              {editRows.filter((r) => r.isNew).map((row) => (
                <EditableRow key={row._key} row={row} suppliers={suppliers}
                  onChange={updateEditRow} onRemove={() => removeEditRow(row._key)} />
              ))}

              {/* Server rows */}
              {isFetching && products.length === 0
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                : products.map((p) => {
                    if (isEditing(p.id)) {
                      const er = getEditRow(p.id)!;
                      return <EditableRow key={p.id} row={er} suppliers={suppliers}
                        onChange={updateEditRow} onRemove={() => removeEditRow(p.id)} />;
                    }
                    return (
                      <tr key={p.id} className={selectedId === p.id ? 'selected' : ''}
                        style={{ cursor: 'pointer' }}
                        onClick={() => setSelectedId((id) => id === p.id ? null : p.id)}
                      >
                        <td style={{ fontWeight: 500 }}>{p.name}</td>
                        <td>{p.category ? <span className="badge badge-blue">{p.category}</span> : <span className="text-muted">—</span>}</td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{formatPrice(p.price)}</span>
                            {currency === 'try' && (
                              <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                                {formatCurrencyMulti(p.price).usd} · {formatCurrencyMulti(p.price).eur}
                              </span>
                            )}
                            {currency === 'usd' && (
                              <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                                {formatCurrencyMulti(p.price).try} · {formatCurrencyMulti(p.price).eur}
                              </span>
                            )}
                            {currency === 'eur' && (
                              <span style={{ fontSize: '0.72rem', color: 'var(--c-text-muted)' }}>
                                {formatCurrencyMulti(p.price).try} · {formatCurrencyMulti(p.price).usd}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${p.stock === 0 ? 'badge-red' : p.stock < 10 ? 'badge-red' : 'badge-green'}`}>
                            {p.stock}
                          </span>
                        </td>
                        <td>{p.supplierName ?? <span className="text-muted">—</span>}</td>
                        <td className="text-muted text-sm">{formatDate(p.createdAt)}</td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button className="btn-icon" title={t('common.edit')} onClick={() => startEdit(p)}><EditIcon /></button>
                            <button className="btn-icon" title={t('common.delete')} style={{ color: 'var(--c-danger)' }} onClick={() => setDeleteTarget(p)}><TrashIcon /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

              {!isFetching && products.length === 0 && editRows.filter(r => r.isNew).length === 0 && (
                <tr><td colSpan={7}>
                  <div className="empty-state"><BoxIcon /><p>{t('common.noData')}</p></div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>

        {data && (
          <Pagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount}
            pageSize={data.pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
        )}
      </div>

      {/* ── Detail panel ────────────────────────────────────────────────── */}
      {selectedId && (
        <div className="split-panel">
          <Suspense fallback={<div style={{ padding: 24 }}><div className="spinner" /></div>}>
            <ProductDetailPanel productId={selectedId} onClose={() => setSelectedId(null)} />
          </Suspense>
        </div>
      )}

      {/* ── Dialogs ─────────────────────────────────────────────────────── */}
      {deleteTarget && (
        <ConfirmDialog
          title={t('common.delete')}
          message={t('products.deleteConfirm')}
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {showCsv && (
        <Suspense fallback={null}>
          <CsvUploadDialog
            entityType="products"
            template={PRODUCT_CSV_TEMPLATE}
            templateFilename="products_template.csv"
            onValidate={handleCsvValidate}
            onImport={handleCsvImport}
            onClose={() => setShowCsv(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

// ── Editable table row ────────────────────────────────────────────────────────
function EditableRow({ row, suppliers, onChange, onRemove }: {
  row: EditRow;
  suppliers: { id: string; name: string }[];
  onChange: (key: string, field: string, val: unknown) => void;
  onRemove: () => void;
}) {
  const inp = (field: string, type = 'text') => (
    <input
      type={type}
      value={((row as any)[field] as string) ?? ''}
      onChange={(e) => onChange(row._key, field, type === 'number' ? Number(e.target.value) : e.target.value)}
      style={{ padding: '4px 8px', fontSize: '0.833rem' }}
    />
  );
  return (
    <tr style={{ background: 'var(--c-accent-dim)' }}>
      <td className="editing">{inp('name')}</td>
      <td className="editing">{inp('category')}</td>
      <td className="editing">{inp('price', 'number')}</td>
      <td className="editing">{inp('stock', 'number')}</td>
      <td className="editing">
        <select value={row.supplierId ?? ''} onChange={(e) => onChange(row._key, 'supplierId', e.target.value || undefined)}
          style={{ padding: '4px 8px', fontSize: '0.833rem' }}>
          <option value="">— None —</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </td>
      <td className="text-muted text-sm">—</td>
      <td>
        <button className="btn-icon" style={{ color: 'var(--c-danger)' }} onClick={onRemove}><TrashIcon /></button>
      </td>
    </tr>
  );
}

const SkeletonRow = () => (
  <tr>{Array.from({ length: 7 }).map((_, i) => (
    <td key={i}><div className="skeleton" style={{ height: 16, width: `${60 + Math.random() * 40}%` }} /></td>
  ))}</tr>
);

// Icons
const PlusIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const EditIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const TrashIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
const UploadIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
const SortIcon = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3"><path d="M7 15l5 5 5-5M7 9l5-5 5 5"/></svg>;
const SortAscIcon = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 15l5 5 5-5"/></svg>;
const SortDescIcon = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 9l5-5 5 5"/></svg>;
const BoxIcon = () => <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>;
