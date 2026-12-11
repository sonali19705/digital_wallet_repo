# Digital Wallet System

A full-stack digital wallet application designed to demonstrate reliable money transfers, transaction consistency, duplicate payment prevention and concurrent payment handling.

## Problem Statement

Build a digital wallet that allows users to add money, transfer money to other users, view their wallet balance and track transaction history.

The system must prevent duplicate payments, ensure that wallet balances never become negative and maintain correct balances when multiple payment requests occur simultaneously.

## Technology Stack

- Frontend: React.js, Vite, CSS
- Backend: Node.js, Express.js
- Database: SQLite
- ORM: Sequelize
- API Integration: Axios
- API Testing: Postman
- Version Control: Git and GitHub

## Core Features

Planned functionality for the working prototype:

- View wallet balance.
- Add money to a wallet.
- Transfer money between users.
- View transaction history.
- Prevent duplicate payments using idempotency keys.
- Prevent insufficient balance transactions.
- Maintain transaction consistency during concurrent requests.
- Record every successful money movement for traceability.

## System Architecture

React Frontend → REST APIs → Express Backend → Sequelize ORM → SQLite Database

The frontend communicates with the backend through REST APIs. The backend handles validation, business logic and database transactions.

## Database Design

### Users

- id — Primary key
- name
- email — Unique
- createdAt

### Wallets

- id — Primary key
- userId — Foreign key, unique
- balance — Stored as integer paise
- updatedAt

### Transactions

- id — Primary key
- senderWalletId — Foreign key, nullable for deposits
- receiverWalletId — Foreign key
- amount — Stored as integer paise
- type — Deposit or Transfer
- idempotencyKey — Unique
- createdAt

### Database Relationships

- One user has one wallet.
- One wallet can participate in multiple transactions as a sender or receiver.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users | Retrieve demo users |
| GET | /api/wallet/:userId | Retrieve wallet balance |
| POST | /api/wallet/deposit | Add money |
| POST | /api/wallet/transfer | Transfer money |
| GET | /api/wallet/:userId/history | Retrieve transaction history |

## Transaction Safety

### Atomic Transactions

Debit, credit and transaction recording are performed within a single database transaction. If any operation fails, all changes are rolled back.

### Idempotency

Each payment request contains a unique idempotency key. Repeated requests with the same key and payment details return the original result without executing the payment again. Reusing the same key with different details is rejected.

### Concurrency Handling

Conditional database updates prevent simultaneous payments from deducting more than the available balance. SQLite write transactions are serialized appropriately, with bounded retries for temporary database lock errors.

### Monetary Precision

Money is stored as integer paise instead of floating-point values to avoid rounding errors.

## Design Note: Scaling to 10 Million Users and 2,000 Payments per Second

1. **Horizontal Scaling:** Deploy multiple stateless Express backend instances behind a load balancer to distribute incoming requests and handle peak traffic.

2. **Scalable Database:** Replace SQLite with PostgreSQL, use connection pooling, appropriate indexes and database partitioning where necessary. Use read replicas for suitable non-critical read operations.

3. **Transaction Consistency and Concurrency:** Use ACID transactions, conditional balance updates and row-level locking to ensure atomic debit and credit operations. Acquire wallet locks in a consistent order to reduce deadlocks.

4. **Idempotent Payment Processing:** Store unique idempotency keys and payment results persistently in the database so that duplicate requests are processed only once, even across multiple backend instances.

5. **Financial Ledger and Reconciliation:** Maintain an immutable double-entry ledger to track every money movement. Perform regular reconciliation to verify wallet balances against ledger records.

6. **Asynchronous Processing and Reliability:** Use a message queue for notifications, reporting and other non-critical operations. Implement monitoring, structured logging, retry mechanisms, rate limiting and alerts without compromising transaction consistency.

## Local Setup

### Prerequisites

- Node.js
- npm
- Git

### Clone Repository

```bash
git clone https://github.com/sonali19705/digital_wallet_repo.git
cd digital_wallet_repo
```

### Backend Setup

```bash
cd backend
npm install
npm start
```

Backend URL: http://localhost:5000

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## Testing Scenarios

The following scenarios must be verified before submission:

- Successful money deposit.
- Successful money transfer.
- Insufficient balance rejection.
- Invalid or negative amount rejection.
- Duplicate payment request prevention.
- Idempotency key reuse with different payment details.
- Simultaneous payment requests.
- Transaction rollback on failure.
- Transaction history accuracy.

## Assumptions and Limitations

- This project is a local demonstration of core digital wallet functionality.
- Deposits simulate money received from a bank; no real payment gateway is integrated.
- Predefined demo users are used to prioritize the core payment functionality.
- Demo user selection is not production authentication.
- SQLite is used for the prototype because it requires minimal setup.
- The production scalability design is proposed architecture, not a load-tested implementation.

## Project Objective

The primary objective is to demonstrate reliable wallet operations, financial traceability, transaction consistency and practical backend system design within the given development time limit.