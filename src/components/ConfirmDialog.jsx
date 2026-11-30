export default function ConfirmDialog({ open, title, message, loading, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="confirm-dialog" data-testid="confirm-dialog" role="dialog" aria-modal="true">
        <h3>{title || 'Xác nhận xoá'}</h3>
        <p>{message}</p>
        <div className="dialog-actions">
          <button
            type="button"
            className="btn-edit"
            data-testid="confirm-no"
            disabled={loading}
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn-primary"
            data-testid="confirm-yes"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? 'Đang xoá...' : 'Xoá'}
          </button>
        </div>
      </div>
    </div>
  );
}