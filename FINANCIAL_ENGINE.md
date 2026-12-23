# BAMATONG - FINANCIAL CALCULATION ENGINE

## 1. TỔNG QUAN

Financial Calculation Engine là trái tim của hệ thống, chịu trách nhiệm:
- Tính toán chi phí buổi chơi
- Phân bổ chi phí theo các phương thức khác nhau
- Tạo công nợ chính xác giữa các bên
- Bù trừ công nợ hai chiều
- Tính số dư ròng

**Nguyên tắc thiết kế:**
- Pure functions, không side effects
- Testable độc lập, không phụ thuộc database
- Sử dụng integer (VND nguyên) để tránh floating point error
- Xử lý phần dư khi chia không đều
- Kết quả deterministic (cùng input → cùng output)
- Có thể trace được nguồn gốc mỗi khoản nợ

---

## 2. COST ALLOCATION ENGINE

### 2.1. Phân bổ chi phí đều (EQUAL)

**Input:**
- `amount`: Tổng số tiền (integer VND)
- `participants`: Array participantId cần phân bổ

**Output:**
- Array `{ participantId, amountAllocated }`

**Algorithm:**

```javascript
/**
 * Chia đều chi phí cho các participants
 * Xử lý phần dư bằng cách gán cho người đầu tiên
 */
function allocateEqual(amount, participants) {
  if (!participants || participants.length === 0) {
    throw new Error('Participants array cannot be empty');
  }
  
  if (!Number.isInteger(amount) || amount < 0) {
    throw new Error('Amount must be non-negative integer');
  }
  
  const count = participants.length;
  const baseAmount = Math.floor(amount / count);
  const remainder = amount % count;
  
  const allocations = [];
  
  for (let i = 0; i < count; i++) {
    const allocated = baseAmount + (i < remainder ? 1 : 0);
    allocations.push({
      participantId: participants[i],
      amountAllocated: allocated
    });
  }
  
  // Verify: tổng phân bổ phải bằng amount
  const total = allocations.reduce((sum, a) => sum + a.amountAllocated, 0);
  if (total !== amount) {
    throw new Error(`Allocation sum ${total} does not match amount ${amount}`);
  }
  
  return allocations;
}
```

**Example:**

```javascript
// Case 1: Chia hết
allocateEqual(200000, ['A', 'B', 'C', 'D'])
// Output:
[
  { participantId: 'A', amountAllocated: 50000 },
  { participantId: 'B', amountAllocated: 50000 },
  { participantId: 'C', amountAllocated: 50000 },
  { participantId: 'D', amountAllocated: 50000 }
]

// Case 2: Chia có dư
allocateEqual(100000, ['A', 'B', 'C'])
// 100000 / 3 = 33333 dư 1
// Output:
[
  { participantId: 'A', amountAllocated: 33334 },  // +1 từ dư
  { participantId: 'B', amountAllocated: 33333 },
  { participantId: 'C', amountAllocated: 33333 }
]
// Tổng: 33334 + 33333 + 33333 = 100000 ✓
```

### 2.2. Phân bổ chi phí tùy chỉnh (CUSTOM)

**Input:**
- `amount`: Tổng số tiền
- `allocations`: Array `{ participantId, amountAllocated }`

**Output:**
- Validated allocations array

**Validation:**

```javascript
function validateCustomAllocation(amount, allocations) {
  if (!allocations || allocations.length === 0) {
    throw new Error('Allocations array cannot be empty');
  }
  
  // Check tất cả số tiền đều hợp lệ
  for (const alloc of allocations) {
    if (!Number.isInteger(alloc.amountAllocated) || alloc.amountAllocated < 0) {
      throw new Error(`Invalid allocation amount for ${alloc.participantId}`);
    }
  }
  
  // Check tổng phân bổ = amount
  const total = allocations.reduce((sum, a) => sum + a.amountAllocated, 0);
  if (total !== amount) {
    throw new Error(
      `Total allocated ${total} does not match expense amount ${amount}`
    );
  }
  
  // Check không trùng participantId
  const participantIds = allocations.map(a => a.participantId);
  const uniqueIds = new Set(participantIds);
  if (uniqueIds.size !== participantIds.length) {
    throw new Error('Duplicate participant in allocations');
  }
  
  return allocations;
}
```

