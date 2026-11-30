import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/products', { params: { page: 1, limit: 8 } });
      setProducts(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Không thể tải danh sách');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget.id}`);
      setDeleteTarget(null);
      showToast('Đã xoá sản phẩm');
      await fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Xoá sản phẩm thất bại');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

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

      {loading && (
        <p className="status-box" data-testid="loading">Đang tải danh sách sản phẩm...</p>
      )}

      {!loading && error && (
        <div className="status-box" data-testid="error-message">
          <p className="error-text">{error}</p>
          <button type="button" className="btn-edit" data-testid="retry-button" onClick={fetchProducts}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="status-box" data-testid="empty-state">
          <p>Chưa có sản phẩm nào.</p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onEdit={(product) => navigate(`/products/${product.id}/edit`)}
          onDelete={(product) => setDeleteTarget(product)}
        />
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