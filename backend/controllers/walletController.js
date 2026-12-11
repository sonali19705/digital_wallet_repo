const walletService = require("../services/walletService");

function parseId(value) {
  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    const error = new Error("Invalid user ID");
    error.status = 400;
    throw error;
  }

  return id;
}

function handleError(res, error) {
  if (!error.status) {
    console.error(error);
  }

  return res.status(error.status || 500).json({
    success: false,
    message: error.status
      ? error.message
      : "Internal server error"
  });
}

// Deposit
exports.deposit = async (req, res) => {
  try {
    const { userId, amount, idempotencyKey } = req.body;

    const result = await walletService.deposit(
      parseId(userId),
      amount,
      idempotencyKey
    );

    res.status(result.duplicate ? 200 : 201).json({
      success: true,
      ...result
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Transfer
exports.transfer = async (req, res) => {
  try {
    const {
      senderId,
      receiverId,
      amount,
      idempotencyKey
    } = req.body;

    const result = await walletService.transfer(
      parseId(senderId),
      parseId(receiverId),
      amount,
      idempotencyKey
    );

    res.status(result.duplicate ? 200 : 201).json({
      success: true,
      ...result
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Balance
exports.getBalance = async (req, res) => {
  try {
    const wallet = await walletService.getBalance(
      parseId(req.params.userId)
    );

    res.json({
      success: true,
      wallet
    });
  } catch (error) {
    handleError(res, error);
  }
};

// History
exports.getHistory = async (req, res) => {
  try {
    const transactions = await walletService.getHistory(
      parseId(req.params.userId)
    );

    res.json({
      success: true,
      transactions
    });
  } catch (error) {
    handleError(res, error);
  }
};