export default function Pagination({ page, totalPages, onPageChange }) {
  return (
    <div className="pagination" data-testid="pagination">
      <button
        type="button"
        className="btn-edit"
        data-testid="page-prev"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Trước
      </button>

      <span className="page-current" data-testid="page-current">
        {page} / {totalPages}
      </span>

      <button
        type="button"
        className="btn-edit"
        data-testid="page-next"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sau
      </button>
    </div>
  );
}