export function Notification({ notification }) {
  if (!notification) return null;
  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 1000,
      background: notification.type === "error" ? "#2a0808" : "#0a1a08",
      border: `1px solid ${notification.type === "error" ? "#C96E6E" : "#6EC96E"}`,
      color: notification.type === "error" ? "#C96E6E" : "#9EC96E",
      padding: "12px 20px", borderRadius: 8, fontSize: 13,
    }}>
      {notification.msg}
    </div>
  );
}