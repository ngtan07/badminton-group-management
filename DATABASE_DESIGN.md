# BAMATONG - DATABASE DESIGN

## 1. TỔNG QUAN THIẾT KẾ

### 1.1. Nguyên tắc thiết kế MongoDB

**Embedded vs Reference:**

| Tiêu chí | Embedded | Reference |
|----------|----------|-----------|
| Quan hệ | One-to-Few | One-to-Many, Many-to-Many |
| Truy vấn | Luôn cùng parent | Có thể độc lập |
| Kích thước | Giới hạn 16MB/doc | Không giới hạn |
| Cập nhật | Hiếm khi thay đổi | Thường xuyên thay đổi |
| Tính toàn vẹn | Atomic với parent | Cần transaction |

**Áp dụng cho Bamatong:**

**Embedded:**
- ExpensePayer trong Expense (few, luôn query cùng expense)
- ExpenseAllocation trong Expense (few, luôn query cùng expense)
- Participant trong Session (few, luôn query cùng session)
- PaymentAllocation trong Payment (few, luôn query cùng payment)

**Reference:**
- GroupMember (many, có thể query độc lập)
- Expense (many, có thể query độc lập)
- Debt (many, cần query và filter riêng)
- InventoryTransaction (many, cần lịch sử dài)
- Payment (many, cần lịch sử dài)

**Hybrid (Reference + Denormalization):**
- InventoryLot: Reference nhưng có summary trong Inventory

---

## 2. ENTITY RELATIONSHIP DIAGRAM

```mermaid
erDiagram
    User ||--o{ GroupMember : "joins"
    User ||--o{ Debt : "owes/receives"
    User ||--o{ Payment : "confirms"
    User ||--o{ InventoryTransaction : "performs"
    
    Group ||--o{ GroupMember : "has"
    Group ||--o{ Session : "organizes"
    Group ||--o{ Inventory : "owns"
    Group ||--o{ Debt : "tracks"
    Group ||--o{ Payment : "records"
    Group ||--o{ InventoryTransaction : "logs"
    
    Session ||--o{ Expense : "incurs"
    Session ||--|{ Participant : "includes"
    Session ||--o{ Debt : "generates"
    
    Expense ||--|{ ExpensePayer : "paid_by"
    Expense ||--|{ ExpenseAllocation : "allocated_to"
    Expense ||--o{ Debt : "creates"
    
    Inventory ||--o{ InventoryLot : "contains"
    InventoryLot ||--o{ InventoryTransaction : "tracked_by"
    InventoryTransaction ||--o{ Debt : "may_create"
    
    Debt ||--o{ PaymentAllocation : "settled_by"
    Payment ||--|{ PaymentAllocation : "allocates_to"
    
    Participant }o--|| User : "may_be"
    Participant }o--|| Expense : "pays_or_receives"
    
    User {
        ObjectId _id PK
        string email UK
        string password
        string fullName
        string avatar
        enum status
        datetime createdAt
        datetime updatedAt
    }
    
    Group {
        ObjectId _id PK
        string name
        string description
        string avatar
        string defaultLocation
        ObjectId createdBy FK
        enum status
        datetime createdAt
        datetime updatedAt
    }
    
    GroupMember {
        ObjectId _id PK
        ObjectId groupId FK
        ObjectId userId FK
        enum role
        datetime joinedAt
    }
    
    Session {
        ObjectId _id PK
        ObjectId groupId FK
        string name
        date date
        time startTime
        time endTime
        string location
        array participants
        enum status
        ObjectId createdBy FK
        datetime createdAt
    }
    
    Participant {
        ObjectId participantId PK
        ObjectId userId FK "nullable"
        string guestName "if not user"
        boolean isGuest
    }
    
    Expense {
        ObjectId _id PK
        ObjectId groupId FK
        ObjectId sessionId FK
        string name
        enum type
        number amount
        array payers
        array allocations
        enum allocationMethod
        string notes
        ObjectId createdBy FK
        datetime createdAt
    }
    
    ExpensePayer {
        ObjectId participantId FK
        number amountPaid
    }
    
    ExpenseAllocation {
        ObjectId participantId FK
        number amountAllocated
    }
    
    Inventory {
        ObjectId _id PK
        ObjectId groupId FK
        string itemName
        string brand
        number totalStock
        array lots
        datetime createdAt
        datetime updatedAt
    }
    
    InventoryLot {
        ObjectId lotId PK
        date importDate
        number quantity
        number stock
        number unitPrice
        number tubesCount
        number perTube
        ObjectId importedBy FK
        boolean isActive
    }
    
    InventoryTransaction {
        ObjectId _id PK
        ObjectId groupId FK
        ObjectId inventoryId FK
        ObjectId lotId FK
        enum type
        number quantity
        number unitPrice
        number totalValue
        ObjectId sessionId FK "nullable"
        string notes
        ObjectId performedBy FK
        datetime createdAt
    }
    
    Debt {
        ObjectId _id PK
        ObjectId groupId FK
        ObjectId debtorId FK "nullable=fund"
        ObjectId creditorId FK "nullable=fund"
        number amount
        enum type
        enum source
        ObjectId sourceId FK
        enum status
        datetime createdAt
    }
    
    Payment {
        ObjectId _id PK
        ObjectId groupId FK
        array debtIds
        number totalAmount
        string notes
        ObjectId confirmedBy FK
        datetime confirmedAt
        array allocations
    }
    
    PaymentAllocation {
        ObjectId debtId FK
        number amount
    }
```

