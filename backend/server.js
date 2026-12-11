const express = require("express");
const cors = require("cors");
const walletRoutes = require("./routes/walletRoutes");
require("dotenv").config();

const { sequelize, User, Wallet } = require("./models");
const seedUsers = require("./seed");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/wallet", walletRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Digital Wallet API is running"
  });
});

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.findAll({
      include: Wallet
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users"
    });
  }
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("Database connected");

    await sequelize.sync();
    await seedUsers();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Startup error:", error);
    process.exit(1);
  }
}

startServer();