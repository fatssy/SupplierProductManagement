import { useTranslation } from 'react-i18next';

interface Props {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title, message, confirmLabel, cancelLabel,
  danger = false, onConfirm, onCancel,
}: Props) {
  const { t } = useTranslation();
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="dialog" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h2 className="dialog-title">{title}</h2>
        </div>
        <p style={{ color: 'var(--c-text-muted)', fontSize: '0.9rem' }}>{message}</p>
        <div className="dialog-footer">
          <button className="btn btn-ghost" onClick={onCancel}>
            {cancelLabel ?? t('common.cancel')}
          </button>
          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel ?? t('common.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
