# Digital Wallet System

A full-stack digital wallet application that enables users to add money, transfer funds between wallets, check available balances and view transaction history.

The system focuses on reliable payment processing, transaction consistency, idempotency and concurrency handling.

## Features

- Add money to a wallet.
- Transfer money between users.
- View available wallet balance.
- View incoming and outgoing transaction history.
- Prevent duplicate payment processing.
- Prevent negative wallet balances.
- Handle concurrent payment requests.
- Persistent database storage.
- Responsive and user-friendly dashboard.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | SQLite |
| ORM | Sequelize |
| API Integration | Axios |
| Testing | Postman, Node.js Test Runner |
| Version Control | Git, GitHub |

## Project Structure

```text
digital_wallet_repo/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── walletController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Wallet.js
│   │   ├── Transaction.js
│   │   └── index.js
│   ├── routes/
│   │   └── walletRoutes.js
│   ├── services/
│   │   └── walletService.js
│   ├── tests/
│   │   └── wallet.test.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
├── .gitignore
├── AI_PROMPTS.md
└── README.md
```

## System Architecture

```text
React Frontend
       |
   REST APIs
       |
Express Routes
       |
  Controllers
       |
 Wallet Service
       |
 Sequelize ORM
       |
 SQLite Database
```

The backend follows a layered architecture that separates routing, request handling, business logic and database operations for better maintainability.

## Installation and Setup

### Prerequisites

- Node.js 22.12+ recommended
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sonali19705/digital_wallet_repo.git
cd digital_wallet_repo
```

### 2. Start the backend

```bash
cd backend
npm install
npm run dev
```

Backend: http://localhost:5000

The SQLite database and demo users are automatically initialized when the server starts.

### 3. Start the frontend

Open another terminal from the project root.

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Database Design

### User

Stores basic user information.

- id
- name
- email

### Wallet

Stores the available balance of each user.

- id
- userId
- balance

### Transaction

Stores deposit and transfer records.

- id
- senderWalletId
- receiverWalletId
- amount
- type
- idempotencyKey
- createdAt
- updatedAt

### Relationships

- One user has one wallet.
- One wallet can have multiple outgoing transactions.
- One wallet can have multiple incoming transactions.

Monetary values are stored as integer paise instead of floating-point numbers to avoid precision errors.

For example, ₹100 is stored as 10000 paise.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users | Get all demo users |
| GET | /api/wallet/:userId | Get wallet balance |
| POST | /api/wallet/deposit | Add money |
| POST | /api/wallet/transfer | Transfer money |
| GET | /api/wallet/:userId/history | Get transaction history |

### Deposit Request

```json
{
  "userId": 1,
  "amount": 100000,
  "idempotencyKey": "deposit-001"
}
```

### Transfer Request

```json
{
  "senderId": 1,
  "receiverId": 2,
  "amount": 30000,
  "idempotencyKey": "transfer-001"
}
```

All API amounts are expressed in paise.

## Core Implementation

### 1. Atomic Transactions

The sender's balance deduction, receiver's balance update and transaction record creation are performed within a single database transaction.

If any operation fails, the complete transaction is rolled back, preventing partial payments and inconsistent balances.

### 2. Idempotency

Every payment request contains a unique idempotency key.

The database enforces uniqueness on this key. If the same request is received multiple times, the existing transaction is returned without processing the payment again.

Reusing an idempotency key with different payment details is rejected.

### 3. Concurrency Handling

SQLite IMMEDIATE transactions are used to serialize competing write operations.

A conditional database update ensures that money is deducted only when sufficient balance is available.

Temporary database contention is handled using bounded retries.

### 4. Negative Balance Prevention

The backend validates that transaction amounts are positive integers.

Transfers are rejected when the sender has insufficient funds, ensuring that concurrent payments cannot overspend the available balance through the wallet APIs.

### 5. Data Persistence

Wallet balances and transaction records are stored in SQLite and remain available after application restarts.

## Testing

The application includes automated integration tests for the following scenarios:

| Test Case | Expected Behaviour |
|---|---|
| Deposit money | Balance increases correctly |
| Duplicate deposit | Processed only once |
| Transfer money | Both wallet balances update correctly |
| Duplicate transfer | No repeated deduction |
| Insufficient balance | Transaction rejected |
| Negative amount | Invalid request rejected |
| Concurrent payments | Overspending prevented |
| Concurrent duplicate requests | Only one transaction processed |
| Transaction history | Transaction records retrieved |

### Run Automated Tests

Keep the backend server running and execute the following command inside the backend directory:

```bash
npm test
```

The integration tests use the demo database and modify existing wallet balances.

## Scalability Design

### Supporting 10 Million Users and 2,000 Payments per Second

The following architectural improvements are proposed for a production-scale system:

1. **Horizontal Scaling:** Deploy multiple stateless backend instances behind a load balancer to distribute incoming requests and improve availability.

2. **Database Optimization:** Replace SQLite with PostgreSQL, implement connection pooling, database indexing and transaction history partitioning. Use read replicas for suitable read operations.

3. **Transaction Consistency:** Use ACID transactions, row-level locking in a consistent order and atomic conditional balance updates to ensure safe concurrent payment processing.

4. **Distributed Idempotency:** Maintain persistent unique idempotency keys in the database to prevent duplicate payments across multiple application instances.

5. **Financial Ledger:** Introduce an immutable double-entry ledger, audit trails and reconciliation mechanisms to maintain financial accuracy and transaction traceability.

6. **Asynchronous Processing and Monitoring:** Use message queues for non-critical operations such as notifications. Implement centralized logging, performance monitoring and load testing to identify bottlenecks and validate throughput.

## Design Decisions

- SQLite was selected for lightweight setup and local development.
- Sequelize simplifies database operations and transaction management.
- Integer-based monetary storage avoids floating-point precision issues.
- A layered backend architecture separates business logic from request handling.
- Demo user selection allows direct demonstration of core wallet functionality without additional authentication complexity.

## Current Limitations

- The application uses simulated deposits rather than real payment gateways.
- User authentication and authorization are outside the current implementation scope.
- SQLite has limited concurrent write throughput.
- Frontend idempotency retry keys are maintained during the current page session.
- Production-scale throughput has not been benchmarked.

## Future Enhancements

- User authentication and authorization.
- Payment gateway integration.
- PostgreSQL migration.
- Double-entry financial ledger.
- Transaction filtering and pagination.
- Centralized monitoring and audit logging.

## AI Assistance

ChatGPT was used for technical guidance, code generation and implementation assistance, including transaction safety, concurrency handling and testing.

Selected development prompts are documented in [AI_PROMPTS.md](./AI_PROMPTS.md).

## Author

**Sonali Kale**

GitHub: [sonali19705](https://github.com/sonali19705)