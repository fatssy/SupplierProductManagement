import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { CsvRowError } from '@/types';
import { downloadCsv } from '@/utils';

interface Props {
  entityType: 'products' | 'suppliers';
  template: string;
  templateFilename: string;
  onValidate: (file: File) => Promise<{ valid: boolean; count?: number; errors?: CsvRowError[] }>;
  onImport: (file: File) => Promise<void>;
  onClose: () => void;
}

type Stage = 'idle' | 'validating' | 'valid' | 'invalid' | 'importing' | 'done';

export function CsvUploadDialog({ entityType, template, templateFilename, onValidate, onImport, onClose }: Props) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<CsvRowError[]>([]);
  const [validCount, setValidCount] = useState(0);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (f: File) => {
    setFile(f);
    setStage('validating');
    const result = await onValidate(f);
    if (result.valid) {
      setValidCount(result.count ?? 0);
      setStage('valid');
    } else {
      setErrors(result.errors ?? []);
      setStage('invalid');
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f?.name.endsWith('.csv')) handleFile(f);
  };

  const handleImport = async () => {
    if (!file) return;
    setStage('importing');
    await onImport(file);
    setStage('done');
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2 className="dialog-title">{t('csv.title')} — {entityType === 'products' ? t('products.title') : t('suppliers.title')}</h2>
          <button className="btn-icon" onClick={onClose}><CloseIcon /></button>
        </div>

        {/* Template download */}
        <div style={{ marginBottom: 16 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => downloadCsv(template, templateFilename)}
          >
            <DownloadIcon /> {t(`${entityType}.csvTemplate`)}
          </button>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? 'var(--c-accent)' : 'var(--c-border)'}`,
            borderRadius: 'var(--radius)',
            padding: '32px 20px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragging ? 'var(--c-accent-dim)' : 'var(--c-surface-2)',
            transition: 'all var(--t-fast)',
            marginBottom: 16,
          }}
        >
          <UploadIcon style={{ margin: '0 auto 10px', display: 'block', color: 'var(--c-text-dim)', width: 32, height: 32 }} />
          <p style={{ color: 'var(--c-text-muted)', fontSize: '0.9rem' }}>
            {file ? file.name : t('csv.dropzone')}
          </p>
          {file && (
            <p style={{ fontSize: '0.75rem', color: 'var(--c-text-dim)', marginTop: 4 }}>
              {(file.size / 1024).toFixed(1)} KB
            </p>
          )}
          <input ref={inputRef} type="file" accept=".csv" className="sr-only"
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
        </div>

        {/* Status */}
        {stage === 'validating' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--c-text-muted)' }}>
            <div className="spinner" /> {t('csv.validating')}
          </div>
        )}
        {/* Status Validation Checklist */}
        {(stage === 'valid' || stage === 'invalid' || stage === 'done') && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--c-text)' }}>
                {file?.name} ({validCount + errors.length} rows)
              </span>
              <button className="btn-icon" onClick={() => { setFile(null); setStage('idle'); setErrors([]); }} title="Restart">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {[
                { label: 'CSV formatı geçerli', status: 'ok', detail: 'OK' },
                { label: 'Zorunlu sütunlar mevcut', status: errors.some(e => e.message.toLowerCase().includes('column') || e.message.toLowerCase().includes('sütun')) ? 'error' : 'ok', detail: errors.some(e => e.message.toLowerCase().includes('column') || e.message.toLowerCase().includes('sütun')) ? 'Sütun hatası' : 'OK' },
                { label: 'Tüm satır verileri geçerli', status: errors.length > 0 ? 'error' : 'ok', detail: errors.length > 0 ? `${errors.length} hata bulundu` : 'OK' },
                { label: 'Dosya veri içeriyor', status: (validCount > 0 || errors.length > 0) ? 'ok' : 'error', detail: (validCount > 0 || errors.length > 0) ? 'OK' : 'Boş dosya' },
              ].map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', height: 44, background: 'var(--c-surface)', borderRadius: 6, overflow: 'hidden', border: '1px solid var(--c-border)' }}>
                  <div style={{ width: 4, height: '100%', backgroundColor: item.status === 'ok' ? 'var(--c-success)' : 'var(--c-danger)' }} />
                  <div style={{ padding: '0 12px', color: item.status === 'ok' ? 'var(--c-success)' : 'var(--c-danger)' }}>
                    {item.status === 'ok' ? <CheckIcon /> : <CrossIcon />}
                  </div>
                  <div style={{ flex: 1, fontSize: '0.88rem', fontWeight: 500, color: 'var(--c-text)' }}>
                    {item.label}
                  </div>
                  <div style={{ padding: '0 16px', fontSize: '0.82rem', color: item.status === 'ok' ? 'var(--c-text-muted)' : 'var(--c-danger)', maxWidth: 200, WebkitLineClamp: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.detail}
                  </div>
                </div>
              ))}
            </div>

            {stage === 'done' && (
               <div style={{ marginTop: 16, padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'rgba(62,207,142,0.1)', border: '1px solid var(--c-success)', color: 'var(--c-success)', fontSize: '0.883rem' }}>
                 ✓ {t('csv.importSuccess', { count: validCount })} başarıyla içe aktarıldı.
               </div>
            )}
          </div>
        )}

        {/* Errors table */}
        {stage === 'invalid' && errors.length > 0 && (
          <div>
            <p style={{ color: 'var(--c-danger)', fontSize: '0.883rem', marginBottom: 10 }}>
              ✗ {t('csv.validationFailed')}
            </p>
            <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid var(--c-border)', borderRadius: 'var(--radius-sm)' }}>
              <table>
                <thead>
                  <tr>
                    <th>{t('csv.row')}</th>
                    <th>{t('csv.column')}</th>
                    <th>{t('csv.error')}</th>
                  </tr>
                </thead>
                <tbody>
                  {errors.map((err, i) => (
                    <tr key={i}>
                      <td><span className="badge badge-red">{err.rowNumber}</span></td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{err.column}</td>
                      <td style={{ color: 'var(--c-text-muted)', fontSize: '0.833rem' }}>{err.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="dialog-footer">
          <button className="btn btn-ghost" onClick={onClose}>{t('common.close')}</button>
          {stage === 'valid' && (
            <button className="btn btn-primary" onClick={handleImport}>
              {t('common.import')}
            </button>
          )}
          {stage === 'done' && (
            <button className="btn btn-primary" onClick={onClose}>{t('common.close')}</button>
          )}
        </div>
      </div>
    </div>
  );
}

// Icons
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const UploadIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...props}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
);
const CrossIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
