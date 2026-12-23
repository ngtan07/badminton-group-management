# BAMATONG - SYSTEM ARCHITECTURE

## 1. TỔNG QUAN KIẾN TRÚC

### 1.1. Lựa chọn kiến trúc: Modular Monolith + Layered Architecture

**Lý do:**
- **Không dùng Microservices:** Overkill cho MVP, tăng độ phức tạp deploy, debugging, và distributed transaction
- **Không dùng Pure Monolith:** Khó bảo trì khi hệ thống phát triển
- **Modular Monolith:** 
  - Phân chia module rõ ràng theo domain
  - Dễ refactor thành microservices sau này nếu cần
  - Đơn giản hóa transaction (cùng database)
  - Phù hợp với quy mô sinh viên phát triển

### 1.2. Kiến trúc tổng thể

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        Mobile[Mobile Browser/PWA]
    end

    subgraph "Frontend - React App"
        UI[UI Components]
        Pages[Pages/Features]
        State[State Management]
        API_Client[API Service Layer]
    end

    subgraph "Backend - Node.js/Express"
        Router[API Routes]
        Auth_MW[Auth Middleware]
        Valid_MW[Validation Middleware]
        
        subgraph "Controllers"
            Auth_Ctrl[Auth Controller]
            Group_Ctrl[Group Controller]
            Session_Ctrl[Session Controller]
            Expense_Ctrl[Expense Controller]
            Inventory_Ctrl[Inventory Controller]
            Finance_Ctrl[Finance Controller]
            Payment_Ctrl[Payment Controller]
        end
        
        subgraph "Services - Business Logic"
            Auth_Svc[Auth Service]
            Group_Svc[Group Service]
            Session_Svc[Session Service]
            Expense_Svc[Expense Service]
            Inventory_Svc[Inventory Service]
            Finance_Svc[Finance Service]
            Payment_Svc[Payment Service]
            Calc_Engine[Financial Calculation Engine]
        end
        
        subgraph "Data Access Layer"
            User_Model[User Model]
            Group_Model[Group Model]
            Session_Model[Session Model]
            Expense_Model[Expense Model]
            Inventory_Model[Inventory Model]
            Debt_Model[Debt Model]
            Payment_Model[Payment Model]
        end
        
        Error_Handler[Error Handler]
    end

    subgraph "Database Layer"
        MongoDB[(MongoDB)]
    end

    Browser --> UI
    Mobile --> UI
    UI --> Pages
    Pages --> State
    State --> API_Client
    
    API_Client -->|HTTP/JSON| Router
    Router --> Auth_MW
    Auth_MW --> Valid_MW
    Valid_MW --> Auth_Ctrl
    Valid_MW --> Group_Ctrl
    Valid_MW --> Session_Ctrl
    Valid_MW --> Expense_Ctrl
    Valid_MW --> Inventory_Ctrl
    Valid_MW --> Finance_Ctrl
    Valid_MW --> Payment_Ctrl
    
    Auth_Ctrl --> Auth_Svc
    Group_Ctrl --> Group_Svc
    Session_Ctrl --> Session_Svc
    Expense_Ctrl --> Expense_Svc
    Inventory_Ctrl --> Inventory_Svc
    Finance_Ctrl --> Finance_Svc
    Payment_Ctrl --> Payment_Svc
    
    Expense_Svc --> Calc_Engine
    Finance_Svc --> Calc_Engine
    Payment_Svc --> Finance_Svc
    
    Auth_Svc --> User_Model
    Group_Svc --> Group_Model
    Session_Svc --> Session_Model
    Expense_Svc --> Expense_Model
    Inventory_Svc --> Inventory_Model
    Finance_Svc --> Debt_Model
    Payment_Svc --> Payment_Model
    
    User_Model --> MongoDB
    Group_Model --> MongoDB
    Session_Model --> MongoDB
    Expense_Model --> MongoDB
    Inventory_Model --> MongoDB
    Debt_Model --> MongoDB
    Payment_Model --> MongoDB
    
    Auth_Ctrl -.-> Error_Handler
    Group_Ctrl -.-> Error_Handler
    Session_Ctrl -.-> Error_Handler
    Expense_Ctrl -.-> Error_Handler
    Inventory_Ctrl -.-> Error_Handler
    Finance_Ctrl -.-> Error_Handler
    Payment_Ctrl -.-> Error_Handler
