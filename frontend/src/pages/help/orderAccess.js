import api from "../../api/axios";

export function receipts() {
  const saved = JSON.parse(localStorage.getItem("guestReceipts") || "[]");
  return saved.filter(value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value)).slice(0,20);
}

export function loadOrders(guest,signal) {
  if (!guest) return api.get("/orders/my",{signal});
  const tokens = receipts();
  return tokens.length ? api.post("/orders/guest-status",{tokens},{signal}) : {data:[]};
}