---

## 3. DEBT CALCULATION ENGINE

### 3.1. Core Algorithm: Tạo công nợ từ một khoản chi

**Bài toán:**
- Có N người tham gia
- Mỗi người ứng một số tiền (có thể 0)
- Mỗi người chịu một số tiền
- Cần xác định ai nợ ai bao nhiêu

**Approach:**
1. Tính số dư từng người: `balance = paid - allocated`
2. Phân loại:
   - `creditors`: người có balance > 0 (được nhận tiền)
   - `debtors`: người có balance < 0 (phải trả tiền)
3. Tạo các khoản nợ từ debtors đến creditors

**Implementation:**

```javascript
/**
 * Tính công nợ từ một khoản chi
 * 
 * @param {Object} expense
 * @param {Array} expense.payers - [{ participantId, amountPaid }]
 * @param {Array} expense.allocations - [{ participantId, amountAllocated }]
 * @param {Object} participantMap - Map participantId → { userId, displayName, isGuest }
 * @returns {Array} debts - [{ debtorId, creditorId, amount, debtorName, creditorName }]
 */
function calculateDebtsFromExpense(expense, participantMap) {
  const { payers, allocations } = expense;
  
  // 1. Tính balance từng participant
  const balances = calculateBalances(payers, allocations);
  
  // 2. Phân loại creditors (dương) và debtors (âm)
  const creditors = balances
    .filter(b => b.balance > 0)
    .map(b => ({ ...b, remaining: b.balance }))
    .sort((a, b) => b.balance - a.balance);  // Giảm dần
  
  const debtors = balances
    .filter(b => b.balance < 0)
    .map(b => ({ ...b, remaining: Math.abs(b.balance) }))
    .sort((a, b) => b.remaining - a.remaining);  // Giảm dần
  
  // 3. Tạo các khoản nợ
  const debts = [];
  
  for (const debtor of debtors) {
    let remaining = debtor.remaining;
    
    for (const creditor of creditors) {
      if (remaining === 0) break;
      if (creditor.remaining === 0) continue;
      
      const payAmount = Math.min(remaining, creditor.remaining);
      
      // Lấy thông tin participant
      const debtorInfo = participantMap[debtor.participantId];
      const creditorInfo = participantMap[creditor.participantId];
      
      debts.push({
        debtorId: debtorInfo.userId,  // null nếu là khách
        debtorName: debtorInfo.displayName,
        creditorId: creditorInfo.userId,
        creditorName: creditorInfo.displayName,
        amount: payAmount
      });
      
      remaining -= payAmount;
      creditor.remaining -= payAmount;
    }
    
    // Verify: remaining phải về 0
    if (remaining > 0) {
      throw new Error('Failed to allocate all debts');
    }
  }
  
  return debts;
}

/**
 * Tính balance từng participant
 */
function calculateBalances(payers, allocations) {
  const balanceMap = new Map();
  
  // Cộng số tiền đã ứng
  for (const payer of payers) {
    const current = balanceMap.get(payer.participantId) || 0;
    balanceMap.set(payer.participantId, current + payer.amountPaid);
  }
  
  // Trừ số tiền phải chịu
  for (const alloc of allocations) {
    const current = balanceMap.get(alloc.participantId) || 0;
    balanceMap.set(alloc.participantId, current - alloc.amountAllocated);
  }
  
  // Convert to array
  const balances = [];
  for (const [participantId, balance] of balanceMap.entries()) {
    balances.push({ participantId, balance });
  }
  
  // Verify: tổng balance = 0
  const totalBalance = balances.reduce((sum, b) => sum + b.balance, 0);
  if (totalBalance !== 0) {
    throw new Error(`Total balance ${totalBalance} is not zero`);
  }
  
  return balances;
}
```

### 3.2. Ví dụ minh họa

**Ví dụ 1: Một người ứng, nhiều người chịu**

