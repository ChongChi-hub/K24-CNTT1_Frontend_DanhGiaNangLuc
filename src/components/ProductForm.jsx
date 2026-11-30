export default function ProductForm({
  values,
  errors,
  categories,
  submitting,
  submitLabel,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <form className="product-form" data-testid="product-form" onSubmit={onSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="field-name">Tên sản phẩm</label>
        <input
          id="field-name"
          name="name"
          type="text"
          value={values.name}
          onChange={onChange}
          placeholder="Nhập tên sách (3–100 ký tự)"
        />
        {errors.name && (
          <p className="field-error" data-testid="field-error-name">{errors.name}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="field-sku">SKU</label>
        <input
          id="field-sku"
          name="sku"
          type="text"
          value={values.sku}
          onChange={onChange}
          placeholder="Ví dụ: VH-00123"
        />
        {errors.sku && (
          <p className="field-error" data-testid="field-error-sku">{errors.sku}</p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="field-category">Danh mục</label>
        <select
          id="field-category"
          name="category"
          value={values.category}
          onChange={onChange}
        >
          <option value="">-- Chọn danh mục --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="field-error" data-testid="field-error-category">{errors.category}</p>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="field-price">Giá (₫)</label>
          <input
            id="field-price"
            name="price"
            type="number"
            value={values.price}
            onChange={onChange}
            placeholder="Ví dụ: 120000"
          />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">{errors.price}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="field-stock">Tồn kho</label>
          <input
            id="field-stock"
            name="stock"
            type="number"
            value={values.stock}
            onChange={onChange}
            placeholder="Ví dụ: 10"
          />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">{errors.stock}</p>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="field-status">Trạng thái</label>
        <select
          id="field-status"
          name="status"
          value={values.status}
          onChange={onChange}
        >
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
        {errors.status && (
          <p className="field-error" data-testid="field-error-status">{errors.status}</p>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn-edit" onClick={onCancel} disabled={submitting}>
          Huỷ
        </button>
        <button
          type="submit"
          className="btn-primary"
          data-testid="submit-button"
          disabled={submitting}
        >
          {submitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}