# BAMATONG - UI/UX DESIGN & DEVELOPMENT ROADMAP

## PHẦN 1: UI/UX DESIGN

### 1. DESIGN DIRECTION

**Phong cách thiết kế:**
- Modern sports management app
- Clean, minimalist interface
- Professional financial dashboard
- Mobile-first responsive
- Vietnamese language
- Clear visual hierarchy
- Actionable insights

**Màu sắc chính:**
- Primary: Xanh lá thể thao `#10b981` (green-500) hoặc Navy `#1e40af` (blue-800)
- Secondary: Xám `#6b7280` (gray-500)
- Success: `#10b981` (green-500)
- Warning: `#f59e0b` (amber-500)
- Danger: `#ef4444` (red-500)
- Background: `#f9fafb` (gray-50)
- Surface: `#ffffff`
- Text primary: `#111827` (gray-900)
- Text secondary: `#6b7280` (gray-500)

**Typography:**
- Font family: Inter, system-ui, sans-serif
- Headings: 600-700 weight
- Body: 400 weight
- Sizes: 12px, 14px, 16px, 18px, 24px, 32px

---

### 2. COMPONENT LIBRARY

#### 2.1. Base Components

**Button:**
```jsx
// Variants: primary, secondary, outline, ghost, danger
// Sizes: sm, md, lg
<Button variant="primary" size="md">
  Xác nhận
</Button>
```

**Input:**
```jsx
<Input 
  label="Email" 
  type="email" 
  error="Email không hợp lệ"
  required
/>
```

**Badge:**
```jsx
// Variants: success, warning, danger, info, default
<Badge variant="success">Đã thanh toán</Badge>
<Badge variant="warning">Chưa thanh toán</Badge>
```

**Card:**
```jsx
<Card>
  <CardHeader>
    <CardTitle>Tiêu đề</CardTitle>
  </CardHeader>
  <CardContent>
    Nội dung
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

**Modal:**
```jsx
<Modal isOpen={isOpen} onClose={onClose} size="lg">
  <ModalHeader>Tiêu đề</ModalHeader>
  <ModalBody>
    Nội dung
  </ModalBody>
  <ModalFooter>
    <Button onClick={onClose}>Đóng</Button>
  </ModalFooter>
</Modal>
```

**ConfirmDialog:**
```jsx
<ConfirmDialog
  isOpen={isOpen}
  title="Xác nhận xóa"
  message="Bạn có chắc chắn muốn xóa khoản chi này?"
  confirmText="Xóa"
  cancelText="Hủy"
  onConfirm={handleConfirm}
  onCancel={handleCancel}
  variant="danger"
/>
```

**Table:**
```jsx
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Cột 1</TableHead>
      <TableHead>Cột 2</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Data 1</TableCell>
      <TableCell>Data 2</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

**EmptyState:**
```jsx
<EmptyState
  icon={<InboxIcon />}
  title="Chưa có buổi chơi"
  description="Tạo buổi chơi đầu tiên của nhóm"
  action={
    <Button onClick={handleCreate}>
      Tạo buổi chơi
    </Button>
  }
/>
```

**Loading:**
```jsx
<Loading size="lg" text="Đang tải..." />
```

---

### 3. SITEMAP & NAVIGATION

```
/ (Landing Page - Public)
│
├─ /auth
│  ├─ /login
│  └─ /register
│
├─ /dashboard (Personal Dashboard - Protected)
│
├─ /groups (My Groups - Protected)
│
├─ /groups/:groupId (Group Context - Protected)
│  ├─ /dashboard (Group Dashboard)
│  ├─ /members (Thành viên)
│  │
│  ├─ /sessions (Buổi chơi)
│  │  ├─ /new (Tạo mới)
│  │  └─ /:sessionId (Chi tiết)
│  │     ├─ /expenses (Quản lý chi phí)
│  │     └─ /expenses/new
│  │
│  ├─ /inventory (Kho cầu)
│  │  ├─ /import (Nhập kho)
│  │  ├─ /withdraw (Lấy cầu)
│  │  └─ /transactions (Lịch sử)
│  │
│  ├─ /finance (Tài chính)
│  │  ├─ /debts (Công nợ)
│  │  ├─ /fund (Quỹ nhóm)
│  │  └─ /payments (Thanh toán)
│  │
│  └─ /settings (Cài đặt nhóm)
│
├─ /finance (Personal Finance - Protected)
│  ├─ /debts (Công nợ của tôi)
│  └─ /payments (Lịch sử thanh toán)
│
└─ /profile (User Profile - Protected)
```