---

## 3. COLLECTION SCHEMAS CHI TIẾT

### 3.1. User Collection

```javascript
{
  _id: ObjectId,
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false  // Không trả về mặc định
  },
  fullName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  avatar: {
    type: String,
    default: null
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'SUSPENDED', 'DELETED'],
    default: 'ACTIVE'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}

// Indexes
db.users.createIndex({ email: 1 }, { unique: true })

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "email": "nguyen.van.a@gmail.com",
  "fullName": "Nguyễn Văn A",
  "avatar": "https://example.com/avatar.jpg",
  "status": "ACTIVE",
  "createdAt": ISODate("2024-12-01T10:00:00Z"),
  "updatedAt": ISODate("2024-12-01T10:00:00Z")
}
```

**Lý do thiết kế:**
- Password có `select: false` để tránh lộ khi query
- Email lowercase và unique
- Status để soft delete

---

### 3.2. Group Collection

```javascript
{
  _id: ObjectId,
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500,
    default: ''
  },
  avatar: {
    type: String,
    default: null
  },
  defaultLocation: {
    type: String,
    trim: true,
    maxlength: 200,
    default: ''
  },
  createdBy: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'ARCHIVED'],
    default: 'ACTIVE'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}

// Indexes
db.groups.createIndex({ createdBy: 1 })
db.groups.createIndex({ status: 1, createdAt: -1 })

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "name": "CLB Cầu Lông Hà Nội",
  "description": "Nhóm chơi cầu lông thứ 3, 5, 7 hàng tuần",
  "avatar": "https://example.com/group-avatar.jpg",
  "defaultLocation": "Sân ABC, Đường XYZ, Hà Nội",
  "createdBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "status": "ACTIVE",
  "createdAt": ISODate("2024-12-01T10:00:00Z"),
  "updatedAt": ISODate("2024-12-01T10:00:00Z")
}
```

---

### 3.3. GroupMember Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true
  },
  userId: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['GROUP_ADMIN', 'GROUP_MEMBER'],
    default: 'GROUP_MEMBER'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
}

