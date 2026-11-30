# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Đào Trọng Trí
- **Lớp:** K24-CNTT1
- **Link repository:** https://github.com/ChongChi-hub/K24-CNTT1_Frontend_DanhGiaNangLuc.git
- **Hệ điều hành (Windows/macOS):** macOS
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** a9ddb69 ket thuc pha 1
- **Phiên bản Node.js (gõ `node -v`):** v25.7.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API mock ở chế độ chậm: `npm run api:cham` (request có q bắt đầu bằng "tieu" trễ 2,5 giây; các request khác trễ 0,1 giây).
2. Nhập từ khoá "tieu" vào ô tìm kiếm để gửi request GET /api/products?q=tieu (đang chờ phản hồi 2,5 giây).
3. Trong lúc request "tieu" chưa trả về, đổi từ khoá sang "truyen" (hoặc xoá trắng ô tìm kiếm) để gửi request mới (trả về sau 0,1 giây).
```

Kết quả hiển thị:

```text
Lúc đầu danh sách hiển thị đúng các sản phẩm khớp "truyen" (như "Truyện tranh Biển Xanh Pro"), nhưng sau khoảng 2,5 giây khi request "tieu" trả về muộn thì bảng bị ghi đè lại thành danh sách "Tiểu thuyết ..." (ví dụ "Tiểu thuyết Hoa Sữa Pro") dù ô tìm kiếm và URL đang là "truyen".
```

Kết quả đúng:

```text
Danh sách phải luôn khớp với từ khoá mới nhất là "truyen" (24 sản phẩm truyện tranh, đầu danh sách là "Truyện tranh Biển Xanh Pro") và không bị dữ liệu của request cũ "tieu" ghi đè.
```

#### b) Vì sao hook hiển thị sai

Trong `src/ai/useProductSearch_ai.js`, `useEffect` gọi API nhưng không dùng `AbortController` hay cờ huỷ trong hàm cleanup để huỷ/bỏ qua request cũ khi tham số tìm kiếm thay đổi. Do đó khi request cũ (`q=tieu`, trễ 2,5 giây) hoàn thành sau request mới (`q=truyen`, trễ 0,1 giây), nó vẫn gọi `setData`/`setTotal` và ghi đè dữ liệu cũ lên state hiện tại (lỗi race condition).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Hướng dẫn làm tìm kiếm debounce 500 ms, phân trang và đồng bộ URL bằng `useSearchParams` | Gợi ý `src/hooks/useDebounce.js`, `src/components/Pagination.jsx` và đồng bộ `searchInput` với `urlQ` trong `src/pages/ProductListPage.jsx` | Sửa & giữ | Thêm `useRef` giữ `latestUrlQ` và chỉ cập nhật URL khi `debouncedSearch.trim()` khác `latestUrlQ.current` để tránh bị reset `page=1` khi bấm Back/Forward trình duyệt | Chạy `npx vite build` (build thành công, 0 lỗi) và `npm run tu-kiem-tra` (3/3 test PASS) |
| 2 | Hướng dẫn sửa hook `useProductSearch_ai.js` bằng `AbortController` để chống race condition | Gợi ý `src/hooks/useProductSearch.js` truyền `signal: controller.signal` vào `api.get` và gọi `controller.abort()` khi cleanup | Sửa & giữ | Bổ sung kiểm tra `!controller.signal.aborted` trong `finally` (tránh request bị huỷ tắt nhầm `loading` của request mới), ưu tiên `err.response?.data?.message` và thêm `refetch` cho nút Thử lại / sau khi xoá | Chạy thử với `mock-api/server.js --mode cham`: gửi `q=tieu` rồi huỷ và gửi `q=truyen`, log server ghi nhận `{"q":"tieu","aborted":true}` và UI giữ đúng `"Truyện tranh Biển Xanh Pro"` |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng (`"   "`): dùng `.trim()` trước khi đồng bộ lên URL và gọi API để không gửi truy vấn rác.
- Tham số `page` âm hoặc không hợp lệ (ví dụ `page=-3`, `page=abc`): hàm `parsePage` ép về `1`.
- Tham số `page` vượt quá tổng số trang (ví dụ `page=999` khi có dữ liệu): tự động chuẩn hoá về trang cuối `totalPages`.