---

### 4. SCREEN DESIGNS

#### 4.1. Authentication Screens

**Login Screen:**
```
┌─────────────────────────────────────┐
│                                     │
│        [Logo] BAMATONG              │
│    Quản lý nhóm cầu lông            │
│                                     │
│    ┌─────────────────────────┐     │
│    │ Email                   │     │
│    └─────────────────────────┘     │
│                                     │
│    ┌─────────────────────────┐     │
│    │ Mật khẩu                │     │
│    └─────────────────────────┘     │
│                                     │
│    [ Đăng nhập ]                    │
│                                     │
│    Chưa có tài khoản? [Đăng ký]    │
│                                     │
└─────────────────────────────────────┘
```

#### 4.2. Personal Dashboard

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ [☰] Bamatong          [🔔] [👤 User]            │
├─────────────────────────────────────────────────┤
│                                                 │
│  Tổng quan tài chính cá nhân                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Tôi nợ   │ │ Người    │ │ Nợ quỹ  │       │
│  │ 150k     │ │ nợ tôi   │ │ nhóm     │       │
│  │ ───────  │ │ 80k      │ │ 37.5k    │       │
│  └──────────┘ └──────────┘ └──────────┘       │
│                                                 │
│  Nhóm của tôi                    [+ Tạo nhóm]  │
│  ┌─────────────────────────────────────────┐   │
│  │ 🏸 CLB Cầu Lông Hà Nội                  │   │
│  │ 12 thành viên • 15 buổi chơi            │   │
│  │ Số dư: -40k                      [Xem]  │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Công nợ gần đây                                │
│  ┌─────────────────────────────────────────┐   │
│  │ Tôi nợ Trần Văn B        50k  [Trả]    │   │
│  │ Nguyen C nợ tôi          30k            │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

#### 4.3. Group Dashboard

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ [←] CLB Cầu Lông Hà Nội    [Group Switcher ▼]  │
├─────────────────────────────────────────────────┤
│ [Dashboard] [Buổi chơi] [Kho cầu] [Tài chính]  │
├─────────────────────────────────────────────────┤
│                                                 │
│  Tổng quan nhóm                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Thành    │ │ Buổi     │ │ Tồn kho  │       │
│  │ viên     │ │ chơi     │ │ cầu      │       │
│  │ 12       │ │ 15       │ │ 32       │       │
│  └──────────┘ └──────────┘ └──────────┘       │
│                                                 │
│  Quỹ nhóm                                       │
│  ┌─────────────────────────────────────────┐   │
│  │ Phải thu: 150k                          │   │
│  │ Giá trị kho: 400k                       │   │
│  │ 3 thành viên đang nợ            [Chi tiết] │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Buổi chơi sắp tới                              │
│  ┌─────────────────────────────────────────┐   │
│  │ Thứ 3, 25/12/2024 • 18:00-20:00        │   │
│  │ Sân ABC • 5 người                [Xem]  │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Hoạt động gần đây                              │
│  • Trần B đã lấy 3 quả cầu (5 phút trước)      │
│  • Nguyễn A xác nhận thanh toán 50k (1h)       │
│                                                 │
└─────────────────────────────────────────────────┘
```

#### 4.4. Session Detail

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ [←] Buổi chơi thứ 3                    [⋮]     │
├─────────────────────────────────────────────────┤
│                                                 │
│  📅 Thứ 3, 25/12/2024                          │
│  🕐 18:00 - 20:00                              │
│  📍 Sân ABC, Hà Nội                            │
│  👥 5 người tham gia                           │
│  💰 Tổng chi phí: 450.000đ                     │
│                                                 │
│  Người tham gia              [+ Thêm người]     │
│  ┌─────────────────────────────────────────┐   │
│  │ Nguyễn Văn A                            │   │
│  │ Đã ứng: 200k • Phải chịu: 110k          │   │
│  │ → Được nhận lại: 90k          ✓         │   │
│  ├─────────────────────────────────────────┤   │
│  │ Trần Văn B                              │   │
│  │ Đã ứng: 150k • Phải chịu: 110k          │   │
│  │ → Được nhận lại: 40k          ✓         │   │
│  ├─────────────────────────────────────────┤   │
│  │ 🎭 Khách Lê C (vãng lai)                │   │
│  │ Đã ứng: 0đ • Phải chịu: 110k            │   │
│  │ → Cần trả: 110k               ⚠️        │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Chi phí                     [+ Thêm khoản chi] │
│  ┌─────────────────────────────────────────┐   │
│  │ Tiền sân              200k      [Chi tiết]│  │
│  │ Người ứng: A (150k), B (50k)            │   │
│  │ Chia cho: A, B, C, D, E                 │   │
│  ├─────────────────────────────────────────┤   │
│  │ Tiền cầu              50k       [Chi tiết]│  │
│  │ Người ứng: C (50k)                      │   │
│  │ Chia cho: A, B, C, D, E                 │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Công nợ phát sinh                              │
│  • B → A: 50k                                   │
│  • C → A: 50k                                   │
│  • D → A: 60k                                   │
│  • E → A: 30k                                   │
│  • E → B: 30k                                   │
│  • Khách C → B: 10k                             │
│                                                 │
└─────────────────────────────────────────────────┘
```