// Indexes
db.groupMembers.createIndex(
  { groupId: 1, userId: 1 }, 
  { unique: true }
)
db.groupMembers.createIndex({ userId: 1 })
db.groupMembers.createIndex({ groupId: 1, role: 1 })

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8c9f"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "userId": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "role": "GROUP_ADMIN",
  "joinedAt": ISODate("2024-12-01T10:00:00Z")
}
```

**Lý do thiết kế:**
- Collection riêng để dễ query membership
- Compound unique index (groupId, userId) đảm bảo không trùng
- Index trên userId để query "my groups" nhanh

---

### 3.4. Session Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,  // Format: "HH:mm"
    match: /^([01]\d|2[0-3]):([0-5]\d)$/
  },
  endTime: {
    type: String,
    match: /^([01]\d|2[0-3]):([0-5]\d)$/
  },
  location: {
    type: String,
    trim: true,
    maxlength: 200
  },
  participants: [{
    participantId: {
      type: ObjectId,
      required: true
    },
    userId: {
      type: ObjectId,
      ref: 'User',
      default: null  // null = khách vãng lai
    },
    displayName: {
      type: String,
      required: true
    },
    isGuest: {
      type: Boolean,
      default: false
    }
  }],
  status: {
    type: String,
    enum: ['DRAFT', 'ACTIVE', 'FINALIZED', 'CANCELLED'],
    default: 'DRAFT'
  },
  notes: {
    type: String,
    maxlength: 1000,
    default: ''
  },
  createdBy: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}

// Indexes
db.sessions.createIndex({ groupId: 1, date: -1 })
db.sessions.createIndex({ groupId: 1, status: 1 })
db.sessions.createIndex({ "participants.userId": 1 })

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8ca0"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "name": "Buổi chơi thứ 3",
  "date": ISODate("2024-12-10T00:00:00Z"),
  "startTime": "18:00",
  "endTime": "20:00",
  "location": "Sân ABC",
  "participants": [
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca1"),
      "userId": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
      "displayName": "Nguyễn Văn A",
      "isGuest": false
    },
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca2"),
      "userId": null,
      "displayName": "Khách Trần B",
      "isGuest": true
    }
  ],
  "status": "ACTIVE",
  "notes": "",
  "createdBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "createdAt": ISODate("2024-12-08T10:00:00Z"),
  "updatedAt": ISODate("2024-12-08T10:00:00Z")
}
```

**Lý do thiết kế:**
- **Participants embedded:** Không nhiều, luôn query cùng session
- **participantId riêng:** Để reference trong Expense và Debt (quan trọng!)
- **userId nullable:** Hỗ trợ khách vãng lai
- **displayName denormalized:** Tránh phải populate User mỗi lần

---

### 3.5. Expense Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true,
    immutable: true
  },
  sessionId: {
    type: ObjectId,
    ref: 'Session',
    required: true,
    immutable: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  type: {
    type: String,
    enum: ['COURT_FEE', 'SHUTTLECOCK', 'DRINK', 'FOOD', 'OTHER'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Amount must be integer (VND)'
    }
  },
  payers: [{
    participantId: {
      type: ObjectId,
      required: true
    },
    displayName: {
      type: String,
      required: true
    },
    amountPaid: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Amount must be integer (VND)'
      }
    }
  }],
  allocations: [{
    participantId: {
      type: ObjectId,
      required: true
    },
    displayName: {
      type: String,
      required: true
    },
    amountAllocated: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Amount must be integer (VND)'
      }
    }
  }],
  allocationMethod: {
    type: String,
    enum: ['EQUAL', 'CUSTOM'],
    required: true
  },
  notes: {
    type: String,
    maxlength: 500,
    default: ''
  },
  createdBy: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}

// Indexes
db.expenses.createIndex({ sessionId: 1 })
db.expenses.createIndex({ groupId: 1, createdAt: -1 })
db.expenses.createIndex({ "payers.participantId": 1 })
db.expenses.createIndex({ "allocations.participantId": 1 })

