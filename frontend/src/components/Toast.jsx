import { useState, useEffect } from "react";

let toastFn = null;

export function showToast(message, type = "info") {
  if (toastFn) toastFn(message, type);
}

export default function Toast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    toastFn = (message, type) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3000);
    };
    return () => { toastFn = null; };
  }, []);

  const colors = {
    success: "#28a745",
    error: "#dc3545",
    info: "#007bff",
  };

  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999 }}>
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            background: colors[t.type] || colors.info,
            color: "#fff",
            padding: "10px 20px",
            borderRadius: 5,
            marginBottom: 10,
            boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
          }}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}