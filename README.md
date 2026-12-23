# Bamatong

Web app quản lý nhóm cầu lông đa nhóm: thành viên, buổi chơi, chi phí, công nợ, quỹ và kho cầu.

## Cấu trúc

- `frontend/`: React + Vite + React Router + Tailwind CSS.
- `backend/`: Express ES Modules + Mongoose, REST API tại `/api`.
- `ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `FINANCIAL_ENGINE.md`: tài liệu thiết kế đã thống nhất.

## Yêu cầu

- Node.js 20+ (khuyến nghị phiên bản LTS).
- MongoDB chỉ cần khi bắt đầu các module dữ liệu. Nền tảng backend hiện vẫn chạy được khi thiếu `MONGO_URI`.

## Khởi động local

1. Sao chép các biến môi trường mẫu:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

2. Cài dependencies và chạy backend:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

   Kiểm tra: `GET http://localhost:5000/api/health`

3. Ở terminal khác, chạy frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Mở `http://localhost:5173`.

## Kiểm tra nền tảng

```bash
cd backend && npm test
cd ../frontend && npm run build && npm run lint
```

## Lưu ý Phase 1

Xác thực frontend hiện là state tạm thời để kiểm tra routing/app shell. Tại `/auth/login`, nhấn **Xem giao diện mẫu** để vào khu vực được bảo vệ. API xác thực, mô hình domain và MongoDB sẽ được triển khai ở các phase module tiếp theo.
