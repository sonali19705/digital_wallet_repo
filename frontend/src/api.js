import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getUsers = () => api.get("/users");

export const getBalance = (userId) =>
  api.get(`/wallet/${userId}`);

export const getHistory = (userId) =>
  api.get(`/wallet/${userId}/history`);

export const depositMoney = (data) =>
  api.post("/wallet/deposit", data);

export const transferMoney = (data) =>
  api.post("/wallet/transfer", data);