```javascript
const expense = {
  amount: 200000,
  payers: [
    { participantId: 'A', amountPaid: 200000 }
  ],
  allocations: [
    { participantId: 'A', amountAllocated: 50000 },
    { participantId: 'B', amountAllocated: 50000 },
    { participantId: 'C', amountAllocated: 50000 },
    { participantId: 'D', amountAllocated: 50000 }
  ]
};

// Balance:
// A: 200000 - 50000 = +150000 (creditor)
// B: 0 - 50000 = -50000 (debtor)
// C: 0 - 50000 = -50000 (debtor)
// D: 0 - 50000 = -50000 (debtor)

// Debts:
[
  { debtorId: 'B', creditorId: 'A', amount: 50000 },
  { debtorId: 'C', creditorId: 'A', amount: 50000 },
  { debtorId: 'D', creditorId: 'A', amount: 50000 }
]
```

**Ví dụ 2: Nhiều người ứng, nhiều người chịu**

```javascript
const expense = {
  amount: 450000,
  payers: [
    { participantId: 'A', amountPaid: 200000 },
    { participantId: 'B', amountPaid: 150000 },
    { participantId: 'C', amountPaid: 100000 }
  ],
  allocations: [
    { participantId: 'A', amountAllocated: 110000 },
    { participantId: 'B', amountAllocated: 110000 },
    { participantId: 'C', amountAllocated: 110000 },
    { participantId: 'D', amountAllocated: 60000 },
    { participantId: 'E', amountAllocated: 60000 }
  ]
};

// Balance:
// A: 200000 - 110000 = +90000 (creditor)
// B: 150000 - 110000 = +40000 (creditor)
// C: 100000 - 110000 = -10000 (debtor)
// D: 0 - 60000 = -60000 (debtor)
// E: 0 - 60000 = -60000 (debtor)

// Creditors (sorted desc): A(90000), B(40000)
// Debtors (sorted desc): D(60000), E(60000), C(10000)

// Algorithm:
// 1. D nợ → chia cho creditors:
//    D → A: min(60000, 90000) = 60000
//    A còn: 90000 - 60000 = 30000
//
// 2. E nợ → chia cho creditors:
//    E → A: min(60000, 30000) = 30000
//    A còn: 0
//    E còn: 60000 - 30000 = 30000
//    E → B: min(30000, 40000) = 30000
//    B còn: 40000 - 30000 = 10000
//
// 3. C nợ → chia cho creditors:
//    C → B: min(10000, 10000) = 10000
//    B còn: 0

// Debts:
[
  { debtorId: 'D', creditorId: 'A', amount: 60000 },
  { debtorId: 'E', creditorId: 'A', amount: 30000 },
  { debtorId: 'E', creditorId: 'B', amount: 30000 },
  { debtorId: 'C', creditorId: 'B', amount: 10000 }
]
```

**Ví dụ 3: Có khách vãng lai**

```javascript
const expense = {
  amount: 150000,
  payers: [
    { participantId: 'member-A', amountPaid: 150000 }
  ],
  allocations: [
    { participantId: 'member-A', amountAllocated: 50000 },
    { participantId: 'member-B', amountAllocated: 50000 },
    { participantId: 'guest-C', amountAllocated: 50000 }
  ]
};

const participantMap = {
  'member-A': { userId: 'userA', displayName: 'Nguyễn Văn A', isGuest: false },
  'member-B': { userId: 'userB', displayName: 'Trần Văn B', isGuest: false },
  'guest-C': { userId: null, displayName: 'Khách Lê C', isGuest: true }
};

// Debts:
[
  { 
    debtorId: 'userB', 
    creditorId: 'userA', 
    amount: 50000,
    debtorName: 'Trần Văn B',
    creditorName: 'Nguyễn Văn A'
  },
  { 
    debtorId: null,  // Khách không có userId
    creditorId: 'userA', 
    amount: 50000,
    debtorName: 'Khách Lê C',
    creditorName: 'Nguyễn Văn A'
  }
]
```

---

## 4. INVENTORY DEBT CALCULATION

### 4.1. Member Withdrawal (Thành viên lấy cầu)

