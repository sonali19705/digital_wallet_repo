const express = require("express");
const router = express.Router();

const walletController = require(
  "../controllers/walletController"
);

router.post("/deposit", walletController.deposit);

router.post("/transfer", walletController.transfer);

router.get(
  "/:userId/history",
  walletController.getHistory
);

router.get(
  "/:userId",
  walletController.getBalance
);

module.exports = router;