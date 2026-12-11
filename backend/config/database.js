const { Sequelize } = require("sequelize");
const path = require("path");

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "../wallet.sqlite"),
  logging: false,
  retry: {
    max: 5,
    match: [/SQLITE_BUSY/]
  }
});

module.exports = sequelize;