**Input:**
- `memberId`: User ID người lấy
- `quantity`: Số lượng
- `unitPrice`: Đơn giá lô được chọn

**Output:**
- Debt MEMBER_TO_GROUP

```javascript
function calculateInventoryDebt(memberId, memberName, quantity, unitPrice) {
  const amount = quantity * unitPrice;
  
  return {
    debtorId: memberId,
    debtorName: memberName,
    creditorId: null,  // null = quỹ nhóm
    creditorName: 'Quỹ nhóm',
    amount: amount,
    type: 'MEMBER_TO_GROUP'
  };
}
```

**Example:**

```javascript
calculateInventoryDebt('userA', 'Nguyễn Văn A', 3, 12500)
// Output:
{
  debtorId: 'userA',
  debtorName: 'Nguyễn Văn A',
  creditorId: null,
  creditorName: 'Quỹ nhóm',
  amount: 37500,
  type: 'MEMBER_TO_GROUP'
}
```

### 4.2. Session Usage (Dùng cầu cho buổi chơi)

Khi nhóm sử dụng cầu cho buổi chơi:
- Tạo expense với type = SHUTTLECOCK
- Amount = quantity × unitPrice
- Phân bổ cho những người chịu chi phí cầu
- Thuật toán tạo debt như expense thông thường

**Không** tạo debt MEMBER_TO_GROUP trong trường hợp này.

---

## 5. DEBT NETTING (BÙ TRỪ CÔNG NỢ)

### 5.1. Nguyên tắc

**Quy tắc (đã chốt - Phương án C):**
- Dữ liệu gốc (các khoản nợ) không bị xóa hoặc ghi đè
- Bù trừ chỉ là cách tính số dư ròng để **hiển thị** trên UI
- Khi thanh toán số tiền ròng, cần phân bổ vào các khoản nợ gốc

**Ví dụ:**
- A nợ B: 100.000đ (buổi 1)
- B nợ A: 60.000đ (buổi 2)

**Màn hình tổng quan:**
- Hiển thị: "A cần trả B 40.000đ" (đã bù trừ)

**Màn hình chi tiết:**
- A nợ B: 100.000đ (UNPAID)
- B nợ A: 60.000đ (UNPAID)

**Khi thanh toán:**
- Người xác nhận chọn các khoản nợ cần thanh toán
- VD: Chọn cả hai khoản
- Hệ thống cập nhật cả hai khoản → PAID

### 5.2. Algorithm: Tính số dư ròng

```javascript
/**
 * Tính số dư ròng giữa hai người trong một nhóm
 * 
 * @param {string} groupId
 * @param {string} userA
 * @param {string} userB
 * @param {Array} debts - Tất cả debts UNPAID của nhóm
 * @returns {Object} { netDebtor, netCreditor, netAmount, originalDebts }
 */
function calculateNetBalance(groupId, userA, userB, debts) {
  // Lọc các khoản nợ giữa A và B
  const relevantDebts = debts.filter(d => 
    d.groupId === groupId &&
    d.type === 'MEMBER_TO_MEMBER' &&
    d.status === 'UNPAID' &&
    (
      (d.debtorId === userA && d.creditorId === userB) ||
      (d.debtorId === userB && d.creditorId === userA)
    )
  );
  
  // Tổng A nợ B
  const aOwesB = relevantDebts
    .filter(d => d.debtorId === userA && d.creditorId === userB)
    .reduce((sum, d) => sum + d.amount, 0);
  
  // Tổng B nợ A
  const bOwesA = relevantDebts
    .filter(d => d.debtorId === userB && d.creditorId === userA)
    .reduce((sum, d) => sum + d.amount, 0);
  
  // Số dư ròng
  const netAmount = Math.abs(aOwesB - bOwesA);
  const netDebtor = aOwesB > bOwesA ? userA : userB;
  const netCreditor = aOwesB > bOwesA ? userB : userA;
  
  return {
    netDebtor,
    netCreditor,
    netAmount,
    originalDebts: relevantDebts,
    breakdown: {
      aOwesB,
      bOwesA
    }
  };
}
```

