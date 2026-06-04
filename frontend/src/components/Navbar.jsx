import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../api/axios";

export default function Navbar() {
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);
  const [userId, setUserId] = useState(localStorage.getItem("userId"));

  useEffect(() => {
    const loadCart = async () => {
      if (!userId) {
        setCartCount(0);
        return;
      }

      try {
        const res = await api.get(`/cart/${userId}`);

        const total = res.data.items.reduce(
          (sum, item) => sum + item.quantity,
          0
        );

        setCartCount(total);
      } catch (error) {
        console.error("Error loading cart:", error);
      }
    };

    loadCart();

    window.addEventListener("cartUpdated", loadCart);

    return () => {
      window.removeEventListener("cartUpdated", loadCart);
    };
  }, [userId]);

  useEffect(() => {
    const handleAuthChanged = () => {
      setUserId(localStorage.getItem("userId"));
    };

    window.addEventListener("authChanged", handleAuthChanged);
    window.addEventListener("storage", handleAuthChanged);

    return () => {
      window.removeEventListener("authChanged", handleAuthChanged);
      window.removeEventListener("storage", handleAuthChanged);
    };
  }, []);

  const logout = () => {
    localStorage.clear();
    setUserId(null);
    setCartCount(0);
    window.dispatchEvent(new Event("authChanged"));
    navigate("/login");
  };

  return (
    <nav
      style={{
        width: "100%",
        boxSizing: "border-box",
        backgroundColor: "#000000",
        padding: "18px 28px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}
    >
      <Link
        to="/"
        style={{
          textDecoration: "none",
          fontSize: "20px",
          fontWeight: "700",
          color: "#ffffff"
        }}
      >
        Anushka Store
      </Link>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "20px"
        }}
      >
        <Link
          to="/cart"
          style={{
            position: "relative",
            textDecoration: "none",
            fontSize: "22px",
            color: "#ffffff"
          }}
        >
          🛒
          {cartCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-8px",
                right: "-10px",
                backgroundColor: "#dc2626",
                color: "#ffffff",
                borderRadius: "50%",
                minWidth: "18px",
                height: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "10px",
                fontWeight: "600"
              }}
            >
              {cartCount}
            </span>
          )}
        </Link>

        {userId && (
          <Link
            to="/history"
            style={{
              textDecoration: "none",
              color: "#ffffff",
              fontSize: "16px",
              fontWeight: "500"
            }}
          >
            History
          </Link>
        )}

        {!userId ? (
          <>
            <Link
              to="/login"
              style={{
                textDecoration: "none",
                color: "#ffffff",
                fontSize: "16px",
                fontWeight: "500"
              }}
            >
              Login
            </Link>

            <Link
              to="/signup"
              style={{
                textDecoration: "none",
                color: "#ffffff",
                fontSize: "16px",
                fontWeight: "500"
              }}
            >
              Signup
            </Link>
          </>
        ) : (
          <button
            onClick={logout}
            style={{
              backgroundColor: "#ef4444",
              color: "#ffffff",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500"
            }}
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}