#### 4.5. Create Expense Modal

**Modal UI:**
```
┌─────────────────────────────────────────────────┐
│ Thêm khoản chi                           [✕]   │
├─────────────────────────────────────────────────┤
│                                                 │
│  Tên khoản chi *                                │
│  ┌─────────────────────────────────────────┐   │
│  │ Tiền sân                                │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Loại chi phí *                                 │
│  [Tiền sân ▼]                                   │
│                                                 │
│  Tổng số tiền *                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ 200,000                            VND  │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Người ứng tiền                 [+ Thêm người]  │
│  ┌─────────────────────────────────────────┐   │
│  │ Nguyễn Văn A           ┌──────────┐ [×] │   │
│  │                        │ 150,000  │     │   │
│  │                        └──────────┘     │   │
│  │ Trần Văn B             ┌──────────┐ [×] │   │
│  │                        │ 50,000   │     │   │
│  │                        └──────────┘     │   │
│  └─────────────────────────────────────────┘   │
│  Tổng: 200,000đ ✓                               │
│                                                 │
│  Phân bổ chi phí                                │
│  ○ Chia đều    ● Tùy chỉnh                     │
│                                                 │
│  [Nếu chia đều] Chọn người chịu:                │
│  ☑ Nguyễn Văn A                                │
│  ☑ Trần Văn B                                  │
│  ☑ Lê Văn C                                    │
│  ☑ Phạm Văn D                                  │
│  ☑ Khách E                                     │
│  → Mỗi người: 40,000đ                           │
│                                                 │
│  Ghi chú                                        │
│  ┌─────────────────────────────────────────┐   │
│  │                                         │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│               [Hủy]  [Tạo khoản chi]           │
│                                                 │
└─────────────────────────────────────────────────┘
```

#### 4.6. Inventory Management

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ [←] Kho cầu                                     │
├─────────────────────────────────────────────────┤
│ [Tổng quan] [Nhập kho] [Lịch sử]              │
├─────────────────────────────────────────────────┤
│                                                 │
│  Tổng tồn kho: 32 quả • Giá trị: 400.000đ      │
│                                                 │
│  Cầu Sao Mai                    [Nhập] [Lấy]   │
│  ┌─────────────────────────────────────────┐   │
│  │ Lô SM-2024-001          12,500đ/quả     │   │
│  │ Nhập: 01/12/2024 • Tồn: 8 quả          │   │
│  │ ████████░░░░░░░░░░░░░░░░  33%           │   │
│  ├─────────────────────────────────────────┤   │
│  │ Lô SM-2024-002          13,000đ/quả     │   │
│  │ Nhập: 15/12/2024 • Tồn: 24 quả         │   │
│  │ ████████████████████████  100%          │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Lịch sử gần đây                                │
│  • Trần B lấy 3 quả (5 phút trước)              │
│  • Nhập 24 quả - Lô SM-2024-002 (1 tuần)       │
│  • Nguyễn A lấy 2 quả (2 tuần)                  │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Withdraw Modal:**
```
┌─────────────────────────────────────────────────┐
│ Lấy cầu từ kho                           [✕]   │
├─────────────────────────────────────────────────┤
│                                                 │
│  Loại cầu: Cầu Sao Mai                         │
│                                                 │
│  Chọn lô *                                      │
│  ○ Lô SM-2024-001 (12,500đ/quả) - Tồn: 8      │
│  ● Lô SM-2024-002 (13,000đ/quả) - Tồn: 24     │
│                                                 │
│  Số lượng *                                     │
│  ┌─────────────────────────────────────────┐   │
│  │ 3                              quả      │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Thành tiền: 39,000đ                            │
│  (Bạn sẽ nợ quỹ nhóm 39,000đ)                  │
│                                                 │
│               [Hủy]  [Xác nhận lấy cầu]        │
│                                                 │
└─────────────────────────────────────────────────┘
```

