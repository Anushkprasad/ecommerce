import { useParams } from "react-router-dom";

export default function OrderSuccess() {
  const { id } = useParams();

  const goHome = () => {
    window.location.href = "/";
  };

  return (
    <div
      style={{
        minHeight: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f3f4f6",
        padding: "20px",
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
          textAlign: "center",
          maxWidth: "550px",
          width: "100%",
        }}
      >
        <div
          style={{
            width: "70px",
            height: "70px",
            borderRadius: "50%",
            backgroundColor: "#dcfce7",
            color: "#16a34a",
            fontSize: "36px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            margin: "0 auto 20px",
            fontWeight: "bold",
          }}
        >
          ✓
        </div>

        <h1
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: "#16a34a",
            marginBottom: "15px",
          }}
        >
          Order Placed Successfully
        </h1>

        <p
          style={{
            fontSize: "16px",
            color: "#6b7280",
            marginBottom: "10px",
          }}
        >
          Thank you for shopping with us.
        </p>

        <p
          style={{
            fontSize: "16px",
            color: "#111827",
            marginBottom: "8px",
          }}
        >
          Your Order ID:
        </p>

        <div
          style={{
            backgroundColor: "#f3f4f6",
            padding: "12px",
            borderRadius: "8px",
            fontSize: "15px",
            fontWeight: "600",
            color: "#111827",
            wordBreak: "break-all",
            marginBottom: "30px",
          }}
        >
          {id}
        </div>

        <button
          onClick={goHome}
          style={{
            backgroundColor: "#2563eb",
            color: "#ffffff",
            border: "none",
            padding: "12px 28px",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "600",
          }}
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}