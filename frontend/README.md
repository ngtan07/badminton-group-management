# Bamatong Frontend

React + Vite client cho Bamatong.

## Chạy local

```bash
cp .env.example .env
npm install
npm run dev
```

Ứng dụng mặc định chạy tại `http://localhost:5173` và gọi API theo `VITE_API_URL` (mặc định: `http://localhost:5000/api`).

## Kiểm tra

```bash
npm run build
npm run lint
```

Phase 1 cung cấp router, auth context tạm thời, protected-route primitive và responsive application shell. Dữ liệu dashboard hiện là empty state có chủ đích; module domain/API sẽ thay thế ở các phase tiếp theo.
