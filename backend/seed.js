const { User, Wallet } = require("./models");

async function seedUsers() {
  const users = [
    { name: "Alice", email: "alice@example.com" },
    { name: "Bob", email: "bob@example.com" },
    { name: "Charlie", email: "charlie@example.com" }
  ];

  for (const data of users) {
    const [user] = await User.findOrCreate({
      where: { email: data.email },
      defaults: data
    });

    await Wallet.findOrCreate({
      where: { userId: user.id },
      defaults: {
        balance: 0
      }
    });
  }

  console.log("Demo users ready");
}

module.exports = seedUsers;