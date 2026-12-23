# BAMATONG - PHÂN TÍCH NGHIỆP VỤ VÀ THIẾT KẾ HỆ THỐNG

## 1. USE CASE DIAGRAM

```mermaid
graph TB
    Guest[Khách vãng lai]
    User[Người dùng]
    Member[Thành viên nhóm]
    Admin[Quản trị viên nhóm]

    subgraph "Authentication"
        UC1[Đăng ký tài khoản]
        UC2[Đăng nhập]
        UC3[Quản lý profile]
    end

    subgraph "Group Management"
        UC4[Tạo nhóm mới]
        UC5[Tham gia nhóm]
        UC6[Quản lý thành viên]
        UC7[Phân quyền]
    end

    subgraph "Session Management"
        UC8[Tạo buổi chơi]
        UC9[Thêm thành viên vào buổi]
        UC10[Thêm khách vãng lai]
        UC11[Xem chi tiết buổi chơi]
    end

    subgraph "Expense Management"
        UC12[Ghi nhận khoản chi]
        UC13[Thêm người ứng tiền]
        UC14[Phân bổ chi phí]
        UC15[Xem chi phí buổi chơi]
    end

    subgraph "Inventory Management"
        UC16[Nhập kho cầu]
        UC17[Lấy cầu từ kho]
        UC18[Sử dụng cầu cho buổi chơi]
        UC19[Xem tồn kho]
        UC20[Điều chỉnh kho]
    end

    subgraph "Financial Management"
        UC21[Xem công nợ cá nhân]
        UC22[Xem công nợ nhóm]
        UC23[Xem chi tiết khoản nợ]
        UC24[Xem quỹ nhóm]
    end

    subgraph "Payment Management"
        UC25[Xác nhận thanh toán]
        UC26[Xem lịch sử thanh toán]
    end

    Guest --> UC10
    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    
    Member --> UC11
    Member --> UC15
    Member --> UC17
    Member --> UC19
    Member --> UC21
    Member --> UC22
    Member --> UC23
    Member --> UC25
    Member --> UC26
    
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9
    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC16
    Admin --> UC18
    Admin --> UC20
    Admin --> UC24
```

## 2. CÁC USE CASE CHI TIẾT

### UC12: Ghi nhận khoản chi

**Actor:** GROUP_ADMIN

**Precondition:**
- Đã tạo buổi chơi
- Đã có người tham gia

**Main Flow:**
1. Admin chọn buổi chơi cần ghi nhận chi phí
2. Nhập thông tin khoản chi:
   - Tên khoản chi (VD: Tiền sân)
   - Loại chi phí
   - Tổng số tiền
3. Thêm người ứng tiền:
   - Chọn người ứng (có thể nhiều người)
   - Nhập số tiền mỗi người ứng
   - Hệ thống validate: Tổng tiền ứng = Tổng khoản chi
4. Phân bổ chi phí:
   - Chọn phương thức: EQUAL hoặc CUSTOM
   - Nếu EQUAL: Chọn những người chịu → hệ thống chia đều
   - Nếu CUSTOM: Nhập số tiền từng người chịu
   - Hệ thống validate: Tổng phân bổ = Tổng khoản chi
5. Xác nhận tạo khoản chi
6. Hệ thống:
   - Lưu khoản chi
   - Lưu danh sách người ứng và số tiền
   - Lưu danh sách người chịu và số tiền
   - Tính toán và tạo công nợ tương ứng

**Postcondition:**
- Khoản chi được ghi nhận
- Công nợ được tạo giữa các bên liên quan

**Business Rules:**
- BR08, BR09, BR10, BR11, BR29

---

### UC17: Lấy cầu từ kho

**Actor:** GROUP_MEMBER

**Precondition:**
- Là thành viên nhóm
- Kho có cầu tồn

**Main Flow:**
1. Thành viên mở kho cầu của nhóm
2. Xem danh sách loại cầu và tồn kho
3. Chọn loại cầu muốn lấy
4. Hệ thống hiển thị các lô cầu:
   - Mã lô
   - Đơn giá
   - Số lượng tồn
