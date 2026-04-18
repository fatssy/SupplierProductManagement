import { useTranslation } from 'react-i18next';

interface Props {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({ page, totalPages, totalCount, pageSize, onPageChange, onPageSizeChange }: Props) {
  const { t } = useTranslation();

  const pages = buildPageNumbers(page, totalPages);

  return (
    <div className="pagination">
      <span>
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)} {t('common.of')} {totalCount} {t('common.rows')}
      </span>

      <div className="pagination-pages">
        <button
          className="page-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          ‹
        </button>

        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`ellipsis-${i}`} className="page-btn" style={{ cursor: 'default' }}>…</span>
          ) : (
            <button
              key={p}
              className={`page-btn${page === p ? ' active' : ''}`}
              onClick={() => onPageChange(p as number)}
            >
              {p}
            </button>
          )
        )}

        <button
          className="page-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          ›
        </button>
      </div>

      <select
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        style={{ width: 'auto', padding: '4px 8px', fontSize: '0.8rem' }}
      >
        {[10, 25, 50, 100].map((s) => (
          <option key={s} value={s}>{s} / {t('common.page')}</option>
        ))}
      </select>
    </div>
  );
}

function buildPageNumbers(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '…')[] = [1];
  if (current > 3) pages.push('…');
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p);
  if (current < total - 2) pages.push('…');
  pages.push(total);
  return pages;
}