#### 4.7. Finance - Debts Overview

**Layout:**
```
┌─────────────────────────────────────────────────┐
│ [←] Công nợ nhóm                                │
├─────────────────────────────────────────────────┤
│ [Tổng quan] [Giữa thành viên] [Với quỹ]       │
├─────────────────────────────────────────────────┤
│                                                 │
│  ○ Hiển thị chi tiết    ● Hiển thị bù trừ      │
│                                                 │
│  Công nợ giữa thành viên (Đã bù trừ)           │
│  ┌─────────────────────────────────────────┐   │
│  │ Trần Văn B → Nguyễn Văn A               │   │
│  │ 40,000đ                    [Chi tiết]   │   │
│  │ ⚠️ Chưa thanh toán          [Xác nhận TT]│   │
│  ├─────────────────────────────────────────┤   │
│  │ Lê Văn C → Phạm Văn D                   │   │
│  │ 25,000đ                    [Chi tiết]   │   │
│  │ ⚠️ Chưa thanh toán          [Xác nhận TT]│   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Nợ với quỹ nhóm                                │
│  ┌─────────────────────────────────────────┐   │
│  │ Nguyễn Văn A                            │   │
│  │ 37,500đ (Lấy cầu 3 quả)   [Xác nhận TT] │   │
│  ├─────────────────────────────────────────┤   │
│  │ Trần Văn B                              │   │
│  │ 50,000đ (Lấy cầu 4 quả)   [Xác nhận TT] │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Debt Detail Modal:**
```
┌─────────────────────────────────────────────────┐
│ Chi tiết công nợ: Trần B ↔ Nguyễn A      [✕]  │
├─────────────────────────────────────────────────┤
│                                                 │
│  Số dư ròng: Trần B cần trả Nguyễn A 40,000đ   │
│                                                 │
│  Chi tiết các khoản nợ gốc:                     │
│                                                 │
│  Trần B nợ Nguyễn A                             │
│  ┌─────────────────────────────────────────┐   │
│  │ 50,000đ • Buổi chơi 25/12               │   │
│  │ Nguồn: Tiền sân        [Xem buổi chơi]  │   │
│  │ ⚠️ Chưa thanh toán                       │   │
│  ├─────────────────────────────────────────┤   │
│  │ 50,000đ • Buổi chơi 20/12               │   │
│  │ Nguồn: Nước uống       [Xem buổi chơi]  │   │
│  │ ⚠️ Chưa thanh toán                       │   │
│  └─────────────────────────────────────────┘   │
│  Tổng: 100,000đ                                 │
│                                                 │
│  Nguyễn A nợ Trần B                             │
│  ┌─────────────────────────────────────────┐   │
│  │ 60,000đ • Buổi chơi 22/12               │   │
│  │ Nguồn: Tiền cầu        [Xem buổi chơi]  │   │
│  │ ⚠️ Chưa thanh toán                       │   │
│  └─────────────────────────────────────────┘   │
│  Tổng: 60,000đ                                  │
│                                                 │
│  ───────────────────────────────────────────    │
│  Số dư ròng: 40,000đ (Trần B → Nguyễn A)       │
│                                                 │
│               [Đóng]  [Xác nhận thanh toán]    │
│                                                 │
└─────────────────────────────────────────────────┘
```

#### 4.8. Payment Confirmation

**Modal:**
```
┌─────────────────────────────────────────────────┐
│ Xác nhận thanh toán                      [✕]   │
├─────────────────────────────────────────────────┤
│                                                 │
│  Bạn đang xác nhận thanh toán cho:              │
│                                                 │
│  ☑ Trần B nợ Nguyễn A: 50,000đ (Buổi 25/12)   │
│  ☑ Trần B nợ Nguyễn A: 50,000đ (Buổi 20/12)   │
│  ☐ Nguyễn A nợ Trần B: 60,000đ (Buổi 22/12)   │
│                                                 │
│  Tổng số tiền: 100,000đ                         │
│                                                 │
│  Ghi chú                                        │
│  ┌─────────────────────────────────────────┐   │
│  │ Trần B đã chuyển khoản                  │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ⚠️ Lưu ý: Việc chuyển tiền thực tế phải được  │
│  thực hiện bên ngoài ứng dụng. Chức năng này   │
│  chỉ ghi nhận trạng thái đã thanh toán.        │
│                                                 │
│               [Hủy]  [Xác nhận]                │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