**Example:**

```javascript
const debts = [
  { 
    _id: 'debt1',
    debtorId: 'userA', 
    creditorId: 'userB', 
    amount: 100000, 
    status: 'UNPAID',
    source: 'EXPENSE',
    sourceId: 'expense1'
  },
  { 
    _id: 'debt2',
    debtorId: 'userB', 
    creditorId: 'userA', 
    amount: 60000, 
    status: 'UNPAID',
    source: 'EXPENSE',
    sourceId: 'expense2'
  }
];

calculateNetBalance('groupX', 'userA', 'userB', debts);

// Output:
{
  netDebtor: 'userA',
  netCreditor: 'userB',
  netAmount: 40000,
  originalDebts: [
    { _id: 'debt1', ... },
    { _id: 'debt2', ... }
  ],
  breakdown: {
    aOwesB: 100000,
    bOwesA: 60000
  }
}
```

### 5.3. Hiển thị trên UI

**Màn hình tổng quan (Group Finance):**

```javascript
// Pseudo-code
function renderNetBalances(groupId, debts) {
  const members = getGroupMembers(groupId);
  const netBalances = [];
  
  // Tính net balance giữa từng cặp
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const result = calculateNetBalance(
        groupId, 
        members[i].userId, 
        members[j].userId, 
        debts
      );
      
      if (result.netAmount > 0) {
        netBalances.push({
          debtor: result.netDebtor,
          creditor: result.netCreditor,
          amount: result.netAmount
        });
      }
    }
  }
  
  return netBalances;
}

// UI Display:
// "Nguyễn Văn A cần trả Trần Văn B: 40.000đ"
// (Click vào để xem chi tiết)
```

**Màn hình chi tiết:**

```javascript
// Hiển thị tất cả các khoản nợ gốc
function renderDebtDetails(userA, userB, debts) {
  const details = debts.filter(d =>
    (d.debtorId === userA && d.creditorId === userB) ||
    (d.debtorId === userB && d.creditorId === userA)
  );
  
  return details.map(d => ({
    id: d._id,
    from: d.debtorName,
    to: d.creditorName,
    amount: d.amount,
    source: d.source,
    sourceId: d.sourceId,
    date: d.createdAt,
    status: d.status
  }));
}

// UI Display (Table):
// | Người nợ | Người được nhận | Số tiền | Nguồn | Trạng thái |
// | A        | B               | 100k    | Buổi 1| Chưa TT    |
// | B        | A               | 60k     | Buổi 2| Chưa TT    |
```

---

## 6. PAYMENT ALLOCATION

### 6.1. Thanh toán một khoản nợ đơn lẻ

```javascript
/**
 * Xác nhận thanh toán một khoản nợ
 */
async function confirmSinglePayment(debtId, confirmedBy, notes = '') {
  const debt = await Debt.findById(debtId);
  
  if (!debt) {
    throw new Error('Debt not found');
  }
  
  if (debt.status === 'PAID') {
    throw new Error('Debt already paid');
  }
  
  // Start transaction
  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    // Update debt
    debt.status = 'PAID';
    debt.paidAt = new Date();
    debt.confirmedBy = confirmedBy;
    await debt.save({ session });
    
    // Create payment record
    await Payment.create([{
      groupId: debt.groupId,
      debtIds: [debt._id],
      totalAmount: debt.amount,
      allocations: [{
        debtId: debt._id,
        amount: debt.amount
      }],
      notes,
      confirmedBy,
      confirmedAt: new Date()
    }], { session });
  });
  
  return debt;
}
```

### 6.2. Thanh toán nhiều khoản nợ