```

---

## 2. CẤU TRÚC THỦ MỤC BACKEND

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js           # MongoDB connection
│   │   ├── jwt.js                # JWT configuration
│   │   └── constants.js          # App-wide constants
│   │
│   ├── constants/
│   │   ├── roles.js              # GROUP_ADMIN, GROUP_MEMBER
│   │   ├── status.js             # SESSION_STATUS, DEBT_STATUS, etc.
│   │   ├── expenseTypes.js       # COURT_FEE, SHUTTLECOCK, etc.
│   │   ├── allocationMethods.js  # EQUAL, CUSTOM
│   │   ├── debtTypes.js          # MEMBER_TO_MEMBER, MEMBER_TO_GROUP
│   │   ├── transactionTypes.js   # IMPORT, WITHDRAWAL, SESSION_USAGE, ADJUSTMENT
│   │   └── messages.js           # Success/error messages
│   │
│   ├── middlewares/
│   │   ├── auth.js               # Verify JWT token
│   │   ├── groupAuth.js          # Check group membership & permissions
│   │   ├── validate.js           # Request validation
│   │   ├── errorHandler.js       # Centralized error handling
│   │   └── asyncHandler.js       # Wrap async route handlers
│   │
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── groupValidator.js
│   │   ├── sessionValidator.js
│   │   ├── expenseValidator.js
│   │   ├── inventoryValidator.js
│   │   ├── paymentValidator.js
│   │   └── schemas/              # Reusable validation schemas
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   ├── GroupMember.js
│   │   ├── Session.js
│   │   ├── Participant.js        # Embedded in Session
│   │   ├── Expense.js
│   │   ├── ExpensePayer.js       # Embedded in Expense
│   │   ├── ExpenseAllocation.js  # Embedded in Expense
│   │   ├── Inventory.js
│   │   ├── InventoryLot.js       # Embedded in Inventory
│   │   ├── InventoryTransaction.js
│   │   ├── Debt.js
│   │   ├── Payment.js
│   │   └── PaymentAllocation.js  # Embedded in Payment
│   │
│   ├── services/
│   │   ├── authService.js
│   │   ├── groupService.js
│   │   ├── sessionService.js
│   │   ├── expenseService.js
│   │   ├── inventoryService.js
│   │   ├── financeService.js
│   │   ├── paymentService.js
│   │   └── engines/
│   │       ├── debtCalculator.js      # Core algorithm: tính công nợ
│   │       ├── debtNetting.js         # Bù trừ công nợ hai chiều
│   │       └── costAllocator.js       # Phân bổ chi phí
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── groupController.js
│   │   ├── sessionController.js
│   │   ├── expenseController.js
│   │   ├── inventoryController.js
│   │   ├── financeController.js
│   │   └── paymentController.js
│   │
│   ├── routes/
│   │   ├── index.js              # Route aggregator
│   │   ├── authRoutes.js
│   │   ├── groupRoutes.js
│   │   ├── sessionRoutes.js
│   │   ├── expenseRoutes.js
│   │   ├── inventoryRoutes.js
│   │   ├── financeRoutes.js
│   │   └── paymentRoutes.js
│   │
│   ├── utils/
│   │   ├── AppError.js           # Custom error class
│   │   ├── responseFormatter.js  # Consistent API response
│   │   ├── currencyHelper.js     # VND formatting
│   │   ├── dateHelper.js         # Date utilities
│   │   └── idempotency.js        # Prevent duplicate operations
│   │
│   ├── app.js                    # Express app setup
│   └── server.js                 # HTTP server entry point
│
├── tests/
│   ├── unit/
│   │   ├── engines/
│   │   │   ├── debtCalculator.test.js
│   │   │   ├── debtNetting.test.js
│   │   │   └── costAllocator.test.js
│   │   └── services/
│   │       └── ...
│   ├── integration/
│   │   ├── auth.test.js
│   │   ├── expense.test.js
│   │   ├── inventory.test.js
│   │   └── payment.test.js
│   └── e2e/
│       └── fullWorkflow.test.js
│
├── .env.example
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## 3. CẤU TRÚC THỦ MỤC FRONTEND

```
frontend/
├── public/
│   └── mascot/                   # Mascot assets
│
├── src/
│   ├── assets/
│   │   ├── images/
│   │   └── icons/
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── ErrorMessage.jsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── GroupSwitcher.jsx
│   │   │   └── MainLayout.jsx
│   │   │
│   │   └── ui/                   # From Fragma-UI reference
│   │       ├── Table.jsx
│   │       ├── Pagination.jsx
│   │       ├── Tabs.jsx
│   │       └── ...
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Profile.jsx
│   │   │
│   │   ├── groups/
│   │   │   ├── GroupList.jsx
│   │   │   ├── GroupDetail.jsx
│   │   │   ├── CreateGroup.jsx
│   │   │   ├── MemberManagement.jsx
│   │   │   └── components/
│   │   │       ├── GroupCard.jsx
│   │   │       └── MemberList.jsx
│   │   │
│   │   ├── sessions/
│   │   │   ├── SessionList.jsx
│   │   │   ├── SessionDetail.jsx
│   │   │   ├── CreateSession.jsx
│   │   │   ├── ParticipantManager.jsx
│   │   │   └── components/
│   │   │       ├── SessionCard.jsx
│   │   │       ├── ParticipantList.jsx
│   │   │       └── CostBreakdown.jsx
│   │   │
│   │   ├── expenses/
│   │   │   ├── ExpenseList.jsx
│   │   │   ├── CreateExpense.jsx
│   │   │   ├── ExpenseAllocation.jsx
│   │   │   └── components/
│   │   │       ├── ExpenseCard.jsx
│   │   │       ├── PayerForm.jsx
│   │   │       └── AllocationForm.jsx
│   │   │
│   │   ├── inventory/
│   │   │   ├── InventoryList.jsx
│   │   │   ├── InventoryDetail.jsx
│   │   │   ├── ImportStock.jsx
│   │   │   ├── WithdrawStock.jsx
│   │   │   ├── TransactionHistory.jsx
│   │   │   └── components/
│   │   │       ├── InventoryCard.jsx
│   │   │       ├── LotList.jsx
│   │   │       └── LotSelector.jsx
│   │   │
│   │   ├── finance/
│   │   │   ├── PersonalDashboard.jsx
│   │   │   ├── GroupFinance.jsx
│   │   │   ├── DebtDetail.jsx
│   │   │   ├── GroupFund.jsx
│   │   │   └── components/
│   │   │       ├── DebtSummary.jsx
│   │   │       ├── DebtList.jsx
│   │   │       └── NetBalanceCard.jsx
│   │   │
│   │   └── payments/
│   │       ├── PaymentHistory.jsx
│   │       ├── ConfirmPayment.jsx
│   │       └── components/
│   │           └── PaymentCard.jsx
│   │
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── UnauthorizedPage.jsx
│   │
│   ├── services/
│   │   ├── api.js                # Axios instance
│   │   ├── authService.js
│   │   ├── groupService.js
│   │   ├── sessionService.js
│   │   ├── expenseService.js
│   │   ├── inventoryService.js
│   │   ├── financeService.js
│   │   └── paymentService.js
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useGroup.js
│   │   ├── useDebounce.js
│   │   └── useConfirmDialog.js
│   │
│   ├── contexts/
│   │   ├── AuthContext.jsx
│   │   └── GroupContext.jsx
│   │
│   ├── routes/
│   │   ├── AppRoutes.jsx
│   │   ├── PrivateRoute.jsx
│   │   └── GroupRoute.jsx         # Check group membership
│   │
│   ├── utils/
│   │   ├── currency.js            # Format VND
│   │   ├── date.js                # Format date
│   │   ├── validation.js
│   │   └── constants.js
│   │
│   ├── constants/
│   │   ├── roles.js
│   │   ├── status.js
│   │   └── routes.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .env.example
├── .env
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