5. Thành viên chọn lô cụ thể
6. Nhập số lượng muốn lấy
7. Hệ thống validate:
   - Số lượng > 0
   - Số lượng <= Tồn kho lô
8. Xác nhận lấy cầu
9. Hệ thống:
   - Trừ tồn kho lô đã chọn
   - Tạo giao dịch xuất kho loại MEMBER_WITHDRAWAL
   - Tính giá trị: Số lượng × Đơn giá lô
   - Tạo công nợ MEMBER_TO_GROUP
   - Lưu lịch sử giao dịch

**Postcondition:**
- Tồn kho giảm
- Thành viên có khoản nợ với quỹ nhóm
- Lịch sử xuất kho được ghi nhận

**Alternative Flow:**
- 7a. Số lượng vượt tồn → Hiển thị lỗi, yêu cầu nhập lại
- 9a. Lô đã chọn vừa hết tồn (race condition) → Transaction rollback, thông báo lỗi

**Business Rules:**
- BR12, BR13, BR14, BR15, BR30

---

### UC25: Xác nhận thanh toán

**Actor:** GROUP_MEMBER (bất kỳ thành viên nào)

**Precondition:**
- Có khoản công nợ UNPAID
- Người trả đã chuyển tiền thực tế ngoài hệ thống

**Main Flow:**
1. Thành viên xem danh sách công nợ chưa thanh toán
2. Chọn một hoặc nhiều khoản nợ:
   - Hiển thị: Người trả, Người nhận, Số tiền, Nguồn phát sinh
3. Nhập ghi chú (optional)
4. Nhấn "Xác nhận đã thanh toán"
5. Hệ thống:
   - Cập nhật trạng thái các khoản nợ → PAID
   - Lưu payment record:
     - Các khoản nợ được thanh toán
     - Người xác nhận
     - Thời điểm xác nhận
     - Ghi chú
   - Tạo PaymentAllocation liên kết payment với các debt gốc

**Postcondition:**
- Khoản nợ chuyển sang PAID
- Lịch sử thanh toán được ghi nhận
- Công nợ ròng được cập nhật

**Alternative Flow:**
- 5a. Khoản nợ đã được xác nhận bởi người khác → Hiển thị lỗi

**Business Rules:**
- BR23, BR24, BR25, BR26, BR27

---

## 3. BUSINESS RULES SUMMARY

### Quy tắc chi phí (BR08-BR11)
- **BR08:** Người ứng tiền ≠ Người chịu chi phí
- **BR09:** Một khoản chi có thể nhiều người ứng
- **BR10:** Tổng tiền ứng = Tổng khoản chi
- **BR11:** Tổng tiền phân bổ = Tổng khoản chi

### Quy tắc kho cầu (BR12-BR16)
- **BR12:** Thành viên lấy cầu → Nợ quỹ nhóm
- **BR13:** Xuất kho phải chọn lô cụ thể
- **BR14:** Đơn giá xuất = Đơn giá lô được chọn
- **BR15:** Không xuất vượt tồn kho
- **BR16:** Cầu dùng chung ≠ Cầu lấy riêng (không tính trùng)

### Quy tắc công nợ (BR17-BR22)
- **BR17:** Công nợ M2M ≠ Công nợ M2G
- **BR18:** Công nợ cộng dồn qua nhiều buổi
- **BR19:** Bù trừ trên UI, giữ nguyên dữ liệu gốc
- **BR20:** Phải lưu nguồn gốc từng khoản nợ
- **BR21:** Không bù trừ giữa các nhóm
- **BR22:** Không bù trừ M2M với M2G

### Quy tắc thanh toán (BR23-BR28)
- **BR23:** Thanh toán thực tế ngoài app
- **BR24:** Mọi thành viên có quyền xác nhận
- **BR25:** Một lần xác nhận là đủ
- **BR26:** Lưu người xác nhận + thời điểm
- **BR27:** Không xác nhận trùng
- **BR28:** Tiền thừa không thuộc scope

