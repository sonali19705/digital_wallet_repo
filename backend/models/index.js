const sequelize = require("../config/database");
const User = require("./User");
const Wallet = require("./Wallet");
const Transaction = require("./Transaction");

User.hasOne(Wallet, {
  foreignKey: "userId"
});

Wallet.belongsTo(User, {
  foreignKey: "userId"
});

Wallet.hasMany(Transaction, {
  foreignKey: "senderWalletId",
  as: "sentTransactions"
});

Wallet.hasMany(Transaction, {
  foreignKey: "receiverWalletId",
  as: "receivedTransactions"
});

Transaction.belongsTo(Wallet, {
  foreignKey: "senderWalletId",
  as: "sender"
});

Transaction.belongsTo(Wallet, {
  foreignKey: "receiverWalletId",
  as: "receiver"
});

module.exports = {
  sequelize,
  User,
  Wallet,
  Transaction
};