### 5. RESPONSIVE DESIGN

**Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

**Mobile-first approach:**
- Stack elements vertically on mobile
- Collapsible sidebar → Bottom navigation
- Touch-friendly button sizes (min 44px × 44px)
- Swipe gestures for navigation
- Larger font sizes on mobile

**Desktop enhancements:**
- Sidebar navigation
- Multi-column layouts
- Hover states
- Tooltips
- Keyboard shortcuts

---

### 6. DESIGN SYSTEM REFERENCE

Đọc và sử dụng trực tiếp từ `./_references/Fragma-UI`:
- Button styles và variants
- Form components
- Card layouts
- Modal patterns
- Table designs
- Color palette
- Typography scale
- Spacing system

---

## PHẦN 2: DEVELOPMENT ROADMAP

### PHASE 1: PROJECT FOUNDATION (1 tuần)

**Mục tiêu:** Setup môi trường và kiến trúc cơ bản

**Backend:**
- [x] Init Node.js project với ES modules
- [x] Setup Express server
- [x] Connect MongoDB
- [x] Setup JWT authentication
- [x] Create base middleware (auth, errorHandler, asyncHandler)
- [x] Setup constants và utils
- [x] Create AppError class
- [x] Setup CORS và security

**Frontend:**
- [x] Init React + Vite project
- [x] Setup React Router
- [x] Setup Tailwind CSS
- [x] Create base layout components (Header, Sidebar, Footer)
- [x] Setup AuthContext
- [x] Create API service base (axios instance)
- [x] Setup constants

**Deliverables:**
- Backend server chạy được
- Frontend app chạy được
- Có thể gọi API test từ frontend

---

### PHASE 2: AUTHENTICATION (3 ngày)

**Mục tiêu:** Hoàn thiện đăng ký, đăng nhập

**Backend:**
- [x] User model
- [x] Auth controller (register, login, logout, me)
- [x] Auth routes
- [x] Password hashing
- [x] JWT token generation
- [x] HTTP-only cookie setup

**Frontend:**
- [x] Login page
- [x] Register page
- [x] Profile page
- [x] Auth service (API calls)
- [x] Protected routes
- [x] AuthContext implementation
- [x] Logout functionality

**Testing:**
- [x] Unit test: password hashing
- [x] Integration test: register flow
- [x] Integration test: login flow
- [x] E2E test: full auth flow

**Deliverables:**
- User có thể đăng ký, đăng nhập, đăng xuất
- Token được lưu trong HTTP-only cookie
- Protected routes hoạt động

---

### PHASE 3: GROUP MANAGEMENT (4 ngày)

**Mục tiêu:** Quản lý nhóm và thành viên

**Backend:**
- [x] Group model
- [x] GroupMember model
- [x] Group controller (CRUD, members)
- [x] Group routes
- [x] Group membership middleware
- [x] Permission middleware

**Frontend:**
- [x] My Groups page
- [x] Group Detail page
- [x] Create Group modal
- [x] Member Management page
- [x] Group Switcher component
- [x] GroupContext

**Testing:**
- [x] Integration test: create group
- [x] Integration test: add member
- [x] Integration test: permission check

**Deliverables:**
- User có thể tạo nhóm
- Thêm/xóa thành viên
- Phân quyền hoạt động
- Group switcher hoạt động