// Validation at Schema level
expenseSchema.pre('save', function(next) {
  // Validate: sum of payers = amount
  const totalPaid = this.payers.reduce((sum, p) => sum + p.amountPaid, 0);
  if (totalPaid !== this.amount) {
    return next(new Error('Total paid must equal expense amount'));
  }
  
  // Validate: sum of allocations = amount
  const totalAllocated = this.allocations.reduce((sum, a) => sum + a.amountAllocated, 0);
  if (totalAllocated !== this.amount) {
    return next(new Error('Total allocated must equal expense amount'));
  }
  
  next();
});

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8ca3"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "sessionId": ObjectId("674e5a1b2c3d4e5f6a7b8ca0"),
  "name": "Tiền sân",
  "type": "COURT_FEE",
  "amount": 200000,
  "payers": [
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca1"),
      "displayName": "Nguyễn Văn A",
      "amountPaid": 150000
    },
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca4"),
      "displayName": "Trần Văn B",
      "amountPaid": 50000
    }
  ],
  "allocations": [
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca1"),
      "displayName": "Nguyễn Văn A",
      "amountAllocated": 50000
    },
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca4"),
      "displayName": "Trần Văn B",
      "amountAllocated": 50000
    },
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca2"),
      "displayName": "Khách Trần C",
      "amountAllocated": 50000
    },
    {
      "participantId": ObjectId("674e5a1b2c3d4e5f6a7b8ca5"),
      "displayName": "Lê Văn D",
      "amountAllocated": 50000
    }
  ],
  "allocationMethod": "EQUAL",
  "notes": "",
  "createdBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "createdAt": ISODate("2024-12-10T12:00:00Z"),
  "updatedAt": ISODate("2024-12-10T12:00:00Z")
}
```

**Lý do thiết kế:**
- **Payers và Allocations embedded:** Few, luôn cần query cùng expense
- **displayName denormalized:** Hiển thị nhanh không cần populate
- **Immutable fields:** groupId, sessionId, createdAt không được sửa
- **Schema validation:** Đảm bảo tổng tiền = số tiền ứng = số tiền phân bổ

---

### 3.6. Inventory Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true
  },
  itemName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  brand: {
    type: String,
    trim: true,
    maxlength: 100,
    default: ''
  },
  description: {
    type: String,
    maxlength: 500,
    default: ''
  },
  totalStock: {
    type: Number,
    default: 0,
    min: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}

// Indexes
db.inventory.createIndex({ groupId: 1 })
db.inventory.createIndex({ groupId: 1, itemName: 1 })

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8ca6"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "itemName": "Cầu lông",
  "brand": "Sao Mai",
  "description": "Cầu Sao Mai xanh",
  "totalStock": 32,
  "createdAt": ISODate("2024-12-01T10:00:00Z"),
  "updatedAt": ISODate("2024-12-15T14:30:00Z")
}
```

**Lý do thiết kế:**
- Collection riêng cho metadata cầu
- totalStock là tổng hợp từ các lot (denormalized để query nhanh)

---

### 3.7. InventoryLot Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true
  },
  inventoryId: {
    type: ObjectId,
    ref: 'Inventory',
    required: true
  },
  lotCode: {
    type: String,
    required: true,
    uppercase: true
  },
  importDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be integer'
    }
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Stock must be integer'
    }
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Price must be integer (VND)'
    }
  },
  tubesCount: {
    type: Number,
    required: true,
    min: 1
  },
  perTube: {
    type: Number,
    required: true,
    min: 1
  },
  totalCost: {
    type: Number,
    required: true,
    min: 0
  },
  importedBy: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}

// Indexes
db.inventoryLots.createIndex({ groupId: 1, inventoryId: 1 })
db.inventoryLots.createIndex({ groupId: 1, isActive: 1, importDate: 1 })
db.inventoryLots.createIndex({ lotCode: 1 })

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8ca7"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "inventoryId": ObjectId("674e5a1b2c3d4e5f6a7b8ca6"),
  "lotCode": "SM-2024-001",
  "importDate": ISODate("2024-12-01T10:00:00Z"),
  "quantity": 24,
  "stock": 8,
  "unitPrice": 12500,
  "tubesCount": 2,
  "perTube": 12,
  "totalCost": 300000,
  "importedBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "isActive": true,
  "createdAt": ISODate("2024-12-01T10:00:00Z")
}
```

**Lý do thiết kế:**
- **Collection riêng** (không embedded): Mỗi nhóm có thể có nhiều lô nhập theo thời gian
- **stock vs quantity:** quantity là số lượng nhập ban đầu, stock là tồn hiện tại
- **lotCode:** Mã lô để dễ tra cứu
- **isActive:** Soft delete lot hết hàng hoặc không còn sử dụng

---

### 3.8. InventoryTransaction Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true
  },
  inventoryId: {
    type: ObjectId,
    ref: 'Inventory',
    required: true
  },
  lotId: {
    type: ObjectId,
    ref: 'InventoryLot',
    required: true
  },
  type: {
    type: String,
    enum: ['IMPORT', 'MEMBER_WITHDRAWAL', 'SESSION_USAGE', 'ADJUSTMENT'],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be integer'
    }
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  totalValue: {
    type: Number,
    required: true,
    min: 0
  },
  sessionId: {
    type: ObjectId,
    ref: 'Session',
    default: null  // Chỉ có khi type = SESSION_USAGE
  },
  notes: {
    type: String,
    maxlength: 500,
    default: ''
  },
  performedBy: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}

// Indexes
db.inventoryTransactions.createIndex({ groupId: 1, createdAt: -1 })
db.inventoryTransactions.createIndex({ lotId: 1 })
db.inventoryTransactions.createIndex({ sessionId: 1 })
db.inventoryTransactions.createIndex({ performedBy: 1 })

// Example Documents

// Import
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8ca8"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "inventoryId": ObjectId("674e5a1b2c3d4e5f6a7b8ca6"),
  "lotId": ObjectId("674e5a1b2c3d4e5f6a7b8ca7"),
  "type": "IMPORT",
  "quantity": 24,
  "unitPrice": 12500,
  "totalValue": 300000,
  "sessionId": null,
  "notes": "Mua 2 ống Sao Mai",
  "performedBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "createdAt": ISODate("2024-12-01T10:00:00Z")
}

// Member Withdrawal
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8ca9"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "inventoryId": ObjectId("674e5a1b2c3d4e5f6a7b8ca6"),
  "lotId": ObjectId("674e5a1b2c3d4e5f6a7b8ca7"),
  "type": "MEMBER_WITHDRAWAL",
  "quantity": -3,
  "unitPrice": 12500,
  "totalValue": 37500,
  "sessionId": null,
  "notes": "Thành viên A lấy 3 quả",
  "performedBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "createdAt": ISODate("2024-12-05T14:00:00Z")
}

// Session Usage
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8caa"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "inventoryId": ObjectId("674e5a1b2c3d4e5f6a7b8ca6"),
  "lotId": ObjectId("674e5a1b2c3d4e5f6a7b8ca7"),
  "type": "SESSION_USAGE",
  "quantity": -4,
  "unitPrice": 12500,
  "totalValue": 50000,
  "sessionId": ObjectId("674e5a1b2c3d4e5f6a7b8ca0"),
  "notes": "Sử dụng 4 quả cho buổi chơi",
  "performedBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "createdAt": ISODate("2024-12-10T18:00:00Z")
}
```

