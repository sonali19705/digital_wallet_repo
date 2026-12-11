const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Transaction = sequelize.define("Transaction", {
  senderWalletId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  receiverWalletId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  type: {
    type: DataTypes.ENUM("DEPOSIT", "TRANSFER"),
    allowNull: false
  },
  idempotencyKey: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  }
});

module.exports = Transaction;