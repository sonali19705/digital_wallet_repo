const {
  sequelize,
  Wallet,
  Transaction
} = require("../models");

const {
  Op,
  Transaction: DBTransaction
} = require("sequelize");

function fail(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

// Retry complete transactions when SQLite is busy
async function atomicOperation(callback) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await sequelize.transaction(
        { type: DBTransaction.TYPES.IMMEDIATE },
        callback
      );
    } catch (error) {
      const code = error.original?.code || error.parent?.code;

      if (code !== "SQLITE_BUSY") {
        throw error;
      }

      if (attempt === 4) {
        fail("Database busy. Retry the same request.", 503);
      }

      await new Promise(resolve =>
        setTimeout(resolve, 50 * (attempt + 1))
      );
    }
  }
}

// Validate payment details
function validatePayment(amount, idempotencyKey) {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    fail("Amount must be a positive integer in paise");
  }

  if (
    typeof idempotencyKey !== "string" ||
    !idempotencyKey.trim() ||
    idempotencyKey.length > 128
  ) {
    fail("Valid idempotency key is required");
  }
}

// Check whether the request was already processed
async function checkDuplicate(data, transaction) {
  const existing = await Transaction.findOne({
    where: {
      idempotencyKey: data.idempotencyKey
    },
    transaction
  });

  if (!existing) return null;

  if (
    existing.amount !== data.amount ||
    existing.type !== data.type ||
    existing.senderWalletId !== data.senderWalletId ||
    existing.receiverWalletId !== data.receiverWalletId
  ) {
    fail("Idempotency key already used for another payment", 409);
  }

  return {
    message: "Payment already processed",
    duplicate: true,
    transaction: existing
  };
}

// Deposit money
async function deposit(userId, amount, idempotencyKey) {
  validatePayment(amount, idempotencyKey);

  return atomicOperation(async (t) => {
    const wallet = await Wallet.findOne({
      where: { userId },
      transaction: t
    });

    if (!wallet) fail("Wallet not found", 404);

    const data = {
      senderWalletId: null,
      receiverWalletId: wallet.id,
      amount,
      type: "DEPOSIT",
      idempotencyKey
    };

    const duplicate = await checkDuplicate(data, t);

    if (duplicate) return duplicate;

    if (!Number.isSafeInteger(wallet.balance + amount)) {
      fail("Balance limit exceeded");
    }

    await wallet.increment("balance", {
      by: amount,
      transaction: t
    });

    const record = await Transaction.create(data, {
      transaction: t
    });

    return {
      message: "Money added successfully",
      duplicate: false,
      transaction: record
    };
  });
}

// Transfer money
async function transfer(
  senderId,
  receiverId,
  amount,
  idempotencyKey
) {
  validatePayment(amount, idempotencyKey);

  if (senderId === receiverId) {
    fail("Cannot transfer money to yourself");
  }

  return atomicOperation(async (t) => {
    const sender = await Wallet.findOne({
      where: { userId: senderId },
      transaction: t
    });

    const receiver = await Wallet.findOne({
      where: { userId: receiverId },
      transaction: t
    });

    if (!sender || !receiver) {
      fail("Sender or receiver wallet not found", 404);
    }

    const data = {
      senderWalletId: sender.id,
      receiverWalletId: receiver.id,
      amount,
      type: "TRANSFER",
      idempotencyKey
    };

    const duplicate = await checkDuplicate(data, t);

    if (duplicate) return duplicate;

    if (!Number.isSafeInteger(receiver.balance + amount)) {
      fail("Receiver balance limit exceeded");
    }

    // Atomic conditional debit
    const [updated] = await Wallet.update(
      {
        balance: sequelize.literal(`balance - ${amount}`)
      },
      {
        where: {
          id: sender.id,
          balance: {
            [Op.gte]: amount
          }
        },
        transaction: t
      }
    );

    if (updated === 0) {
      fail("Insufficient balance", 409);
    }

    // Credit receiver
    await receiver.increment("balance", {
      by: amount,
      transaction: t
    });

    // Record money movement
    const record = await Transaction.create(data, {
      transaction: t
    });

    return {
      message: "Money transferred successfully",
      duplicate: false,
      transaction: record
    };
  });
}

// Get wallet balance
async function getBalance(userId) {
  const wallet = await Wallet.findOne({
    where: { userId }
  });

  if (!wallet) fail("Wallet not found", 404);

  return wallet;
}

// Get transaction history
async function getHistory(userId) {
  const wallet = await getBalance(userId);

  return Transaction.findAll({
    where: {
      [Op.or]: [
        { senderWalletId: wallet.id },
        { receiverWalletId: wallet.id }
      ]
    },
    order: [["createdAt", "DESC"], ["id", "DESC"]]
  });
}

module.exports = {
  deposit,
  transfer,
  getBalance,
  getHistory
};