import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Pagination from '../components/Pagination.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDebounce from '../hooks/useDebounce.js';
import useProductSearch from '../hooks/useProductSearch.js';

const PAGE_LIMIT = 8;

function parsePage(rawPage) {
  const num = Number(rawPage);
  return Number.isInteger(num) && num >= 1 ? num : 1;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const urlPage = parsePage(searchParams.get('page'));

  const [searchInput, setSearchInput] = useState(urlQ);
  const debouncedSearch = useDebounce(searchInput, 500);
  const latestUrlQ = useRef(urlQ);
  latestUrlQ.current = urlQ;

  const [categories, setCategories] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const {
    data: products,
    total,
    loading,
    error,
    refetch,
  } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page: urlPage,
    limit: PAGE_LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  useEffect(() => {
    let cancelled = false;
    api
      .get('/categories')
      .then((res) => {
        if (!cancelled) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  const updateUrlParams = useCallback(
    (patch) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        const nextQ = patch.q !== undefined ? patch.q : prev.get('q') || '';
        const nextCategory =
          patch.category !== undefined ? patch.category : prev.get('category') || '';
        const nextStatus =
          patch.status !== undefined ? patch.status : prev.get('status') || '';
        const nextPage =
          patch.page !== undefined ? patch.page : parsePage(prev.get('page'));

        if (nextQ) next.set('q', nextQ);
        else next.delete('q');

        if (nextCategory) next.set('category', nextCategory);
        else next.delete('category');

        if (nextStatus) next.set('status', nextStatus);
        else next.delete('status');

        if (nextPage > 1) next.set('page', String(nextPage));
        else next.delete('page');

        return next;
      });
    },
    [setSearchParams],
  );

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === latestUrlQ.current) return;
    updateUrlParams({ q: trimmed, page: 1 });
  }, [debouncedSearch, updateUrlParams]);

  useEffect(() => {
    if (!loading && !error && total > 0 && urlPage > totalPages) {
      updateUrlParams({ page: totalPages });
    }
  }, [loading, error, total, urlPage, totalPages, updateUrlParams]);

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setActionError('');
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      refetch();
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'Xoá sản phẩm thất bại');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const displayError = actionError || error;

  return (
    <section>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          className="filter-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          className="filter-select"
          data-testid="category-filter"
          value={urlCategory}
          onChange={(e) => updateUrlParams({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          data-testid="status-filter"
          value={urlStatus}
          onChange={(e) => updateUrlParams({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {loading && (
        <p className="status-box" data-testid="loading">Đang tải danh sách sản phẩm...</p>
      )}

      {!loading && displayError && (
        <div className="status-box" data-testid="error-message">
          <p className="error-text">{displayError}</p>
          <button
            type="button"
            className="btn-edit"
            data-testid="retry-button"
            onClick={() => {
              setActionError('');
              refetch();
            }}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !displayError && products.length === 0 && (
        <div className="status-box" data-testid="empty-state">
          <p>Không có sản phẩm phù hợp.</p>
        </div>
      )}

      {!loading && !displayError && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            onEdit={(product) => navigate(`/products/${product.id}/edit`)}
            onDelete={(product) => setDeleteTarget(product)}
          />
          <Pagination
            page={urlPage}
            totalPages={totalPages}
            onPageChange={(nextPage) => updateUrlParams({ page: nextPage })}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xoá sản phẩm"
        message={
          deleteTarget
            ? `Bạn có chắc muốn xoá "${deleteTarget.name}" (${deleteTarget.sku})?`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}