### Quy tắc truy xuất (BR29-BR33)
- **BR29:** Mọi khoản nợ phải truy xuất được nguồn
- **BR30:** Mọi giao dịch kho phải có lịch sử
- **BR31:** Không xóa dữ liệu tài chính đã phát sinh
- **BR32:** Tính toán tài chính tại backend
- **BR33:** Nghiệp vụ đa-document phải atomic

---

## 4. ĐIỂM CẦN LÀM RÕ

### 4.1. Quy tắc xử lý số dư ròng khi thanh toán ✅

**Tình huống:**
- A nợ B: 100.000đ (buổi 1)
- B nợ A: 60.000đ (buổi 2)
- Số dư ròng: A cần trả B 40.000đ

**QUYẾT ĐỊNH: Phương án D - Hybrid**

Hệ thống hỗ trợ cả hai cách thanh toán:

**Cách 1: Thanh toán từng khoản riêng lẻ**
- Thành viên chọn 1 khoản nợ cụ thể
- VD: Chọn "A nợ B 100k" → Xác nhận thanh toán
- Khoản này chuyển sang PAID
- Các khoản khác không ảnh hưởng

**Cách 2: Thanh toán nhiều khoản cùng lúc (Net Settlement)**
- Thành viên chọn nhiều khoản nợ
- VD: Chọn cả "A nợ B 100k" VÀ "B nợ A 60k"
- Xác nhận thanh toán với ghi chú "Thanh toán số dư ròng 40k"
- Cả hai khoản chuyển sang PAID
- Payment record lưu cả hai debtIds

**Implementation:**
- UI có checkbox để chọn nhiều khoản
- Nút "Thanh toán đã chọn" tính tổng và confirm
- Backend tạo một Payment record với array debtIds
- Tất cả debts trong array chuyển sang PAID cùng lúc

### 4.2. Quyền tạo buổi chơi và nhập chi phí ✅

**QUYẾT ĐỊNH: Thêm quyền chi tiết**

**Các quyền mới:**
- `CAN_CREATE_SESSION`: Có thể tạo buổi chơi
- `CAN_RECORD_EXPENSE`: Có thể ghi nhận chi phí
- `CAN_MANAGE_INVENTORY`: Có thể nhập/xuất/điều chỉnh kho

**Phân quyền mặc định:**
- **GROUP_ADMIN:** Có tất cả quyền
- **GROUP_MEMBER:** Chỉ xem, không có quyền nào

**Cấp quyền:**
- Admin có thể cấp từng quyền cụ thể cho member
- VD: Member A được cấp `CAN_CREATE_SESSION` nhưng không có `CAN_RECORD_EXPENSE`

**Implementation:**
- GroupMember model thêm field `permissions: [String]`
- Middleware `requirePermission(permissionName)` check permissions array
- UI chỉ hiển thị các nút/trang user có quyền

### 4.3. Xử lý khi sửa/xóa dữ liệu đã phát sinh công nợ ✅

**QUYẾT ĐỊNH: Phương án A - Không cho sửa/xóa**

**Quy tắc:**
- Khi expense đã tạo debts → Không cho UPDATE hoặc DELETE
- API trả lỗi 400: "Cannot modify expense with existing debts"

**Lý do:**
- Đơn giản, tránh phức tạp hóa
- Đảm bảo tính nhất quán dữ liệu
- Phù hợp với tính chất tài chính (audit trail)

**Workaround:**
- Nếu sai sót: Admin tạo khoản chi điều chỉnh mới (ghi âm hoặc ghi dương)
- Expense cũ vẫn giữ nguyên, có thể đánh dấu "Đã điều chỉnh"

### 4.4. Trạng thái buổi chơi ✅

**QUYẾT ĐỊNH: 4 trạng thái**

```
DRAFT → ACTIVE → FINALIZED → (CANCELLED)
```

**DRAFT (Nháp):**
- Mới tạo, chưa diễn ra
- Có thể sửa mọi thông tin (thời gian, địa điểm, người tham gia)
- Có thể xóa
- Chưa tạo chi phí

