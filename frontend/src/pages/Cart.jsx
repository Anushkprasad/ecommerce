import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCart = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const res = await api.get(`/cart/${userId}`);

      if (res.data && res.data.items) {
        setCart(res.data);
      } else {
        setCart({ items: [] });
      }
    } catch (error) {
      console.error("Error loading cart:", error);
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();

    const handleCartUpdate = () => {
      loadCart();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, []);

  const removeItem = async (productId) => {
    try {
      await api.post("/cart/remove", {
        userId,
        productId,
      });

      loadCart();
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Error removing item:", error);
      alert("Failed to remove item");
    }
  };

  const updateQty = async (productId, quantity) => {
    if (quantity < 1) {
      removeItem(productId);
      return;
    }

    try {
      await api.post("/cart/update", {
        userId,
        productId,
        quantity,
      });

      loadCart();
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Error updating quantity:", error);
      alert("Failed to update quantity");
    }
  };

  if (!userId) {
    return (
      <div
        style={{
          minHeight: "80vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <h2
          style={{
            fontSize: "28px",
            color: "#111827",
          }}
        >
          Please login first
        </h2>

        <button
          onClick={() => navigate("/login")}
          style={{
            backgroundColor: "#2563eb",
            color: "#ffffff",
            border: "none",
            padding: "12px 24px",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: "80vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "22px",
          fontWeight: "600",
        }}
      >
        Loading...
      </div>
    );
  }

  const total = cart.items.reduce((sum, item) => {
    return sum + item.productId.price * item.quantity;
  }, 0);

  return (
    <div
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "40px 20px",
      }}
    >
      <h1
        style={{
          fontSize: "42px",
          fontWeight: "700",
          marginBottom: "35px",
          color: "#111827",
        }}
      >
        Your Cart
      </h1>

      {cart.items.length === 0 ? (
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "50px 20px",
            textAlign: "center",
          }}
        >
          <h2
            style={{
              fontSize: "28px",
              color: "#111827",
              marginBottom: "10px",
            }}
          >
            Your cart is empty
          </h2>

          <p
            style={{
              color: "#6b7280",
              marginBottom: "25px",
              fontSize: "16px",
            }}
          >
            Add some products to continue shopping
          </p>

          <button
            onClick={() => navigate("/")}
            style={{
              backgroundColor: "#2563eb",
              color: "#ffffff",
              border: "none",
              padding: "14px 24px",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            {cart.items.map((item) => (
              <div
                key={item.productId._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "20px",
                  backgroundColor: "#ffffff",
                  flexWrap: "wrap",
                  gap: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "20px",
                    flex: "1",
                    minWidth: "250px",
                  }}
                >
                  <img
                    src={item.productId.image}
                    alt={item.productId.title}
                    style={{
                      width: "90px",
                      height: "90px",
                      objectFit: "contain",
                      borderRadius: "8px",
                      backgroundColor: "#f9fafb",
                      padding: "10px",
                    }}
                  />

                  <div>
                    <h2
                      style={{
                        fontSize: "20px",
                        fontWeight: "700",
                        color: "#111827",
                        marginBottom: "8px",
                      }}
                    >
                      {item.productId.title}
                    </h2>

                    <p
                      style={{
                        fontSize: "16px",
                        color: "#6b7280",
                        marginBottom: "8px",
                      }}
                    >
                      ${item.productId.price.toFixed(2)}
                    </p>

                    <button
                      onClick={() => removeItem(item.productId._id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#dc2626",
                        fontSize: "15px",
                        fontWeight: "600",
                        cursor: "pointer",
                        padding: "0",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <button
                    onClick={() =>
                      updateQty(
                        item.productId._id,
                        item.quantity - 1
                      )
                    }
                    style={{
                      width: "38px",
                      height: "38px",
                      border: "none",
                      borderRadius: "8px",
                      backgroundColor: "#e5e7eb",
                      cursor: "pointer",
                      fontSize: "18px",
                      fontWeight: "700",
                    }}
                  >
                    -
                  </button>

                  <span
                    style={{
                      fontSize: "18px",
                      fontWeight: "600",
                      minWidth: "20px",
                      textAlign: "center",
                    }}
                  >
                    {item.quantity}
                  </span>

                  <button
                    onClick={() =>
                      updateQty(
                        item.productId._id,
                        item.quantity + 1
                      )
                    }
                    style={{
                      width: "38px",
                      height: "38px",
                      border: "none",
                      borderRadius: "8px",
                      backgroundColor: "#e5e7eb",
                      cursor: "pointer",
                      fontSize: "18px",
                      fontWeight: "700",
                    }}
                  >
                    +
                  </button>
                </div>

                <div
                  style={{
                    minWidth: "120px",
                    textAlign: "right",
                  }}
                >
                  <p
                    style={{
                      fontSize: "20px",
                      fontWeight: "700",
                      color: "#111827",
                    }}
                  >
                    $
                    {(
                      item.productId.price * item.quantity
                    ).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: "30px",
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "25px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h2
                style={{
                  fontSize: "28px",
                  fontWeight: "700",
                  color: "#111827",
                }}
              >
                Total
              </h2>

              <h2
                style={{
                  fontSize: "30px",
                  fontWeight: "700",
                  color: "#111827",
                }}
              >
                ${total.toFixed(2)}
              </h2>
            </div>

            <button
              onClick={() => navigate("/checkout-address")}
              style={{
                width: "100%",
                backgroundColor: "#2563eb",
                color: "#ffffff",
                border: "none",
                padding: "16px",
                borderRadius: "8px",
                fontSize: "18px",
                fontWeight: "600",
                cursor: "pointer",
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}