---

### PHASE 4: SESSION MANAGEMENT (5 ngày)

**Mục tiêu:** Quản lý buổi chơi và người tham gia

**Backend:**
- [x] Session model (với embedded participants)
- [x] Session controller
- [x] Session routes
- [x] Validation cho participants (cả member và guest)

**Frontend:**
- [x] Session List page
- [x] Session Detail page
- [x] Create Session form
- [x] Participant Manager component
- [x] Add Guest functionality
- [x] Session status management

**Testing:**
- [x] Unit test: participant validation
- [x] Integration test: create session with guests
- [x] E2E test: full session flow

**Deliverables:**
- Tạo buổi chơi với thành viên và khách
- Quản lý người tham gia
- Xem chi tiết buổi chơi

---

### PHASE 5: EXPENSE MANAGEMENT (1 tuần)

**Mục tiêu:** Ghi nhận chi phí và phân bổ

**Backend:**
- [x] Expense model (với embedded payers, allocations)
- [x] Expense controller
- [x] Expense routes
- [x] Cost allocator engine (EQUAL, CUSTOM)
- [x] Expense validation (sum checks)

**Frontend:**
- [x] Expense List component
- [x] Create Expense modal
- [x] Payer Form component
- [x] Allocation Form component (chia đều / tùy chỉnh)
- [x] Expense Detail view
- [x] Cost breakdown visualization

**Testing:**
- [x] Unit test: allocateEqual
- [x] Unit test: validateCustomAllocation
- [x] Unit test: sum validations
- [x] Integration test: create expense
- [x] E2E test: expense flow

**Deliverables:**
- Tạo khoản chi với nhiều người ứng
- Phân bổ chi phí linh hoạt
- Validation chính xác

---

### PHASE 6: FINANCIAL CALCULATION ENGINE (1 tuần)

**Mục tiêu:** Tính toán công nợ chính xác

**Backend:**
- [x] Debt model
- [x] debtCalculator.js (core algorithm)
- [x] calculateBalances function
- [x] calculateDebtsFromExpense function
- [x] Generate debts khi tạo expense
- [x] Transaction support

**Testing:**
- [x] Unit test: calculateBalances (Ví dụ 1, 2, 3)
- [x] Unit test: calculateDebtsFromExpense
- [x] Unit test: edge cases (zero balance, single payer)
- [x] Integration test: expense → debts
- [x] Verify total balance = 0

**Deliverables:**
- Công nợ được tạo tự động và chính xác
- Hỗ trợ cả khách vãng lai
- Unit tests 100% pass

---

### PHASE 7: INVENTORY MANAGEMENT (1 tuần)

**Mục tiêu:** Quản lý kho cầu theo lô

**Backend:**
- [x] Inventory model
- [x] InventoryLot model (collection riêng)
- [x] InventoryTransaction model
- [x] Inventory controller (import, withdraw, adjust)
- [x] Inventory service với transaction
- [x] Generate debt khi member withdrawal

**Frontend:**
- [x] Inventory List page
- [x] Import Stock modal
- [x] Withdraw Stock modal (chọn lô)
- [x] Lot selector component
- [x] Transaction History page
- [x] Stock visualization

**Testing:**
- [x] Unit test: unitPrice calculation
- [x] Integration test: import stock
- [x] Integration test: withdraw stock (với transaction)
- [x] Integration test: insufficient stock error
- [x] E2E test: full inventory flow

**Deliverables:**
- Nhập kho theo lô
- Lấy cầu với lô được chọn
- Tạo debt MEMBER_TO_GROUP tự động
- Race condition được xử lý

---

### PHASE 8: DEBT NETTING & AGGREGATION (5 ngày)

**Mục tiêu:** Bù trừ công nợ và tổng hợp

**Backend:**
- [x] debtNetting.js (calculateNetBalance)
- [x] Finance controller (summary, debts list)
- [x] Aggregation queries cho personal và group finance
- [x] Net balance calculation

**Frontend:**
- [x] Group Finance page
- [x] Personal Finance page
- [x] Net balance display (toggle chi tiết/bù trừ)
- [x] Debt Detail modal (trace nguồn gốc)
- [x] Debt Summary cards

**Testing:**
- [x] Unit test: calculateNetBalance
- [x] Integration test: aggregation queries
- [x] E2E test: debt display