```javascript
/**
 * Xác nhận thanh toán nhiều khoản nợ cùng lúc
 * Use case: Thanh toán số dư ròng
 */
async function confirmMultiplePayment(debtIds, confirmedBy, notes = '') {
  const debts = await Debt.find({ _id: { $in: debtIds } });
  
  // Validate
  if (debts.length !== debtIds.length) {
    throw new Error('Some debts not found');
  }
  
  for (const debt of debts) {
    if (debt.status === 'PAID') {
      throw new Error(`Debt ${debt._id} already paid`);
    }
  }
  
  // Check cùng group
  const groupIds = [...new Set(debts.map(d => d.groupId.toString()))];
  if (groupIds.length > 1) {
    throw new Error('All debts must belong to same group');
  }
  
  const totalAmount = debts.reduce((sum, d) => sum + d.amount, 0);
  
  // Start transaction
  const session = await mongoose.startSession();
  await session.withTransaction(async () => {
    // Update all debts
    await Debt.updateMany(
      { _id: { $in: debtIds } },
      { 
        $set: { 
          status: 'PAID', 
          paidAt: new Date(),
          confirmedBy 
        } 
      },
      { session }
    );
    
    // Create payment record
    const allocations = debts.map(d => ({
      debtId: d._id,
      amount: d.amount
    }));
    
    await Payment.create([{
      groupId: debts[0].groupId,
      debtIds,
      totalAmount,
      allocations,
      notes,
      confirmedBy,
      confirmedAt: new Date()
    }], { session });
  });
  
  return debts;
}
```

### 6.3. UI Flow: Thanh toán số dư ròng

**Scenario:**
- A nợ B: 100k (debt1)
- B nợ A: 60k (debt2)
- Số dư ròng: A cần trả B 40k

**Flow:**

1. User click "Xác nhận thanh toán 40k"
2. Backend:
   ```javascript
   // Option 1: Chọn tự động
   // - Thanh toán tất cả các khoản liên quan
   await confirmMultiplePayment(['debt1', 'debt2'], confirmedBy, 'Thanh toán số dư ròng');
   
   // Option 2: Người dùng chọn
   // - UI hiển thị danh sách các khoản nợ gốc
   // - Người dùng tick chọn các khoản muốn thanh toán
   // - Submit danh sách debtIds
   ```

3. Kết quả:
   - Cả debt1 và debt2 → PAID
   - Tạo 1 payment record liên kết với cả hai
   - Net balance giữa A và B = 0

**Recommendation:** Sử dụng Option 2 (người dùng chọn) để:
- Minh bạch hơn
- Tránh thanh toán nhầm
- Linh hoạt hơn (có thể thanh toán từng phần)

---

## 7. AGGREGATION & REPORTING

### 7.1. Tổng công nợ cá nhân

```javascript
/**
 * Tính tổng công nợ của một user trong một group
 */
async function getUserDebtSummary(groupId, userId) {
  const result = await Debt.aggregate([
    {
      $match: {
        groupId: ObjectId(groupId),
        status: 'UNPAID',
        $or: [
          { debtorId: ObjectId(userId) },
          { creditorId: ObjectId(userId) }
        ]
      }
    },
    {
      $group: {
        _id: null,
        // Tổng tiền tôi nợ người khác
        totalOwedToMembers: {
          $sum: {
            $cond: [
              { 
                $and: [
                  { $eq: ['$debtorId', ObjectId(userId)] },
                  { $eq: ['$type', 'MEMBER_TO_MEMBER'] }
                ]
              },
              '$amount',
              0
            ]
          }
        },
        // Tổng tiền người khác nợ tôi
        totalReceivableFromMembers: {
          $sum: {
            $cond: [
              { 
                $and: [
                  { $eq: ['$creditorId', ObjectId(userId)] },
                  { $eq: ['$type', 'MEMBER_TO_MEMBER'] }
                ]
              },
              '$amount',
              0
            ]
          }
        },
        // Tổng tiền tôi nợ quỹ nhóm
        totalOwedToGroup: {
          $sum: {
            $cond: [
              { 
                $and: [
                  { $eq: ['$debtorId', ObjectId(userId)] },
                  { $eq: ['$type', 'MEMBER_TO_GROUP'] }
                ]
              },
              '$amount',
              0
            ]
          }
        }
      }
    }
  ]);
  
  if (result.length === 0) {
    return {
      totalOwedToMembers: 0,
      totalReceivableFromMembers: 0,
      totalOwedToGroup: 0,
      netBalance: 0
    };
  }
  
  const summary = result[0];
  summary.netBalance = 
    summary.totalReceivableFromMembers - 
    summary.totalOwedToMembers - 
    summary.totalOwedToGroup;
  
  return summary;
}
```