**Lý do thiết kế:**
- **Collection riêng:** Lịch sử dài, cần query và filter độc lập
- **quantity có thể âm:** Xuất kho là số âm, nhập kho là số dương
- **sessionId nullable:** Chỉ có khi type = SESSION_USAGE

---

### 3.9. Debt Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true,
    immutable: true
  },
  debtorId: {
    type: ObjectId,
    default: null  // null = quỹ nhóm
  },
  debtorName: {
    type: String,
    required: true
  },
  creditorId: {
    type: ObjectId,
    default: null  // null = quỹ nhóm
  },
  creditorName: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Amount must be integer (VND)'
    }
  },
  type: {
    type: String,
    enum: ['MEMBER_TO_MEMBER', 'MEMBER_TO_GROUP'],
    required: true
  },
  source: {
    type: String,
    enum: ['EXPENSE', 'INVENTORY_WITHDRAWAL'],
    required: true
  },
  sourceId: {
    type: ObjectId,
    required: true
  },
  status: {
    type: String,
    enum: ['UNPAID', 'PAID'],
    default: 'UNPAID'
  },
  paidAt: {
    type: Date,
    default: null
  },
  confirmedBy: {
    type: ObjectId,
    ref: 'User',
    default: null
  },
  notes: {
    type: String,
    maxlength: 500,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}

// Indexes
db.debts.createIndex({ groupId: 1, debtorId: 1, status: 1 })
db.debts.createIndex({ groupId: 1, creditorId: 1, status: 1 })
db.debts.createIndex({ groupId: 1, type: 1, status: 1 })
db.debts.createIndex({ sourceId: 1 })
db.debts.createIndex({ status: 1, createdAt: -1 })

// Example Documents

// Member to Member (from expense)
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8cab"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "debtorId": ObjectId("674e5a1b2c3d4e5f6a7b8ca4"),
  "debtorName": "Trần Văn B",
  "creditorId": ObjectId("674e5a1b2c3d4e5f6a7b8ca1"),
  "creditorName": "Nguyễn Văn A",
  "amount": 50000,
  "type": "MEMBER_TO_MEMBER",
  "source": "EXPENSE",
  "sourceId": ObjectId("674e5a1b2c3d4e5f6a7b8ca3"),
  "status": "UNPAID",
  "paidAt": null,
  "confirmedBy": null,
  "notes": "",
  "createdAt": ISODate("2024-12-10T12:00:00Z")
}

