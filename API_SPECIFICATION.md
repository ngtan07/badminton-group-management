# BAMATONG - API SPECIFICATION

## 1. API CONVENTIONS

### 1.1. Base URL
```
Development: http://localhost:5000/api
Production: https://api.bamatong.com/api
```

### 1.2. Response Format

**Success Response:**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### 1.3. Authentication
- Sử dụng JWT trong HTTP-only cookie
- Cookie name: `token`
- Header cũng hỗ trợ: `Authorization: Bearer <token>`

### 1.4. Status Codes
- 200: Success
- 201: Created
- 400: Bad Request (validation error)
- 401: Unauthorized (not logged in)
- 403: Forbidden (no permission)
- 404: Not Found
- 409: Conflict (duplicate)
- 500: Internal Server Error

---

## 2. AUTHENTICATION APIs

### POST /api/auth/register
Đăng ký tài khoản mới.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "Nguyễn Văn A"
}
```

**Validation:**
- email: required, valid email, unique
- password: required, min 8 chars
- fullName: required, max 100 chars

**Response:** 201
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "...",
      "email": "user@example.com",
      "fullName": "Nguyễn Văn A",
      "avatar": null,
      "createdAt": "2024-12-22T10:00:00Z"
    }
  }
}
```

---

### POST /api/auth/login
Đăng nhập.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** 200
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "...",
      "email": "user@example.com",
      "fullName": "Nguyễn Văn A",
      "avatar": null
    }
  }
}
```

**Side effect:** Set HTTP-only cookie `token`

---

### POST /api/auth/logout
Đăng xuất.

**Auth:** Required

**Response:** 200
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Side effect:** Clear cookie `token`

---

### GET /api/auth/me
Lấy thông tin user hiện tại.

**Auth:** Required

**Response:** 200
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "email": "user@example.com",
      "fullName": "Nguyễn Văn A",
      "avatar": null
    }
  }
}
```

---

### PUT /api/auth/profile
Cập nhật profile.

**Auth:** Required

**Request:**
```json
{
  "fullName": "Nguyễn Văn A Updated",
  "avatar": "https://example.com/avatar.jpg"
}
```

**Response:** 200

---

### PUT /api/auth/change-password
Đổi mật khẩu.

**Auth:** Required

**Request:**
```json
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123"
}
```

**Response:** 200

---

## 3. GROUP APIs

### POST /api/groups
Tạo nhóm mới.

**Auth:** Required

**Request:**
```json
{
  "name": "CLB Cầu Lông Hà Nội",
  "description": "Nhóm chơi cầu thứ 3, 5, 7",
  "defaultLocation": "Sân ABC, Hà Nội"
}
```

**Response:** 201
```json
{
  "success": true,
  "message": "Group created successfully",
  "data": {
    "group": {
      "_id": "...",
      "name": "CLB Cầu Lông Hà Nội",
      "description": "...",
      "defaultLocation": "...",
      "createdBy": "...",
      "status": "ACTIVE",
      "createdAt": "..."
    },
    "membership": {
      "_id": "...",
      "role": "GROUP_ADMIN"
    }
  }
}
```

**Side effect:** Tự động tạo GroupMember với role GROUP_ADMIN

---

### GET /api/groups
Lấy danh sách nhóm của tôi.

**Auth:** Required

**Query params:**
- `status`: ACTIVE | ARCHIVED (optional)
- `page`: number (default 1)
- `limit`: number (default 20)

**Response:** 200
```json
{
  "success": true,
  "data": {
    "groups": [
      {
        "_id": "...",
        "name": "CLB Cầu Lông Hà Nội",
        "description": "...",
        "avatar": null,
        "memberCount": 12,
        "myRole": "GROUP_ADMIN",
        "joinedAt": "..."
      }
    ],
    "pagination": {
      "total": 3,
      "page": 1,
      "limit": 20,
      "pages": 1
    }
  }
}
```