**Output Example:**

```javascript
{
  totalOwedToMembers: 150000,       // Tôi nợ người khác
  totalReceivableFromMembers: 80000, // Người khác nợ tôi
  totalOwedToGroup: 37500,          // Tôi nợ quỹ
  netBalance: -107500               // Âm = tổng nợ nhiều hơn
}
```

### 7.2. Tổng quan quỹ nhóm

```javascript
/**
 * Tính tổng quan tài chính quỹ nhóm
 */
async function getGroupFundSummary(groupId) {
  const result = await Debt.aggregate([
    {
      $match: {
        groupId: ObjectId(groupId),
        type: 'MEMBER_TO_GROUP',
        status: 'UNPAID'
      }
    },
    {
      $group: {
        _id: null,
        totalReceivable: { $sum: '$amount' },  // Tổng phải thu
        debtorCount: { $addToSet: '$debtorId' }
      }
    }
  ]);
  
  // Tổng giá trị kho
  const inventory = await InventoryLot.aggregate([
    {
      $match: {
        groupId: ObjectId(groupId),
        isActive: true
      }
    },
    {
      $group: {
        _id: null,
        totalStockValue: {
          $sum: { $multiply: ['$stock', '$unitPrice'] }
        },
        totalStockQuantity: { $sum: '$stock' }
      }
    }
  ]);
  
  return {
    totalReceivable: result[0]?.totalReceivable || 0,
    debtorCount: result[0]?.debtorCount.length || 0,
    inventoryValue: inventory[0]?.totalStockValue || 0,
    inventoryQuantity: inventory[0]?.totalStockQuantity || 0
  };
}
```

---

## 8. EDGE CASES & VALIDATION

### 8.1. Floating Point Error Prevention

```javascript
// ✗ WRONG: Sử dụng float
const price = 12.5;  // 12.5k VND
const quantity = 3;
const total = price * quantity;  // 37.5

// ✓ CORRECT: Sử dụng integer
const price = 12500;  // 12,500 VND
const quantity = 3;
const total = price * quantity;  // 37,500
```

### 8.2. Division Remainder Handling

```javascript
// Ví dụ: 100,000đ chia cho 3 người
const amount = 100000;
const count = 3;

const baseAmount = Math.floor(amount / count);  // 33,333
const remainder = amount % count;                // 1

// Person 0: 33,333 + 1 = 33,334
// Person 1: 33,333
// Person 2: 33,333
// Total: 100,000 ✓
```

### 8.3. Zero Balance Cases

```javascript
// Case: Người vừa ứng vừa chịu đúng bằng số tiền ứng
const payer = { participantId: 'A', amountPaid: 50000 };
const allocation = { participantId: 'A', amountAllocated: 50000 };

// Balance: 50000 - 50000 = 0
// Không tạo debt gì cả ✓
```

### 8.4. Guest Participant Handling

```javascript
// Guest không có userId
const participantMap = {
  'guest-123': {
    userId: null,
    displayName: 'Khách A',
    isGuest: true
  }
};

// Debt với guest
const debt = {
  debtorId: null,  // Không có userId
  debtorName: 'Khách A',
  creditorId: 'userB',
  creditorName: 'Trần Văn B',
  amount: 50000
};

// Query debts của user B
// Phải match cả trường hợp creditorId = 'userB' mà debtorId = null
```

---

## 9. TESTING STRATEGY

### 9.1. Unit Tests

