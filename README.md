# Quản lý đồ lon (ReactJS)

## Chạy dự án
1. Cài Node.js bản LTS.
2. Giải nén thư mục dự án.
3. Mở terminal tại thư mục `quan-ly-do-lon`.
4. Chạy:

```bash
npm install
npm run dev
```

5. Mở địa chỉ Vite hiển thị trong terminal (thường là http://localhost:5173).

## Chức năng
- Theo dõi số lượng theo từng ngày.
- Nhập lon lẻ, thùng 24 lon và thùng 28 lon.
- Tự động tính tổng lon theo mặt hàng và tổng trong ngày.
- Thống kê tổng số thùng và tổng số lon trong tháng đang chọn.
- Thêm/xóa mặt hàng.
- Tự động lưu dữ liệu trong localStorage của trình duyệt.
- Xuất dữ liệu dạng CSV, có thể mở bằng Excel.

## Lưu ý
Dữ liệu hiện lưu trên trình duyệt và máy tính đang sử dụng, chưa đồng bộ giữa nhiều thiết bị. Nếu xóa dữ liệu trình duyệt hoặc đổi máy, dữ liệu có thể mất. Muốn dùng chung nhiều máy cần bổ sung backend và cơ sở dữ liệu.