**Deliverables:**
- Hiển thị công nợ ròng
- Truy xuất nguồn gốc từng khoản nợ
- Phân biệt M2M và M2G

---

### PHASE 9: PAYMENT MANAGEMENT (4 ngày)

**Mục tiêu:** Xác nhận thanh toán

**Backend:**
- [x] Payment model (với embedded allocations)
- [x] Payment controller (confirmSingle, confirmMultiple)
- [x] Payment routes
- [x] Transaction cho payment
- [x] Update debt status

**Frontend:**
- [x] Confirm Payment modal
- [x] Payment History page
- [x] Select multiple debts UI
- [x] Payment confirmation flow

**Testing:**
- [x] Integration test: confirm single payment
- [x] Integration test: confirm multiple payments
- [x] Integration test: already paid error
- [x] E2E test: payment flow

**Deliverables:**
- Xác nhận thanh toán từng khoản hoặc nhiều khoản
- Lưu lịch sử thanh toán
- Không xác nhận trùng

---

### PHASE 10: DASHBOARD & UI POLISH (5 ngày)

**Mục tiêu:** Hoàn thiện UI và UX

**Frontend:**
- [x] Personal Dashboard
- [x] Group Dashboard
- [x] Summary cards với số liệu thực
- [x] Recent activities timeline
- [x] Loading states
- [x] Empty states
- [x] Error states
- [x] Success notifications
- [x] Responsive design
- [x] Animation và transition

**Backend:**
- [x] Dashboard APIs (summary data)
- [x] Recent activities API

**Deliverables:**
- Dashboard đầy đủ thông tin
- UX mượt mà
- Responsive trên mobile

---

### PHASE 11: TESTING & BUG FIXING (1 tuần)

**Mục tiêu:** Đảm bảo chất lượng

**Testing:**
- [x] Complete unit tests (target 80% coverage)
- [x] Complete integration tests
- [x] E2E test scenarios:
  - Full workflow: Register → Create group → Session → Expense → Debt → Payment
  - Guest participant flow
  - Inventory flow
  - Multi-group scenario
- [x] Security testing
- [x] Performance testing
- [x] Browser compatibility

**Bug Fixing:**
- Fix tất cả bugs phát hiện
- Edge cases handling
- Error messages improvement
- Validation improvement

**Deliverables:**
- Test coverage >= 80%
- Zero critical bugs
- Smooth user experience

---

### PHASE 12: DEPLOYMENT (3 ngày)

**Mục tiêu:** Deploy lên production

**Backend:**
- [x] Setup MongoDB Atlas
- [x] Deploy to Render/Railway
- [x] Environment variables setup
- [x] CORS configuration
- [x] Rate limiting
- [x] Logging

**Frontend:**
- [x] Build production
- [x] Deploy to Vercel
- [x] Environment variables setup
- [x] API URL configuration

**Documentation:**
- [x] README.md
- [x] API documentation
- [x] User guide (tiếng Việt)
- [x] Deployment guide

**Deliverables:**
- App hoạt động trên production
- HTTPS enabled
- Documentation đầy đủ

---

### TỔNG THỜI GIAN DỰ KIẾN: 8-10 TUẦN

**Phân bổ:**
- Foundation & Auth: 1.5 tuần
- Core features (Group, Session, Expense): 2.5 tuần
- Financial engine: 1 tuần
- Inventory: 1 tuần
- Finance & Payment: 1.5 tuần
- UI Polish: 0.5 tuần
- Testing: 1 tuần
- Deployment: 0.5 tuần

**Buffer:** 1-2 tuần cho unexpected issues

---

### PRIORITY MATRIX

**Must Have (MVP):**
- Authentication
- Group management
- Session management
- Expense management (basic)
- Debt calculation
- Payment confirmation (basic)

**Should Have:**
- Inventory management
- Debt netting display
- Dashboard
- Responsive design

**Could Have:**
- Advanced filters
- Export data
- Charts và statistics
- Email notifications

**Won't Have (Post-MVP):**
- Zalo Mini App
- Native mobile app
- Payment gateway integration
- Advanced reports
- Multi-language

---

Đã hoàn thành toàn bộ 7 bước phân tích và thiết kế hệ thống Bamatong!