---

## 4. TRÁCH NHIỆM TỪNG LAYER

### 4.1. Frontend

#### **UI Components**
- Render giao diện
- Handle user interaction
- Không chứa business logic
- Nhận props, emit events

#### **Pages/Features**
- Tổng hợp components
- Gọi API service
- Quản lý local state
- Handle loading/error

#### **API Service**
- Gọi backend API
- Transform request/response
- Handle HTTP errors
- Không chứa UI logic

#### **State Management**
- Context API cho auth và current group
- Local state cho form và UI state
- Không dùng Redux (overkill cho MVP)

### 4.2. Backend

#### **Routes**
- Định nghĩa HTTP endpoints
- Gắn middleware (auth, validation)
- Điều hướng đến controller
- Không chứa logic

#### **Middleware**
```javascript
// Ví dụ: groupAuth.js
const checkGroupMembership = async (req, res, next) => {
  const { groupId } = req.params;
  const userId = req.user.id;
  
  const membership = await GroupMember.findOne({ groupId, userId });
  if (!membership) {
    throw new AppError('Not a member of this group', 403);
  }
  
  req.groupMembership = membership;
  next();
};

const requireGroupAdmin = (req, res, next) => {
  if (req.groupMembership.role !== 'GROUP_ADMIN') {
    throw new AppError('Admin permission required', 403);
  }
  next();
};
```