---

### GET /api/groups/:groupId
Lấy chi tiết nhóm.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Response:** 200
```json
{
  "success": true,
  "data": {
    "group": {
      "_id": "...",
      "name": "CLB Cầu Lông Hà Nội",
      "description": "...",
      "avatar": null,
      "defaultLocation": "...",
      "createdBy": {
        "_id": "...",
        "fullName": "Nguyễn Văn A"
      },
      "status": "ACTIVE",
      "memberCount": 12,
      "createdAt": "..."
    },
    "myRole": "GROUP_ADMIN"
  }
}
```

---

### PUT /api/groups/:groupId
Cập nhật thông tin nhóm.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "name": "CLB Cầu Lông Hà Nội (Updated)",
  "description": "...",
  "defaultLocation": "..."
}
```

**Response:** 200

---

### GET /api/groups/:groupId/members
Lấy danh sách thành viên.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Query params:**
- `role`: GROUP_ADMIN | GROUP_MEMBER (optional)

**Response:** 200
```json
{
  "success": true,
  "data": {
    "members": [
      {
        "_id": "...",
        "userId": {
          "_id": "...",
          "fullName": "Nguyễn Văn A",
          "email": "user@example.com",
          "avatar": null
        },
        "role": "GROUP_ADMIN",
        "joinedAt": "2024-12-01T10:00:00Z"
      }
    ]
  }
}
```

---

### POST /api/groups/:groupId/members
Thêm thành viên vào nhóm.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "email": "newmember@example.com",
  "role": "GROUP_MEMBER"
}
```

**Response:** 201

**Note:** User phải đã đăng ký trước

---

### PUT /api/groups/:groupId/members/:memberId
Cập nhật role thành viên.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "role": "GROUP_ADMIN"
}
```

**Response:** 200

---

### DELETE /api/groups/:groupId/members/:memberId
Xóa thành viên khỏi nhóm.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Response:** 200

**Note:** Không được xóa chính mình nếu là admin duy nhất

---

## 4. SESSION APIs

### POST /api/groups/:groupId/sessions
Tạo buổi chơi.

**Auth:** Required  
**Permission:** GROUP_ADMIN (hoặc CAN_CREATE_SESSION nếu có)

**Request:**
```json
{
  "name": "Buổi chơi thứ 3",
  "date": "2024-12-25",
  "startTime": "18:00",
  "endTime": "20:00",
  "location": "Sân ABC",
  "participants": [
    {
      "userId": "userId1",
      "displayName": "Nguyễn Văn A"
    },
    {
      "userId": null,
      "displayName": "Khách Trần B",
      "isGuest": true
    }
  ],
  "notes": ""
}
```

**Response:** 201
```json
{
  "success": true,
  "message": "Session created successfully",
  "data": {
    "session": {
      "_id": "...",
      "groupId": "...",
      "name": "Buổi chơi thứ 3",
      "date": "2024-12-25T00:00:00Z",
      "startTime": "18:00",
      "endTime": "20:00",
      "location": "Sân ABC",
      "participants": [
        {
          "participantId": "...",
          "userId": "userId1",
          "displayName": "Nguyễn Văn A",
          "isGuest": false
        },
        {
          "participantId": "...",
          "userId": null,
          "displayName": "Khách Trần B",
          "isGuest": true
        }
      ],
      "status": "DRAFT",
      "createdBy": "...",
      "createdAt": "..."
    }
  }
}
```

---

### GET /api/groups/:groupId/sessions
Lấy danh sách buổi chơi.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Query params:**
- `status`: DRAFT | ACTIVE | FINALIZED | CANCELLED (optional)
- `fromDate`: ISO date (optional)
- `toDate`: ISO date (optional)
- `page`: number (default 1)
- `limit`: number (default 20)

**Response:** 200
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "_id": "...",
        "name": "Buổi chơi thứ 3",
        "date": "2024-12-25T00:00:00Z",
        "startTime": "18:00",
        "endTime": "20:00",
        "location": "Sân ABC",
        "participantCount": 5,
        "totalExpense": 450000,
        "status": "ACTIVE",
        "createdAt": "..."
      }
    ],
    "pagination": { ... }
  }
}
```

