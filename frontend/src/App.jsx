import { useEffect, useState, useRef } from "react";
import {
  getUsers,
  getBalance,
  getHistory,
  depositMoney,
  transferMoney,
} from "./api";

import "./App.css";

function formatMoney(amount) {
  return `₹${(amount / 100).toFixed(2)}`;
}

function toPaise(value) {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    throw new Error("Enter a valid amount with up to 2 decimals");
  }

  const [whole, decimal = ""] = value.split(".");
  const amount =
    Number(whole) * 100 +
    Number(decimal.padEnd(2, "0"));

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error("Enter a valid positive amount");
  }

  return amount;
}

function App() {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState("");
  const [wallet, setWallet] = useState(null);
  const [history, setHistory] = useState([]);

  const [depositAmount, setDepositAmount] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [receiverId, setReceiverId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const pendingRequest = useRef(null);
  const submitting = useRef(false);

  // Load demo users
  useEffect(() => {
    getUsers()
      .then((res) => {
        setUsers(res.data);

        if (res.data.length > 0) {
          setUserId(String(res.data[0].id));
        }
      })
      .catch(() => {
        setError("Unable to connect to backend");
      });
  }, []);

  // Load balance and history
  async function loadWallet(id) {
    const [balanceRes, historyRes] = await Promise.all([
      getBalance(id),
      getHistory(id),
    ]);

    setWallet(balanceRes.data.wallet);
    setHistory(historyRes.data.transactions);
  }

  useEffect(() => {
    if (!userId) return;

    let active = true;

    setWallet(null);
    setHistory([]);
    setReceiverId("");
    setRefreshing(true);

    Promise.all([
      getBalance(userId),
      getHistory(userId),
    ])
      .then(([balanceRes, historyRes]) => {
        if (!active) return;

        setWallet(balanceRes.data.wallet);
        setHistory(historyRes.data.transactions);
      })
      .catch(() => {
        if (active) setError("Unable to load wallet");
      })
      .finally(() => {
        if (active) setRefreshing(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  // Preserve the same key when retrying a failed request
  function getRequestKey(type, data) {
    const signature = JSON.stringify({ type, ...data });

    if (pendingRequest.current) {
      if (pendingRequest.current.signature !== signature) {
        throw new Error(
          "Retry the previous payment with the same details first"
        );
      }

      return pendingRequest.current.key;
    }

    const key = crypto.randomUUID();

    pendingRequest.current = { signature, key };

    return key;
  }

  async function submitPayment(type, data) {
    if (submitting.current) return;

    submitting.current = true;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const idempotencyKey = getRequestKey(type, data);

      const payload = {
        ...data,
        idempotencyKey,
      };

      const res =
        type === "deposit"
          ? await depositMoney(payload)
          : await transferMoney(payload);

      pendingRequest.current = null;

      setMessage(res.data.message);

      if (type === "deposit") {
        setDepositAmount("");
      } else {
        setTransferAmount("");
        setReceiverId("");
      }

      try {
        await loadWallet(userId);
      } catch {
        setError("Payment succeeded. Refresh to view balance.");
      }
    } catch (err) {
      const status = err.response?.status;

      // Clear key after a definite client-side rejection.
      // Preserve it for network errors or server failures.
      if (status >= 400 && status < 500) {
        pendingRequest.current = null;
      }

      setError(
        err.response?.data?.message ||
          err.message ||
          "Payment failed"
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  function handleDeposit(e) {
    e.preventDefault();

    try {
      submitPayment("deposit", {
        userId: Number(userId),
        amount: toPaise(depositAmount),
      });
    } catch (err) {
      setError(err.message);
    }
  }

  function handleTransfer(e) {
    e.preventDefault();

    try {
      if (!receiverId) {
        throw new Error("Select a receiver");
      }

      submitPayment("transfer", {
        senderId: Number(userId),
        receiverId: Number(receiverId),
        amount: toPaise(transferAmount),
      });
    } catch (err) {
      setError(err.message);
    }
  }

  function getWalletOwner(walletId) {
    return (
      users.find((user) => user.Wallet?.id === walletId)
        ?.name || `Wallet ${walletId}`
    );
  }

  return (
    <div className="container">
      <header>
        <div>
          <h1>Digital Wallet</h1>
          <p>Simple and reliable money transfers</p>
        </div>

        <div className="user-selector">
          <label>Demo User</label>

          <select
            value={userId}
            disabled={loading || !!pendingRequest.current}
            onChange={(e) => {
              setMessage("");
              setError("");
              setUserId(e.target.value);
            }}
          >
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {message && (
        <div className="alert success">{message}</div>
      )}

      {error && (
        <div className="alert error">{error}</div>
      )}

      <section className="balance-card">
        <p>Available Balance</p>

        <h2>
          {refreshing || !wallet
            ? "Loading..."
            : formatMoney(wallet.balance)}
        </h2>

        <span>
          {users.find((u) => u.id === Number(userId))?.name}
          {" · Demo Wallet"}
        </span>
      </section>

      <div className="actions">
        <section className="card">
          <h2>Add Money</h2>

          <form onSubmit={handleDeposit}>
            <label>Amount (₹)</label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount"
              value={depositAmount}
              onChange={(e) =>
                setDepositAmount(e.target.value)
              }
              required
            />

            <button
              disabled={loading || refreshing || !wallet}
            >
              {loading ? "Processing..." : "Add Money"}
            </button>
          </form>
        </section>

        <section className="card">
          <h2>Send Money</h2>

          <form onSubmit={handleTransfer}>
            <label>Receiver</label>

            <select
              value={receiverId}
              onChange={(e) =>
                setReceiverId(e.target.value)
              }
              required
            >
              <option value="">Select user</option>

              {users
                .filter((u) => u.id !== Number(userId))
                .map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
            </select>

            <label>Amount (₹)</label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter amount"
              value={transferAmount}
              onChange={(e) =>
                setTransferAmount(e.target.value)
              }
              required
            />

            <button
              disabled={loading || refreshing || !wallet}
            >
              {loading ? "Processing..." : "Send Money"}
            </button>
          </form>
        </section>
      </div>

      <section className="card history">
        <h2>Transaction History</h2>

        {history.length === 0 ? (
          <p className="empty">No transactions yet.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {history.map((tx) => {
                  const outgoing =
                    tx.senderWalletId === wallet?.id;

                  const description =
                    tx.type === "DEPOSIT"
                      ? "Money added"
                      : outgoing
                      ? `Sent to ${getWalletOwner(
                          tx.receiverWalletId
                        )}`
                      : `Received from ${getWalletOwner(
                          tx.senderWalletId
                        )}`;

                  return (
                    <tr key={tx.id}>
                      <td>#{tx.id}</td>
                      <td>{description}</td>

                      <td
                        className={
                          outgoing ? "debit" : "credit"
                        }
                      >
                        {outgoing ? "-" : "+"}
                        {formatMoney(tx.amount)}
                      </td>

                      <td>
                        {new Date(
                          tx.createdAt
                        ).toLocaleString()}
                      </td>

                      <td>
                        <span className="status">
                          Success
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer>
        Digital Wallet · Simulated transactions only
      </footer>
    </div>
  );
}

export default App;