#### **Controllers**
- Nhận request
- Extract parameters
- Gọi service
- Format response
- Không chứa business logic phức tạp

```javascript
// Ví dụ: expenseController.js
const createExpense = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const expenseData = req.body;
  const createdBy = req.user.id;
  
  const expense = await expenseService.createExpense({
    sessionId,
    expenseData,
    createdBy
  });
  
  res.status(201).json({
    success: true,
    message: 'Expense created successfully',
    data: expense
  });
});
```

#### **Services**
- Business logic tập trung
- Orchestrate operations
- Call multiple models
- Manage transactions
- Validation nghiệp vụ

```javascript
// Ví dụ: expenseService.js
const createExpense = async ({ sessionId, expenseData, createdBy }) => {
  const session = await Session.findById(sessionId);
  if (!session) {
    throw new AppError('Session not found', 404);
  }
  
  // Validate payers
  validatePayers(expenseData.payers, expenseData.amount);
  
  // Validate allocations
  validateAllocations(expenseData.allocations, expenseData.amount);
  
  // Create expense
  const expense = await Expense.create({
    ...expenseData,
    sessionId,
    groupId: session.groupId,
    createdBy
  });
  
  // Generate debts
  await debtCalculator.generateDebtsFromExpense(expense);
  
  return expense;
};
```

#### **Financial Calculation Engine**
- Pure functions
- No database access
- Testable independently
- Core algorithms:
  - Cost allocation
  - Debt generation
  - Debt netting

```javascript
// Ví dụ: debtCalculator.js
const calculateDebts = (payers, allocations) => {
  // 1. Tính số dư từng người
  const balances = calculateBalances(payers, allocations);
  
  // 2. Phân loại creditors (dương) và debtors (âm)
  const creditors = balances.filter(b => b.amount > 0);
  const debtors = balances.filter(b => b.amount < 0);
  
  // 3. Tạo các khoản nợ
  const debts = [];
  for (const debtor of debtors) {
    let remaining = Math.abs(debtor.amount);
    
    for (const creditor of creditors) {
      if (remaining === 0) break;
      if (creditor.amount === 0) continue;
      
      const payAmount = Math.min(remaining, creditor.amount);
      
      debts.push({
        from: debtor.participantId,
        to: creditor.participantId,
        amount: payAmount
      });
      
      remaining -= payAmount;
      creditor.amount -= payAmount;
    }
  }
  
  return debts;
};
```

#### **Models**
- Mongoose schema
- Data validation
- Indexes
- Static methods cho query phức tạp
- Không chứa business logic tính toán

---

## 5. DATA FLOW CHI TIẾT

### 5.1. Tạo khoản chi và tính công nợ

```mermaid
sequenceDiagram
    participant U as User
    participant C as Controller
    participant ES as ExpenseService
    participant DC as DebtCalculator
    participant EM as ExpenseModel
    participant DM as DebtModel
    participant DB as MongoDB

    U->>C: POST /api/sessions/:id/expenses
    C->>C: Validate request
    C->>ES: createExpense(data)
    
    ES->>ES: Validate payers sum
    ES->>ES: Validate allocations sum
    
    ES->>DB: Start transaction
    
    ES->>EM: Create expense
    EM->>DB: Insert expense
    DB-->>EM: expense created
    
    ES->>DC: calculateDebts(payers, allocations)
    DC-->>ES: debt list
    
    ES->>DM: BulkCreate debts
    DM->>DB: Insert debts
    DB-->>DM: debts created
    
    ES->>DB: Commit transaction
    
    ES-->>C: expense + debts
    C-->>U: 201 Created
```