---

### GET /api/sessions/:sessionId
Lấy chi tiết buổi chơi.

**Auth:** Required  
**Permission:** GROUP_MEMBER của nhóm chứa session

**Response:** 200
```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "...",
      "groupId": "...",
      "name": "Buổi chơi thứ 3",
      "date": "2024-12-25T00:00:00Z",
      "startTime": "18:00",
      "endTime": "20:00",
      "location": "Sân ABC",
      "participants": [
        {
          "participantId": "...",
          "userId": "...",
          "displayName": "Nguyễn Văn A",
          "isGuest": false,
          "totalPaid": 200000,
          "totalAllocated": 110000,
          "balance": 90000
        }
      ],
      "expenses": [
        {
          "_id": "...",
          "name": "Tiền sân",
          "type": "COURT_FEE",
          "amount": 200000,
          "payerCount": 2,
          "allocatedCount": 5
        }
      ],
      "summary": {
        "totalExpense": 450000,
        "expenseCount": 3
      },
      "status": "ACTIVE",
      "createdBy": { ... },
      "createdAt": "..."
    }
  }
}
```

---

### PUT /api/sessions/:sessionId
Cập nhật buổi chơi.

**Auth:** Required  
**Permission:** GROUP_ADMIN hoặc creator

**Request:** Tương tự POST

**Response:** 200

**Note:** Chỉ cho phép sửa khi status = DRAFT hoặc ACTIVE

---

### PATCH /api/sessions/:sessionId/status
Thay đổi trạng thái buổi chơi.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "status": "FINALIZED"
}
```

**Response:** 200

---

## 5. EXPENSE APIs

### POST /api/sessions/:sessionId/expenses
Tạo khoản chi.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "name": "Tiền sân",
  "type": "COURT_FEE",
  "amount": 200000,
  "payers": [
    {
      "participantId": "...",
      "amountPaid": 150000
    },
    {
      "participantId": "...",
      "amountPaid": 50000
    }
  ],
  "allocations": [
    {
      "participantId": "...",
      "amountAllocated": 50000
    },
    {
      "participantId": "...",
      "amountAllocated": 50000
    },
    {
      "participantId": "...",
      "amountAllocated": 50000
    },
    {
      "participantId": "...",
      "amountAllocated": 50000
    }
  ],
  "allocationMethod": "EQUAL",
  "notes": ""
}
```

**Validation:**
- SUM(payers.amountPaid) = amount
- SUM(allocations.amountAllocated) = amount
- participantId phải tồn tại trong session.participants

**Response:** 201
```json
{
  "success": true,
  "message": "Expense created and debts generated",
  "data": {
    "expense": { ... },
    "debtsCreated": 3
  }
}
```

**Side effect:** Tạo các khoản Debt tương ứng

---

### GET /api/sessions/:sessionId/expenses
Lấy danh sách chi phí của buổi chơi.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Response:** 200
```json
{
  "success": true,
  "data": {
    "expenses": [
      {
        "_id": "...",
        "name": "Tiền sân",
        "type": "COURT_FEE",
        "amount": 200000,
        "payers": [
          {
            "participantId": "...",
            "displayName": "Nguyễn Văn A",
            "amountPaid": 150000
          }
        ],
        "allocations": [
          {
            "participantId": "...",
            "displayName": "Nguyễn Văn A",
            "amountAllocated": 50000
          }
        ],
        "allocationMethod": "EQUAL",
        "createdAt": "..."
      }
    ],
    "summary": {
      "totalAmount": 450000,
      "expenseCount": 3
    }
  }
}
```

---

