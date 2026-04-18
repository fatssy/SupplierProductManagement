import { useState, useCallback, lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetSuppliersQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
  useValidateSuppliersCsvMutation,
  useImportSuppliersCsvMutation,
} from '@/store/api/suppliersApi';
import { useTableState } from '@/hooks/useTableState';
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard';
import { useToast } from '@/components/common/Toast';
import { SearchBar, AdvancedFilterPanel } from '@/components/common/SearchFilter';
import { Pagination } from '@/components/common/Pagination';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { Supplier, CreateSupplierPayload } from '@/types';
import { formatDate, validateSupplier, SUPPLIER_CSV_TEMPLATE } from '@/utils';

const CsvUploadDialog = lazy(() =>
  import('@/components/csv/CsvUploadDialog').then((m) => ({ default: m.CsvUploadDialog }))
);
const SupplierDetailPanel = lazy(() =>
  import('@/components/suppliers/SupplierDetailPanel').then((m) => ({ default: m.SupplierDetailPanel }))
);

interface EditRow extends Partial<CreateSupplierPayload> { _key: string; isNew?: boolean; }

export function SuppliersPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const { params, setSearch, setSort, setPage, setPageSize, setFilterLogic } = useTableState();
  const { markDirty, markClean } = useUnsavedGuard();

  const { data, isFetching } = useGetSuppliersQuery(params);
  const [createSupplier] = useCreateSupplierMutation();
  const [updateSupplier] = useUpdateSupplierMutation();
  const [deleteSupplier] = useDeleteSupplierMutation();
  const [validateCsv] = useValidateSuppliersCsvMutation();
  const [importCsv] = useImportSuppliersCsvMutation();

  const [editRows, setEditRows] = useState<EditRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
  const [showCsv, setShowCsv] = useState(false);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [search, setLocalSearch] = useState('');

  const suppliers = data?.items ?? [];

  const startEdit = useCallback((s: Supplier) => {
    setEditRows((rows) => {
      if (rows.find((r) => r._key === s.id)) return rows;
      markDirty();
      return [...rows, { _key: s.id, name: s.name, email: s.email, phone: s.phone, address: s.address }];
    });
  }, [markDirty]);

  const addNewRow = useCallback(() => {
    const key = `new-${Date.now()}`;
    setEditRows((rows) => [...rows, { _key: key, isNew: true, name: '', email: '' }]);
    markDirty();
  }, [markDirty]);

  const updateEditRow = useCallback((key: string, field: string, value: string) => {
    setEditRows((rows) => rows.map((r) => r._key === key ? { ...r, [field]: value } : r));
  }, []);

  const removeEditRow = useCallback((key: string) => {
    setEditRows((rows) => {
      const next = rows.filter((r) => r._key !== key);
      if (next.length === 0) markClean();
      return next;
    });
  }, [markClean]);

  const handleSaveAll = async () => {
    const errors: string[] = [];
    for (const row of editRows) {
      const missingFields: string[] = [];
      const rowNameForLog = row.name?.trim() ? `"${row.name}"` : "Yeni Kayıt";
      
      if (!row.name?.trim()) missingFields.push('Ad');
      if (!row.email?.trim()) missingFields.push('E-Posta');

      if (missingFields.length > 0) {
        errors.push(`${rowNameForLog} satırında şu zorunlu alanlar boş bırakılmış: ${missingFields.join(' ve ')}. Lütfen doldurunuz.`);
        continue;
      }
      
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email!.trim())) {
        errors.push(`${rowNameForLog} satırı için geçerli bir e-posta adresi giriniz.`);
        continue;
      }

      const payload: CreateSupplierPayload = { name: row.name!, email: row.email!, phone: row.phone, address: row.address };
      try {
        if (row.isNew) await createSupplier(payload).unwrap();
        else await updateSupplier({ id: row._key, body: payload }).unwrap();
      } catch {
        errors.push(`"${row.name}" satırı kaydedilirken hata oluştu.`);
      }
    }
    if (errors.length) toast(errors.join('\n'), 'error');
    else { toast(t('common.save') + ' ✓', 'success'); setEditRows([]); markClean(); }
  };

  const handleDiscard = () => { setEditRows([]); markClean(); };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteSupplier(deleteTarget.id).unwrap();
      toast(t('common.delete') + ' ✓', 'success');
      if (selectedId === deleteTarget.id) setSelectedId(null);
    } catch { toast('Delete failed', 'error'); }
    setDeleteTarget(null);
  };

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

  const sortIcon = (col: string) => {
    if (params.sortColumn !== col) return <SortIcon />;
    return params.sortDirection === 'asc' ? <SortAscIcon /> : <SortDescIcon />;
  };

  const isEditing = (id: string) => editRows.some((r) => r._key === id && !r.isNew);
  const getEditRow = (id: string) => editRows.find((r) => r._key === id);

  const filterFields = [
    { key: 'name', label: t('suppliers.name') },
    { key: 'email', label: t('suppliers.email') },
  ];

  return (
    <div className="split-layout" style={{ height: 'calc(100dvh - var(--header-h))', gridTemplateColumns: selectedId ? '1fr 380px' : '1fr' }}>
      <div className="split-main" style={{ display: 'flex', flexDirection: 'column' }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderBottom: '1px solid var(--c-border)', flexShrink: 0, flexWrap: 'wrap' }}>
          <SearchBar value={search} onChange={(v) => { setLocalSearch(v); setSearch(v); }} />
          <AdvancedFilterPanel
            fields={filterFields} values={filterValues}
            onChange={(k, v) => setFilterValues((p) => ({ ...p, [k]: v }))}
            onClear={() => { setFilterValues({}); setFilters({}); }}
            onApply={() => setFilters(filterValues)}
            logic={params.filterLogic ?? 'OR'} onLogicChange={setFilterLogic}
          />
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            {editRows.length > 0 && (
              <>
                <button className="btn btn-ghost btn-sm" onClick={handleDiscard}>{t('common.cancel')}</button>
                <button className="btn btn-primary btn-sm" onClick={handleSaveAll}>{t('common.save')} ({editRows.length})</button>
              </>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => setShowCsv(true)}>
              <UploadIcon /> {t('suppliers.csvUpload')}
            </button>
            <button className="btn btn-primary btn-sm" onClick={addNewRow}>
              <PlusIcon /> {t('suppliers.new')}
            </button>
          </div>
        </div>

        {editRows.filter((r) => r.isNew).length > 0 && (
          <div style={{ background: 'var(--c-accent-dim)', borderBottom: '1px solid var(--c-accent)', padding: '6px 20px', fontSize: '0.8rem', color: 'var(--c-accent)' }}>
            {editRows.filter((r) => r.isNew).length} new row(s) pending — save to commit.
          </div>
        )}

        <div className="table-wrap" style={{ flex: 1, overflowY: 'auto' }}>
          <table>
            <thead>
              <tr>
                {[
                  ['name', t('suppliers.name')],
                  ['email', t('suppliers.email')],
                  ['phone', t('suppliers.phone')],
                  ['productCount', t('suppliers.productCount')],
                  ['createdAt', t('suppliers.createdAt')],
                ].map(([col, label]) => (
                  <th key={col} className={params.sortColumn === col ? 'active' : ''} onClick={() => setSort(col)}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{label} {sortIcon(col)}</span>
                  </th>
                ))}
                <th>{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {editRows.filter((r) => r.isNew).map((row) => (
                <EditableSupplierRow key={row._key} row={row} onChange={updateEditRow} onRemove={() => removeEditRow(row._key)} />
              ))}
              {isFetching && suppliers.length === 0
                ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                : suppliers.map((s) => {
                    if (isEditing(s.id)) {
                      const er = getEditRow(s.id)!;
                      return <EditableSupplierRow key={s.id} row={er} onChange={updateEditRow} onRemove={() => removeEditRow(s.id)} />;
                    }
                    return (
                      <tr key={s.id} className={selectedId === s.id ? 'selected' : ''}
                        style={{ cursor: 'pointer' }} onClick={() => setSelectedId((id) => id === s.id ? null : s.id)}>
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.833rem' }}>{s.email}</td>
                        <td className="text-muted">{s.phone ?? '—'}</td>
                        <td><span className="badge badge-blue">{s.productCount}</span></td>
                        <td className="text-muted text-sm">{formatDate(s.createdAt)}</td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button className="btn-icon" onClick={() => startEdit(s)}><EditIcon /></button>
                            <button className="btn-icon" style={{ color: 'var(--c-danger)' }} onClick={() => setDeleteTarget(s)}><TrashIcon /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              {!isFetching && suppliers.length === 0 && editRows.filter(r => r.isNew).length === 0 && (
                <tr><td colSpan={6}><div className="empty-state"><TruckIcon /><p>{t('common.noData')}</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>

        {data && (
          <Pagination page={data.page} totalPages={data.totalPages} totalCount={data.totalCount}
            pageSize={data.pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
        )}
      </div>

      {selectedId && (
        <div className="split-panel">
          <Suspense fallback={<div style={{ padding: 24 }}><div className="spinner" /></div>}>
            <SupplierDetailPanel
              supplierId={selectedId}
              onClose={() => setSelectedId(null)}
              onEdit={(id) => {
                const supplier = suppliers.find((s) => s.id === id);
                if (supplier) { startEdit(supplier); setSelectedId(null); }
              }}
            />
          </Suspense>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog title={t('common.delete')} message={t('suppliers.deleteConfirm')}
          danger onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} />
      )}
      {showCsv && (
        <Suspense fallback={null}>
          <CsvUploadDialog entityType="suppliers" template={SUPPLIER_CSV_TEMPLATE}
            templateFilename="suppliers_template.csv" onValidate={handleCsvValidate}
            onImport={handleCsvImport} onClose={() => setShowCsv(false)} />
        </Suspense>
      )}
    </div>
  );
}

function EditableSupplierRow({ row, onChange, onRemove }: {
  row: EditRow;
  onChange: (key: string, field: string, val: string) => void;
  onRemove: () => void;
}) {
  const inp = (field: string, placeholder = '') => (
    <input type="text" value={(row as Record<string, unknown>)[field] as string ?? ''}
      onChange={(e) => onChange(row._key, field, e.target.value)}
      placeholder={placeholder} style={{ padding: '4px 8px', fontSize: '0.833rem' }} />
  );
  return (
    <tr style={{ background: 'var(--c-accent-dim)' }}>
      <td className="editing">{inp('name', 'Ad *')}</td>
      <td className="editing">{inp('email', 'E-posta *')}</td>
      <td className="editing">{inp('phone', '+90 555 …')}</td>
      <td>—</td>
      <td className="text-muted text-sm">—</td>
      <td><button className="btn-icon" style={{ color: 'var(--c-danger)' }} onClick={onRemove}><TrashIcon /></button></td>
    </tr>
  );
}

const SkeletonRow = () => (
  <tr>{Array.from({ length: 6 }).map((_, i) => (
    <td key={i}><div className="skeleton" style={{ height: 16, width: `${60 + Math.random() * 40}%` }} /></td>
  ))}</tr>
);

const PlusIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const EditIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const TrashIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
const UploadIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
const SortIcon = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3"><path d="M7 15l5 5 5-5M7 9l5-5 5 5"/></svg>;
const SortAscIcon = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 15l5 5 5-5"/></svg>;
const SortDescIcon = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 9l5-5 5 5"/></svg>;
const TruckIcon = () => <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>;