### 5.2. Lấy cầu từ kho (với transaction)

```mermaid
sequenceDiagram
    participant U as User
    participant C as Controller
    participant IS as InventoryService
    participant IM as InventoryModel
    participant IT as InventoryTransaction
    participant DM as DebtModel
    participant DB as MongoDB

    U->>C: POST /api/groups/:id/inventory/withdraw
    C->>C: Validate request
    C->>IS: withdrawStock(data)
    
    IS->>DB: Start transaction
    
    IS->>IM: Find lot
    IM->>DB: Query lot
    DB-->>IM: lot found
    
    IS->>IS: Check quantity <= stock
    
    IS->>IM: Decrement stock
    IM->>DB: Update lot.stock
    DB-->>IM: updated
    
    IS->>IT: Create transaction record
    IT->>DB: Insert transaction
    DB-->>IT: created
    
    IS->>DM: Create MEMBER_TO_GROUP debt
    DM->>DB: Insert debt
    DB-->>DM: created
    
    IS->>DB: Commit transaction
    
    IS-->>C: transaction + debt
    C-->>U: 200 OK
    
    Note over DB: If any step fails,<br/>rollback entire transaction
```

---

## 6. ERROR HANDLING STRATEGY

### 6.1. Custom Error Class

```javascript
// utils/AppError.js
class AppError extends Error {
  constructor(message, statusCode, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.errors = errors;
    
    Error.captureStackTrace(this, this.constructor);
  }
}
```

### 6.2. Centralized Error Handler

```javascript
// middlewares/errorHandler.js
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';
  
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      errors: err.errors,
      stack: err.stack
    });
  } else {
    // Production: không trả stack trace
    if (err.isOperational) {
      res.status(err.statusCode).json({
        success: false,
        message: err.message,
        errors: err.errors
      });
    } else {
      console.error('ERROR 💥', err);
      res.status(500).json({
        success: false,
        message: 'Something went wrong'
      });
    }
  }
};
```

---

## 7. AUTHENTICATION & AUTHORIZATION FLOW

### 7.1. JWT Authentication

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database

    U->>FE: Login (email, password)
    FE->>BE: POST /api/auth/login
    BE->>DB: Find user by email
    DB-->>BE: User found
    BE->>BE: Verify password (bcrypt)
    BE->>BE: Generate JWT token
    BE->>BE: Set HTTP-only cookie
    BE-->>FE: 200 OK + user data (no password)
    FE->>FE: Store user in context
    FE-->>U: Redirect to dashboard

    Note over FE,BE: Subsequent requests

    U->>FE: Access protected page
    FE->>BE: GET /api/groups (cookie auto-sent)
    BE->>BE: Verify JWT from cookie
    BE->>BE: Attach user to req.user
    BE->>DB: Get user's groups
    DB-->>BE: Groups data
    BE-->>FE: 200 OK + groups
```

### 7.2. Group Permission Check

```mermaid
sequenceDiagram
    participant U as User
    participant BE as Backend
    participant DB as Database

    U->>BE: POST /api/groups/:groupId/sessions
    BE->>BE: Verify JWT (auth middleware)
    BE->>DB: Find GroupMember(groupId, userId)
    
    alt Not a member
        DB-->>BE: null
        BE-->>U: 403 Forbidden
    else Is member
        DB-->>BE: membership found
        BE->>BE: Check role permissions
        
        alt No permission
            BE-->>U: 403 Admin required
        else Has permission
            BE->>BE: Proceed to controller
            BE-->>U: Process request
        end
    end