// Member to Group (from inventory withdrawal)
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8cac"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "debtorId": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "debtorName": "Nguyễn Văn A",
  "creditorId": null,
  "creditorName": "Quỹ nhóm",
  "amount": 37500,
  "type": "MEMBER_TO_GROUP",
  "source": "INVENTORY_WITHDRAWAL",
  "sourceId": ObjectId("674e5a1b2c3d4e5f6a7b8ca9"),
  "status": "UNPAID",
  "paidAt": null,
  "confirmedBy": null,
  "notes": "",
  "createdAt": ISODate("2024-12-05T14:00:00Z")
}

// Guest debt (debtorId null for guest)
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8cad"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "debtorId": null,
  "debtorName": "Khách Trần C",
  "creditorId": ObjectId("674e5a1b2c3d4e5f6a7b8ca1"),
  "creditorName": "Nguyễn Văn A",
  "amount": 50000,
  "type": "MEMBER_TO_MEMBER",
  "source": "EXPENSE",
  "sourceId": ObjectId("674e5a1b2c3d4e5f6a7b8ca3"),
  "status": "UNPAID",
  "paidAt": null,
  "confirmedBy": null,
  "notes": "Khách vãng lai",
  "createdAt": ISODate("2024-12-10T12:00:00Z")
}
```

**Lý do thiết kế:**
- **debtorId/creditorId nullable:** Hỗ trợ cả khách vãng lai và quỹ nhóm
- **debtorName/creditorName denormalized:** Hiển thị nhanh, không lo user/guest bị xóa
- **sourceId + source:** Truy xuất nguồn gốc (expense hoặc inventory transaction)
- **Immutable createdAt:** Không được sửa thời điểm phát sinh

---

### 3.10. Payment Collection

```javascript
{
  _id: ObjectId,
  groupId: {
    type: ObjectId,
    ref: 'Group',
    required: true,
    immutable: true
  },
  debtIds: [{
    type: ObjectId,
    ref: 'Debt',
    required: true
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'Amount must be integer (VND)'
    }
  },
  allocations: [{
    debtId: {
      type: ObjectId,
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  notes: {
    type: String,
    maxlength: 500,
    default: ''
  },
  confirmedBy: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  confirmedAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
}

// Indexes
db.payments.createIndex({ groupId: 1, confirmedAt: -1 })
db.payments.createIndex({ confirmedBy: 1 })
db.payments.createIndex({ debtIds: 1 })

// Example Document
{
  "_id": ObjectId("674e5a1b2c3d4e5f6a7b8cae"),
  "groupId": ObjectId("674e5a1b2c3d4e5f6a7b8c9e"),
  "debtIds": [
    ObjectId("674e5a1b2c3d4e5f6a7b8cab"),
    ObjectId("674e5a1b2c3d4e5f6a7b8caf")
  ],
  "totalAmount": 90000,
  "allocations": [
    {
      "debtId": ObjectId("674e5a1b2c3d4e5f6a7b8cab"),
      "amount": 50000
    },
    {
      "debtId": ObjectId("674e5a1b2c3d4e5f6a7b8caf"),
      "amount": 40000
    }
  ],
  "notes": "Trần Văn B đã chuyển khoản",
  "confirmedBy": ObjectId("674e5a1b2c3d4e5f6a7b8c9d"),
  "confirmedAt": ISODate("2024-12-12T10:00:00Z")
}
```

**Lý do thiết kế:**
- **debtIds array:** Hỗ trợ thanh toán nhiều khoản nợ cùng lúc
- **allocations embedded:** Liên kết payment với từng debt cụ thể
- **confirmedBy:** Người xác nhận (có thể khác người trả hoặc người nhận)

---

## 4. EMBEDDED VS REFERENCE - PHÂN TÍCH

| Entity | Quyết định | Lý do |
|--------|-----------|-------|
| **ExpensePayer** | Embedded trong Expense | Few (thường 1-3 người), luôn query cùng expense, không query độc lập |
| **ExpenseAllocation** | Embedded trong Expense | Few (thường 2-10 người), luôn query cùng expense |
| **Participant** | Embedded trong Session | Few (thường 4-12 người), luôn query cùng session |
| **PaymentAllocation** | Embedded trong Payment | Few (thường 1-5 khoản), luôn query cùng payment |
| **InventoryLot** | Reference (Collection riêng) | Có thể nhiều lô theo thời gian, cần query độc lập để chọn lô xuất kho |
| **GroupMember** | Reference (Collection riêng) | Many-to-Many (User-Group), cần query "my groups" và "group members" |
| **Expense** | Reference (Collection riêng) | Many (mỗi session nhiều expense), cần query và filter riêng |
| **Debt** | Reference (Collection riêng) | Many (tích lũy theo thời gian), cần query phức tạp (filter, aggregate) |
| **InventoryTransaction** | Reference (Collection riêng) | Many (lịch sử dài), cần query và phân trang |
| **Payment** | Reference (Collection riêng) | Many (lịch sử dài), cần query và audit |

---

## 5. DATA INTEGRITY RULES

### 5.1. Validation Rules

```javascript
// Expense validation
- SUM(payers.amountPaid) MUST EQUAL amount
- SUM(allocations.amountAllocated) MUST EQUAL amount
- payers.participantId MUST EXIST in session.participants
- allocations.participantId MUST EXIST in session.participants

// InventoryLot validation
- stock MUST <= quantity
- stock MUST >= 0
- unitPrice MUST > 0

// Debt validation
- amount MUST > 0
- debtorId !== creditorId (không tự nợ chính mình)
- Nếu type = MEMBER_TO_GROUP, một trong hai ID phải null

// Payment validation
- SUM(allocations.amount) MUST EQUAL totalAmount
- Tất cả debtIds phải có status = UNPAID trước khi confirm
```

### 5.2. Transaction Boundaries

**Atomic Operations (cần transaction):**

1. **Tạo expense + tạo debts:**
   ```
   START TRANSACTION
   - Insert Expense
   - Calculate debts
   - Insert Debts (batch)
   COMMIT
   ```

2. **Xuất kho + tạo debt:**
   ```
   START TRANSACTION
   - Update InventoryLot.stock (decrement)
   - Insert InventoryTransaction
   - Insert Debt (if MEMBER_WITHDRAWAL)
   COMMIT
   ```

3. **Confirm payment:**
   ```
   START TRANSACTION
   - Check all debts status = UNPAID
   - Update Debts.status → PAID
   - Insert Payment record
   COMMIT
   ```

---

## 6. AGGREGATION QUERIES

### 6.1. Tính tổng công nợ của một thành viên

```javascript
db.debts.aggregate([
  {
    $match: {
      groupId: ObjectId("..."),
      $or: [
        { debtorId: ObjectId("userId") },
        { creditorId: ObjectId("userId") }
      ],
      status: "UNPAID"
    }
  },
  {
    $group: {
      _id: null,
      totalOwed: {
        $sum: {
          $cond: [
            { $eq: ["$debtorId", ObjectId("userId")] },
            "$amount",
            0
          ]
        }
      },
      totalReceivable: {
        $sum: {
          $cond: [
            { $eq: ["$creditorId", ObjectId("userId")] },
            "$amount",
            0
          ]
        }
      }
    }
  }
])
```

### 6.2. Bù trừ công nợ hai chiều

```javascript
db.debts.aggregate([
  {
    $match: {
      groupId: ObjectId("..."),
      type: "MEMBER_TO_MEMBER",
      status: "UNPAID"
    }
  },
  {
    $group: {
      _id: {
        person1: { $min: ["$debtorId", "$creditorId"] },
        person2: { $max: ["$debtorId", "$creditorId"] }
      },
      debtsAtoB: {
        $sum: {
          $cond: [
            { $lt: ["$debtorId", "$creditorId"] },
            "$amount",
            0
          ]
        }
      },
      debtsBtoA: {
        $sum: {
          $cond: [
            { $gt: ["$debtorId", "$creditorId"] },
            "$amount",
            0
          ]
        }
      }
    }
  },
  {
    $project: {
      netAmount: { $subtract: ["$debtsAtoB", "$debtsBtoA"] },
      netDebtor: {
        $cond: [
          { $gt: [{ $subtract: ["$debtsAtoB", "$debtsBtoA"] }, 0] },
          "$_id.person1",
          "$_id.person2"
        ]
      },
      netCreditor: {
        $cond: [
          { $gt: [{ $subtract: ["$debtsAtoB", "$debtsBtoA"] }, 0] },
          "$_id.person2",
          "$_id.person1"
        ]
      }
    }
  }
])
```

---

Đã hoàn thành Bước 3: Thiết kế Database (Phần 1).
