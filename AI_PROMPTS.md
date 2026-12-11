# AI Development Prompts

**AI Tool:** ChatGPT

The following are selected, consolidated prompts from the development of the Digital Wallet System.

## 1. Project Architecture

Suggest a suitable project architecture using React.js, Node.js, Express.js, SQLite and Sequelize for a digital wallet application. Follow a modular backend structure with separate models, controllers, routes and services.

## 2. Database Design

Design a relational database schema for users, wallets and transactions. Define appropriate relationships, constraints and unique idempotency keys. Store monetary amounts as integer paise to avoid floating-point precision issues.

## 3. Atomic Payment Processing

Implement deposit and wallet-to-wallet transfer functionality using Sequelize transactions. Ensure that sender deduction, receiver credit and transaction record creation are executed atomically, with rollback if any operation fails.

## 4. Idempotency and Concurrency

Implement idempotency handling to prevent duplicate payment processing. Use SQLite IMMEDIATE transactions and conditional balance updates to handle simultaneous payment requests without allowing negative wallet balances. Include retry handling for temporary database contention.

## 5. API Integration

Integrate wallet REST APIs with React using Axios. Support demo user selection, balance retrieval, deposits, transfers and transaction history. Preserve the same idempotency key when retrying a payment after an uncertain network failure.

## 6. UI Customization

Improve the wallet dashboard using a modern green and white colour scheme, responsive layouts, balance cards, transaction tables and appropriate success and error messages. Maintain separate global and application-specific CSS files.

## 7. Testing and Validation

Generate API test cases and automated integration tests using the Node.js built-in test runner to validate:

- Successful deposits and transfers.
- Duplicate payment prevention.
- Insufficient balance rejection.
- Invalid transaction amounts.
- Concurrent payment requests.
- Concurrent duplicate requests.
- Transaction history retrieval.

## 8. Scalability Design

Suggest six architectural improvements required to support 10 million users and 2,000 payments per second. Consider horizontal scaling, PostgreSQL, database locking, distributed idempotency, financial ledgers, asynchronous processing and performance monitoring.

## AI Usage

AI assistance was used for technical guidance, implementation code, design decisions and test case generation. The suggested solutions were integrated into the local project and evaluated through API testing and development.

The prompts documented above are consolidated summaries of the development interactions, not verbatim conversation transcripts.