```

---

## 8. TRANSACTION STRATEGY

### 8.1. Khi nào dùng Transaction

**Cần transaction:**
1. Xuất kho + Tạo công nợ
2. Tạo expense + Tạo debts
3. Xác nhận thanh toán nhiều khoản nợ
4. Điều chỉnh kho + Ghi log

**Không cần transaction:**
1. Read-only queries
2. Single document update
3. Idempotent operations

### 8.2. Transaction Pattern

```javascript
const withdrawStock = async ({ groupId, lotId, quantity, memberId }) => {
  const mongoSession = await mongoose.startSession();
  
  try {
    await mongoSession.withTransaction(async () => {
      // 1. Lock and update inventory
      const lot = await InventoryLot.findOneAndUpdate(
        { _id: lotId, groupId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true, session: mongoSession }
      );
      
      if (!lot) {
        throw new AppError('Insufficient stock or lot not found', 400);
      }
      
      // 2. Create transaction record
      const transaction = await InventoryTransaction.create([{
        groupId,
        lotId,
        type: 'MEMBER_WITHDRAWAL',
        quantity,
        unitPrice: lot.unitPrice,
        totalValue: quantity * lot.unitPrice,
        performedBy: memberId
      }], { session: mongoSession });
      
      // 3. Create debt
      await Debt.create([{
        groupId,
        debtorId: memberId,
        creditorId: null, // null = quỹ nhóm
        amount: quantity * lot.unitPrice,
        type: 'MEMBER_TO_GROUP',
        source: 'INVENTORY_WITHDRAWAL',
        sourceId: transaction[0]._id,
        status: 'UNPAID'
      }], { session: mongoSession });
      
      return { transaction: transaction[0], lot };
    });
    
    console.log('Transaction committed successfully');
  } catch (error) {
    console.log('Transaction aborted:', error.message);
    throw error;
  } finally {
    await mongoSession.endSession();
  }
};
```

---

## 9. SCALABILITY CONSIDERATIONS

### 9.1. Database Indexes

```javascript
// User
userSchema.index({ email: 1 }, { unique: true });

// GroupMember
groupMemberSchema.index({ groupId: 1, userId: 1 }, { unique: true });
groupMemberSchema.index({ userId: 1 });

// Session
sessionSchema.index({ groupId: 1, date: -1 });

// Expense
expenseSchema.index({ sessionId: 1 });
expenseSchema.index({ groupId: 1, createdAt: -1 });

// Debt
debtSchema.index({ groupId: 1, debtorId: 1, status: 1 });
debtSchema.index({ groupId: 1, creditorId: 1, status: 1 });
debtSchema.index({ status: 1, createdAt: -1 });

// InventoryLot
inventoryLotSchema.index({ groupId: 1, itemId: 1 });
```

### 9.2. Pagination Strategy

- Default: 20 items/page
- Max: 100 items/page
- Cursor-based pagination cho real-time data
- Offset-based pagination cho historical data

### 9.3. Query Optimization

- Chỉ select fields cần thiết
- Populate with field selection
- Aggregation pipeline cho báo cáo phức tạp
- Caching cho static data (inventory items, constants)

---

## 10. SECURITY ARCHITECTURE

### 10.1. Authentication Security

```javascript
// JWT Configuration
{
  secret: process.env.JWT_SECRET, // Min 32 chars
  expiresIn: '7d',
  cookie: {
    httpOnly: true,      // Không access được từ JS
    secure: true,        // Chỉ HTTPS (production)
    sameSite: 'strict',  // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  }
}
```

### 10.2. Input Validation

- Validate tại middleware trước khi vào controller
- Sử dụng validation library (Joi, express-validator)
- Sanitize input để tránh NoSQL injection
- Validate business rules tại service layer

### 10.3. Authorization Layers

```
1. Authentication Middleware → Verify JWT
2. Group Membership Middleware → Check user belongs to group
3. Permission Middleware → Check role permissions
4. Business Logic Validation → Service layer
```

---

## 11. DEPLOYMENT ARCHITECTURE

```mermaid
graph TB
    subgraph "Client Devices"
        Browser[Web Browser]
        Mobile[Mobile Browser]
    end

    subgraph "CDN/Edge"
        Vercel[Vercel Edge Network]
    end

    subgraph "Frontend Hosting"
        FE_Server[Vercel - React App]
    end

    subgraph "Backend Hosting"
        BE_Server[Render/Railway - Node.js API]
    end

    subgraph "Database"
        MongoDB_Atlas[(MongoDB Atlas)]
    end

    Browser --> Vercel
    Mobile --> Vercel
    Vercel --> FE_Server
    FE_Server -->|HTTPS API Calls| BE_Server
    BE_Server --> MongoDB_Atlas
```

### Environment Configuration

**Frontend (.env):**
```
VITE_API_URL=https://api.bamatong.com
```

**Backend (.env):**
```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://bamatong.com
CORS_ORIGIN=https://bamatong.com
COOKIE_SECURE=true
```

---

Đã hoàn thành Bước 2: Thiết kế kiến trúc hệ thống.