**ACTIVE (Đang hoạt động):**
- Buổi chơi đang/đã diễn ra, chưa chốt
- Có thể ghi nhận chi phí
- Có thể sửa người tham gia (cẩn thận nếu đã có expense)
- Không thể xóa

**FINALIZED (Đã chốt):**
- Đã kết thúc, đã chốt toàn bộ chi phí
- Không thể sửa/xóa expense
- Không thể sửa người tham gia
- Chỉ có thể xem

**CANCELLED (Đã hủy):**
- Có thể hủy từ DRAFT hoặc ACTIVE
- Nếu đã có expense, cần xử lý đặc biệt (ngoài MVP scope)

**Chuyển trạng thái:**
- Admin gọi API `PATCH /sessions/:id/status`
- UI có nút "Bắt đầu buổi chơi" (DRAFT → ACTIVE)
- UI có nút "Kết thúc và chốt" (ACTIVE → FINALIZED)

### 4.5. Điều chỉnh kho ✅

**QUYẾT ĐỊNH: Chỉ ADMIN, không phát sinh công nợ**

**Quyền:**
- Chỉ GROUP_ADMIN có quyền điều chỉnh kho
- Không có role THỦ KHO riêng (có thể thêm sau nếu cần)

**Quy tắc:**
- Điều chỉnh giảm: Không phát sinh công nợ (coi như hao hụt, mất mát)
- Điều chỉnh tăng: Không ảnh hưởng tài chính (coi như phát hiện thừa khi kiểm kê)
- Bắt buộc nhập lý do điều chỉnh
- Lưu đầy đủ audit trail (ai, khi nào, lý do, số lượng trước/sau)

**Trường hợp thực tế:**
- Kiểm kê phát hiện thiếu 10 quả → Admin điều chỉnh -10, lý do "Kiểm kê 22/12/2024"
- Không tìm ai chịu trách nhiệm, không tạo debt

**Implementation:**
- API: `PATCH /inventory/:inventoryId/lots/:lotId/adjust`
- Body: `{ quantity: -10, reason: "..." }`
- Tạo InventoryTransaction type=ADJUSTMENT

---

## 5. PHÂN TÍCH RỦI RO

### 5.1. Race Condition

**Tình huống:** Hai người cùng lúc lấy cầu từ cùng một lô

**Giải pháp:**
- Sử dụng MongoDB Transaction
- Optimistic locking với version field
- Validate tồn kho trong transaction

### 5.2. Duplicate Payment Confirmation

**Tình huống:** Hai người cùng xác nhận một khoản nợ

**Giải pháp:**
- Check trạng thái khoản nợ trước khi update
- Sử dụng unique constraint hoặc transaction
- Hiển thị lỗi rõ ràng

### 5.3. Floating Point Error

**Tình huống:** Chia tiền không đều, phần dư bị sai số

**Giải pháp:**
- Sử dụng integer (VND nguyên)
- Phân bổ phần dư theo quy tắc cố định (VD: người đầu tiên nhận/chịu thêm)
- Luôn validate: Tổng phân bổ = Tổng khoản chi

### 5.4. Data Inconsistency

**Tình huống:** Trừ kho thành công nhưng tạo công nợ thất bại

**Giải pháp:**
- Sử dụng MongoDB Transaction cho nghiệp vụ đa-document
- Có cơ chế retry
- Log đầy đủ để audit

---

## 6. ASSUMPTIONS

1. **Tiền tệ:** Chỉ hỗ trợ VND
2. **Ngôn ngữ:** Chỉ tiếng Việt
3. **Timezone:** UTC+7 (Asia/Ho_Chi_Minh)
4. **Quy mô nhóm:** Mỗi nhóm <= 50 thành viên
5. **Tần suất chơi:** <= 10 buổi/tháng/nhóm
6. **Tồn kho:** Mỗi lô <= 1000 quả
7. **Chi phí:** Mỗi khoản <= 10.000.000 VND
8. **Công nợ:** Không giới hạn thời gian thanh toán
9. **Lịch sử:** Lưu vĩnh viễn, không tự động xóa
10. **Khách vãng lai:** Không giới hạn số lượng khách/buổi