```javascript
describe('Cost Allocation', () => {
  test('allocateEqual - chia hết', () => {
    const result = allocateEqual(200000, ['A', 'B', 'C', 'D']);
    expect(result).toEqual([
      { participantId: 'A', amountAllocated: 50000 },
      { participantId: 'B', amountAllocated: 50000 },
      { participantId: 'C', amountAllocated: 50000 },
      { participantId: 'D', amountAllocated: 50000 }
    ]);
  });
  
  test('allocateEqual - chia có dư', () => {
    const result = allocateEqual(100000, ['A', 'B', 'C']);
    const total = result.reduce((sum, r) => sum + r.amountAllocated, 0);
    expect(total).toBe(100000);
    expect(result[0].amountAllocated).toBe(33334);  // +1 từ dư
  });
  
  test('validateCustomAllocation - tổng không khớp', () => {
    expect(() => {
      validateCustomAllocation(100000, [
        { participantId: 'A', amountAllocated: 50000 },
        { participantId: 'B', amountAllocated: 40000 }
      ]);
    }).toThrow('Total allocated 90000 does not match');
  });
});

describe('Debt Calculation', () => {
  test('calculateBalances - tổng balance = 0', () => {
    const payers = [
      { participantId: 'A', amountPaid: 200000 },
      { participantId: 'B', amountPaid: 100000 }
    ];
    const allocations = [
      { participantId: 'A', amountAllocated: 100000 },
      { participantId: 'B', amountAllocated: 100000 },
      { participantId: 'C', amountAllocated: 100000 }
    ];
    
    const balances = calculateBalances(payers, allocations);
    const total = balances.reduce((sum, b) => sum + b.balance, 0);
    expect(total).toBe(0);
  });
  
  test('calculateDebtsFromExpense - example 1', () => {
    const expense = {
      payers: [{ participantId: 'A', amountPaid: 200000 }],
      allocations: [
        { participantId: 'A', amountAllocated: 50000 },
        { participantId: 'B', amountAllocated: 50000 },
        { participantId: 'C', amountAllocated: 50000 },
        { participantId: 'D', amountAllocated: 50000 }
      ]
    };
    
    const participantMap = {
      'A': { userId: 'userA', displayName: 'A' },
      'B': { userId: 'userB', displayName: 'B' },
      'C': { userId: 'userC', displayName: 'C' },
      'D': { userId: 'userD', displayName: 'D' }
    };
    
    const debts = calculateDebtsFromExpense(expense, participantMap);
    
    expect(debts).toHaveLength(3);
    expect(debts.every(d => d.creditorId === 'userA')).toBe(true);
    expect(debts.reduce((sum, d) => sum + d.amount, 0)).toBe(150000);
  });
});

describe('Debt Netting', () => {
  test('calculateNetBalance - two-way debts', () => {
    const debts = [
      { 
        debtorId: 'userA', 
        creditorId: 'userB', 
        amount: 100000, 
        status: 'UNPAID',
        type: 'MEMBER_TO_MEMBER'
      },
      { 
        debtorId: 'userB', 
        creditorId: 'userA', 
        amount: 60000, 
        status: 'UNPAID',
        type: 'MEMBER_TO_MEMBER'
      }
    ];
    
    const result = calculateNetBalance('groupX', 'userA', 'userB', debts);
    
    expect(result.netDebtor).toBe('userA');
    expect(result.netCreditor).toBe('userB');
    expect(result.netAmount).toBe(40000);
  });
});
```

### 9.2. Integration Tests

```javascript
describe('Expense Service Integration', () => {
  test('createExpense should generate correct debts', async () => {
    // Setup: Create session with participants
    const session = await createTestSession();
    
    // Create expense
    const expense = await expenseService.createExpense({
      sessionId: session._id,
      name: 'Tiền sân',
      type: 'COURT_FEE',
      amount: 200000,
      payers: [{ participantId: session.participants[0]._id, amountPaid: 200000 }],
      allocations: session.participants.map(p => ({
        participantId: p._id,
        amountAllocated: 50000
      })),
      allocationMethod: 'EQUAL'
    });
    
    // Verify debts created
    const debts = await Debt.find({ sourceId: expense._id });
    expect(debts).toHaveLength(3);  // 3 người nợ
    
    const totalDebt = debts.reduce((sum, d) => sum + d.amount, 0);
    expect(totalDebt).toBe(150000);
  });
});
```

---

Đã hoàn thành Bước 4: Thiết kế Financial Calculation Engine - trái tim của hệ thống.