### GET /api/expenses/:expenseId
Lấy chi tiết khoản chi.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Response:** 200

---

### PUT /api/expenses/:expenseId
Cập nhật khoản chi.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:** Tương tự POST

**Response:** 200

**Note:** Nếu đã có debt PAID, cần xử lý đặc biệt (ngoài scope MVP)

---

### DELETE /api/expenses/:expenseId
Xóa khoản chi.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Response:** 200

**Note:** Chỉ cho phép xóa nếu chưa có debt PAID

---

## 6. INVENTORY APIs

### GET /api/groups/:groupId/inventory
Lấy danh sách kho cầu.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Response:** 200
```json
{
  "success": true,
  "data": {
    "inventory": [
      {
        "_id": "...",
        "itemName": "Cầu lông",
        "brand": "Sao Mai",
        "totalStock": 32,
        "lots": [
          {
            "lotId": "...",
            "lotCode": "SM-2024-001",
            "stock": 8,
            "unitPrice": 12500,
            "importDate": "2024-12-01T10:00:00Z"
          },
          {
            "lotId": "...",
            "lotCode": "SM-2024-002",
            "stock": 24,
            "unitPrice": 13000,
            "importDate": "2024-12-15T10:00:00Z"
          }
        ]
      }
    ]
  }
}
```

---

### POST /api/groups/:groupId/inventory
Tạo loại cầu mới.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "itemName": "Cầu lông",
  "brand": "Sao Mai",
  "description": "Cầu Sao Mai xanh"
}
```

**Response:** 201

---

### POST /api/groups/:groupId/inventory/:inventoryId/import
Nhập kho (tạo lô mới).

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "tubesCount": 2,
  "perTube": 12,
  "totalCost": 300000,
  "importDate": "2024-12-01",
  "notes": "Mua 2 ống Sao Mai"
}
```

**Calculation:**
- quantity = tubesCount × perTube = 24
- unitPrice = totalCost / quantity = 12500

**Response:** 201
```json
{
  "success": true,
  "message": "Stock imported successfully",
  "data": {
    "lot": {
      "_id": "...",
      "lotCode": "SM-2024-003",
      "quantity": 24,
      "stock": 24,
      "unitPrice": 12500,
      "totalCost": 300000,
      "importDate": "...",
      "importedBy": "..."
    }
  }
}
```

---

### POST /api/groups/:groupId/inventory/withdraw
Thành viên lấy cầu từ kho.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Request:**
```json
{
  "lotId": "...",
  "quantity": 3
}
```

**Validation:**
- quantity > 0
- quantity <= lot.stock

**Response:** 200
```json
{
  "success": true,
  "message": "Stock withdrawn successfully",
  "data": {
    "transaction": {
      "_id": "...",
      "type": "MEMBER_WITHDRAWAL",
      "quantity": 3,
      "unitPrice": 12500,
      "totalValue": 37500,
      "performedBy": "..."
    },
    "debtCreated": {
      "_id": "...",
      "type": "MEMBER_TO_GROUP",
      "amount": 37500
    }
  }
}
```

**Side effect:**
- Trừ lot.stock
- Tạo InventoryTransaction
- Tạo Debt MEMBER_TO_GROUP

---

