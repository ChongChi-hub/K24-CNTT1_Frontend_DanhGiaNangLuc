import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { useToast } from '../context/ToastContext.jsx';

const INITIAL_VALUES = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

const SKU_REGEX = /^[A-Z]{2}-\d{5}$/;

function validateForm(values) {
  const errs = {};
  const trimmedName = values.name.trim();
  if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
    errs.name = 'Tên sản phẩm từ 3 đến 100 ký tự';
  }
  if (!SKU_REGEX.test(values.sku.trim())) {
    errs.sku = 'SKU phải có dạng 2 chữ hoa, dấu gạch ngang và 5 chữ số (vd: VH-00001)';
  }
  if (!values.category) {
    errs.category = 'Vui lòng chọn danh mục';
  }
  const price = Number(values.price);
  if (values.price === '' || Number.isNaN(price) || price <= 0) {
    errs.price = 'Giá phải là số lớn hơn 0';
  }
  const stock = Number(values.stock);
  if (values.stock === '' || !Number.isInteger(stock) || stock < 0) {
    errs.stock = 'Tồn kho phải là số nguyên >= 0';
  }
  return errs;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function loadInitial() {
      setLoading(true);
      setNotFoundError('');
      try {
        const catRes = await api.get('/categories');
        if (!cancelled) setCategories(catRes.data);

        if (isEdit) {
          const prodRes = await api.get(`/products/${id}`);
          if (!cancelled) {
            const p = prodRes.data;
            setValues({
              name: p.name ?? '',
              sku: p.sku ?? '',
              category: p.category ?? '',
              price: p.price ?? '',
              stock: p.stock ?? '',
              status: p.status ?? 'active',
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err.response?.status === 404) {
            setNotFoundError('Không tìm thấy sản phẩm');
          } else {
            setNotFoundError(err.response?.data?.message || err.message || 'Không thể tải dữ liệu');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadInitial();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setSubmitError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const clientErrors = validateForm(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      name: values.name.trim(),
      sku: values.sku.trim(),
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    };

    setSubmitting(true);
    setSubmitError('');
    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if ((status === 409 || status === 400) && data?.field) {
        setErrors((prev) => ({ ...prev, [data.field]: data.message }));
      } else {
        setSubmitError(data?.message || err.message || 'Lưu sản phẩm thất bại');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <p className="status-box" data-testid="loading">Đang tải dữ liệu...</p>;
  }

  if (notFoundError) {
    return (
      <div className="status-box">
        <p className="error-text" data-testid="error-message">{notFoundError}</p>
        <button type="button" className="btn-edit" onClick={() => navigate('/products')}>
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <section className="form-page">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>

      {submitError && (
        <p className="error-text" data-testid="error-message">{submitError}</p>
      )}

      <ProductForm
        values={values}
        errors={errors}
        categories={categories}
        submitting={submitting}
        submitLabel={isEdit ? 'Cập nhật' : 'Lưu sản phẩm'}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/products')}
      />
    </section>
  );
}