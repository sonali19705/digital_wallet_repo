const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");

const BASE_URL = "http://localhost:5000/api";

async function request(path, data) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: data ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json"
    },
    body: data ? JSON.stringify(data) : undefined
  });

  return {
    status: response.status,
    body: await response.json()
  };
}

async function balance(userId) {
  const res = await request(`/wallet/${userId}`);
  assert.equal(res.status, 200);
  return res.body.wallet.balance;
}

test("Deposit increases balance correctly", async () => {
  const before = await balance(1);

  const res = await request("/wallet/deposit", {
    userId: 1,
    amount: 100000,
    idempotencyKey: randomUUID()
  });

  assert.equal(res.status, 201);
  assert.equal(await balance(1), before + 100000);
});

test("Duplicate deposit is executed only once", async () => {
  const before = await balance(1);

  const data = {
    userId: 1,
    amount: 10000,
    idempotencyKey: randomUUID()
  };

  const first = await request("/wallet/deposit", data);
  const second = await request("/wallet/deposit", data);

  assert.equal(first.status, 201);
  assert.equal(second.status, 200);
  assert.equal(second.body.duplicate, true);
  assert.equal(await balance(1), before + 10000);
});

test("Transfer updates both wallets correctly", async () => {
  const senderBefore = await balance(1);
  const receiverBefore = await balance(2);

  const res = await request("/wallet/transfer", {
    senderId: 1,
    receiverId: 2,
    amount: 10000,
    idempotencyKey: randomUUID()
  });

  assert.equal(res.status, 201);
  assert.equal(await balance(1), senderBefore - 10000);
  assert.equal(await balance(2), receiverBefore + 10000);
});

test("Duplicate transfer does not deduct twice", async () => {
  const senderBefore = await balance(1);
  const receiverBefore = await balance(2);

  const data = {
    senderId: 1,
    receiverId: 2,
    amount: 5000,
    idempotencyKey: randomUUID()
  };

  const first = await request("/wallet/transfer", data);
  const second = await request("/wallet/transfer", data);

  assert.equal(first.status, 201);
  assert.equal(second.status, 200);
  assert.equal(second.body.duplicate, true);

  assert.equal(await balance(1), senderBefore - 5000);
  assert.equal(await balance(2), receiverBefore + 5000);
});

test("Insufficient balance prevents payment", async () => {
  const before = await balance(1);
  const receiverBefore = await balance(2);

  const res = await request("/wallet/transfer", {
    senderId: 1,
    receiverId: 2,
    amount: before + 10000,
    idempotencyKey: randomUUID()
  });

  assert.equal(res.status, 409);
  assert.equal(await balance(1), before);
  assert.equal(await balance(2), receiverBefore);
});

test("Negative amount is rejected", async () => {
  const before = await balance(1);

  const res = await request("/wallet/deposit", {
    userId: 1,
    amount: -5000,
    idempotencyKey: randomUUID()
  });

  assert.equal(res.status, 400);
  assert.equal(await balance(1), before);
});

test("Concurrent payments prevent overspending", async () => {
  const senderBefore = await balance(1);
  const receiverBefore = await balance(2);

  assert.ok(senderBefore > 0);

  const amount = Math.floor(senderBefore / 2) + 1;

  const results = await Promise.all(
    [1, 2].map(() =>
      request("/wallet/transfer", {
        senderId: 1,
        receiverId: 2,
        amount,
        idempotencyKey: randomUUID()
      })
    )
  );

  const successes = results.filter(r => r.status === 201);
  const failures = results.filter(r => r.status === 409);

  assert.equal(successes.length, 1);
  assert.equal(failures.length, 1);

  const senderAfter = await balance(1);
  const receiverAfter = await balance(2);

  assert.ok(senderAfter >= 0);

  assert.equal(senderAfter, senderBefore - amount);
  assert.equal(receiverAfter, receiverBefore + amount);

  assert.equal(
    senderBefore + receiverBefore,
    senderAfter + receiverAfter
  );
});

test("Concurrent duplicate requests execute only once", async () => {
  const before = await balance(1);

  const data = {
    userId: 1,
    amount: 5000,
    idempotencyKey: randomUUID()
  };

  const results = await Promise.all([
    request("/wallet/deposit", data),
    request("/wallet/deposit", data)
  ]);

  assert.equal(
    results.filter(r => r.status === 201).length,
    1
  );

  assert.equal(
    results.filter(r => r.status === 200).length,
    1
  );

  assert.equal(await balance(1), before + 5000);
});

test("Transaction history is available", async () => {
  const res = await request("/wallet/1/history");

  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.transactions));
  assert.ok(res.body.transactions.length > 0);
});