### POST /api/groups/:groupId/inventory/session-usage
Sử dụng cầu cho buổi chơi (ghi nhận chi phí cầu).

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "sessionId": "...",
  "lotId": "...",
  "quantity": 4,
  "allocations": [
    { "participantId": "...", "amountAllocated": 12500 },
    { "participantId": "...", "amountAllocated": 12500 },
    { "participantId": "...", "amountAllocated": 12500 },
    { "participantId": "...", "amountAllocated": 12500 }
  ]
}
```

**Response:** 200

**Side effect:**
- Trừ lot.stock
- Tạo InventoryTransaction type=SESSION_USAGE
- Tạo Expense với type=SHUTTLECOCK
- Tạo Debt tương ứng (không phải MEMBER_TO_GROUP)

---

### GET /api/groups/:groupId/inventory/transactions
Lấy lịch sử xuất nhập kho.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Query params:**
- `type`: IMPORT | MEMBER_WITHDRAWAL | SESSION_USAGE | ADJUSTMENT
- `fromDate`, `toDate`
- `page`, `limit`

**Response:** 200
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "_id": "...",
        "type": "MEMBER_WITHDRAWAL",
        "inventoryId": { ... },
        "lotId": { ... },
        "quantity": -3,
        "unitPrice": 12500,
        "totalValue": 37500,
        "performedBy": {
          "_id": "...",
          "fullName": "Nguyễn Văn A"
        },
        "notes": "",
        "createdAt": "..."
      }
    ],
    "pagination": { ... }
  }
}
```

---

### PATCH /api/groups/:groupId/inventory/:inventoryId/lots/:lotId/adjust
Điều chỉnh tồn kho.

**Auth:** Required  
**Permission:** GROUP_ADMIN

**Request:**
```json
{
  "quantity": 2,
  "reason": "Kiểm kê phát hiện thừa 2 quả"
}
```

**Note:** quantity dương = tăng, âm = giảm

**Response:** 200

---

## 7. FINANCE APIs

### GET /api/groups/:groupId/finance/summary
Tổng quan tài chính nhóm.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Response:** 200
```json
{
  "success": true,
  "data": {
    "groupFund": {
      "totalReceivable": 150000,
      "debtorCount": 3,
      "inventoryValue": 400000,
      "inventoryQuantity": 32
    },
    "memberDebts": {
      "totalUnpaid": 350000,
      "pairCount": 8
    }
  }
}
```

---

### GET /api/groups/:groupId/finance/debts
Lấy danh sách công nợ trong nhóm.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Query params:**
- `type`: MEMBER_TO_MEMBER | MEMBER_TO_GROUP
- `status`: UNPAID | PAID
- `debtorId`: userId (optional)
- `creditorId`: userId (optional)
- `netting`: true | false (default false)

**Response (netting=false):** 200
```json
{
  "success": true,
  "data": {
    "debts": [
      {
        "_id": "...",
        "debtorId": "...",
        "debtorName": "Trần Văn B",
        "creditorId": "...",
        "creditorName": "Nguyễn Văn A",
        "amount": 50000,
        "type": "MEMBER_TO_MEMBER",
        "source": "EXPENSE",
        "sourceId": "...",
        "status": "UNPAID",
        "createdAt": "..."
      }
    ]
  }
}
```

**Response (netting=true):** 200
```json
{
  "success": true,
  "data": {
    "netBalances": [
      {
        "debtorId": "...",
        "debtorName": "Trần Văn B",
        "creditorId": "...",
        "creditorName": "Nguyễn Văn A",
        "netAmount": 40000,
        "breakdown": {
          "debtorOwesCreditor": 100000,
          "creditorOwesDebtor": 60000
        },
        "originalDebtCount": 5
      }
    ]
  }
}
```

---

### GET /api/users/me/finance
Tổng quan tài chính cá nhân (tất cả nhóm).

**Auth:** Required

**Response:** 200
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalOwedToMembers": 150000,
      "totalReceivableFromMembers": 80000,
      "totalOwedToGroups": 37500,
      "netBalance": -107500
    },
    "byGroup": [
      {
        "groupId": "...",
        "groupName": "CLB Cầu Lông HN",
        "owedToMembers": 100000,
        "receivableFromMembers": 50000,
        "owedToGroup": 37500
      }
    ]
  }
}
```

---

### GET /api/groups/:groupId/finance/debts/:debtId
Chi tiết một khoản nợ (truy xuất nguồn gốc).

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Response:** 200
```json
{
  "success": true,
  "data": {
    "debt": {
      "_id": "...",
      "debtorName": "Trần Văn B",
      "creditorName": "Nguyễn Văn A",
      "amount": 50000,
      "type": "MEMBER_TO_MEMBER",
      "source": "EXPENSE",
      "status": "UNPAID",
      "createdAt": "..."
    },
    "sourceDetails": {
      "expense": {
        "_id": "...",
        "name": "Tiền sân",
        "amount": 200000,
        "session": {
          "_id": "...",
          "name": "Buổi chơi thứ 3",
          "date": "2024-12-25"
        }
      }
    }
  }
}
```

---

## 8. PAYMENT APIs

### POST /api/groups/:groupId/payments/confirm
Xác nhận thanh toán.

**Auth:** Required  
**Permission:** GROUP_MEMBER (bất kỳ thành viên nào)

**Request (single debt):**
```json
{
  "debtIds": ["debtId1"],
  "notes": "Đã chuyển khoản"
}
```

**Request (multiple debts):**
```json
{
  "debtIds": ["debtId1", "debtId2", "debtId3"],
  "notes": "Thanh toán số dư ròng"
}
```

**Validation:**
- Tất cả debts phải có status = UNPAID
- Tất cả debts phải thuộc cùng groupId

**Response:** 200
```json
{
  "success": true,
  "message": "Payment confirmed successfully",
  "data": {
    "payment": {
      "_id": "...",
      "debtIds": ["..."],
      "totalAmount": 90000,
      "confirmedBy": {
        "_id": "...",
        "fullName": "Nguyễn Văn A"
      },
      "confirmedAt": "..."
    },
    "debtsUpdated": 2
  }
}
```

**Side effect:**
- Update các Debt → status = PAID
- Tạo Payment record

---

### GET /api/groups/:groupId/payments
Lịch sử thanh toán của nhóm.

**Auth:** Required  
**Permission:** GROUP_MEMBER

**Query params:**
- `fromDate`, `toDate`
- `page`, `limit`

**Response:** 200
```json
{
  "success": true,
  "data": {
    "payments": [
      {
        "_id": "...",
        "totalAmount": 90000,
        "debtCount": 2,
        "confirmedBy": {
          "fullName": "Nguyễn Văn A"
        },
        "confirmedAt": "...",
        "notes": "Đã chuyển khoản"
      }
    ],
    "pagination": { ... }
  }
}
```

---

### GET /api/users/me/payments
Lịch sử thanh toán cá nhân (tất cả nhóm).

**Auth:** Required

**Response:** 200

---

## 9. ERROR RESPONSES

### 400 Bad Request - Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "amount",
      "message": "Amount must be greater than 0"
    },
    {
      "field": "payers",
      "message": "Total paid (180000) does not match amount (200000)"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authenticated. Please login."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "You are not a member of this group"
}
```

```json
{
  "success": false,
  "message": "Admin permission required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Session not found"
}
```

### 409 Conflict
```json
{
  "success": false,
  "message": "Email already exists"
}
```

```json
{
  "success": false,
  "message": "Debt already paid"
}
```

### 400 Business Logic Error
```json
{
  "success": false,
  "message": "Insufficient inventory stock. Available: 5, Requested: 10"
}
```

---

## 10. MIDDLEWARE CHAIN

```javascript
// Example route
router.post(
  '/groups/:groupId/sessions',
  authenticate,                    // Verify JWT
  checkGroupMembership,           // Check user is member
  requireGroupPermission('ADMIN'), // Check role
  validateRequest(sessionSchema),  // Validate body
  asyncHandler(sessionController.createSession)
);
```

**Middleware order:**
1. `authenticate` - Verify JWT, attach req.user
2. `checkGroupMembership` - Verify membership, attach req.groupMembership
3. `requireGroupPermission` - Check role
4. `validateRequest` - Validate req.body
5. Controller
6. `errorHandler` - Catch all errors

---

Đã hoàn thành Bước 5: Thiết kế API (117 endpoints).
