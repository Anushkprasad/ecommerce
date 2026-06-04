import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Checkout() {
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    const loadCheckoutData = async () => {
      if (!userId) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);

        // Load Addresses
        const addressRes = await api.get(`/address/${userId}`);

        let addressList = [];

        if (Array.isArray(addressRes.data)) {
          addressList = addressRes.data;
        } else if (Array.isArray(addressRes.data.addresses)) {
          addressList = addressRes.data.addresses;
        } else if (addressRes.data.address) {
          addressList = [addressRes.data.address];
        } else if (addressRes.data.fullName) {
          addressList = [addressRes.data];
        }

        // Fallback from localStorage
        if (addressList.length === 0) {
          const localAddress = localStorage.getItem("savedAddress");

          if (localAddress) {
            addressList = [JSON.parse(localAddress)];
          }
        }

        // Normalize address fields
        const normalizedAddresses = addressList.map((addr) => ({
          ...addr,
          addressLine:
            addr.addressLine ||
            addr.address ||
            addr.street ||
            addr.houseNo ||
            addr.location ||
            "Not Provided",
        }));

        // Remove duplicate addresses
        const uniqueAddresses = normalizedAddresses.filter(
          (addr, index, self) =>
            index ===
            self.findIndex(
              (item) =>
                item.fullName === addr.fullName &&
                item.phone === addr.phone &&
                item.addressLine === addr.addressLine &&
                item.city === addr.city &&
                item.state === addr.state &&
                item.pincode === addr.pincode
            )
        );

        setAddresses(uniqueAddresses);

        if (uniqueAddresses.length > 0) {
          setSelectedAddress(uniqueAddresses[0]);
        }

        // Load Cart
        const cartRes = await api.get(`/cart/${userId}`);

        if (cartRes.data && cartRes.data.items) {
          setCart(cartRes.data);
        } else {
          setCart({ items: [] });
        }
      } catch (error) {
        console.error("Error loading checkout data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadCheckoutData();
  }, [userId, navigate]);

  const placeOrder = async () => {
    if (!selectedAddress) {
      alert("Please select address first");
      return;
    }

    try {
      const formattedAddress = {
        fullName: selectedAddress.fullName || "",
        phone: selectedAddress.phone || "",
        addressLine:
          selectedAddress.addressLine ||
          selectedAddress.address ||
          selectedAddress.street ||
          selectedAddress.houseNo ||
          selectedAddress.location ||
          "Not Provided",
        city: selectedAddress.city || "",
        state: selectedAddress.state || "",
        pincode: selectedAddress.pincode || "",
      };

      console.log("Selected Address:", selectedAddress);
      console.log("Formatted Address:", formattedAddress);

      const res = await api.post("/order/place", {
        userId,
        address: formattedAddress,
        paymentMethod: "COD",
      });

      console.log("Order Response:", res.data);

      const orderId = res.data.orderId || res.data.order?._id;

      if (!orderId) {
        alert("Order ID not found");
        return;
      }

      navigate(`/order-success/${orderId}`);
    } catch (error) {
      console.error("Error placing order:", error);

      alert(
        error?.response?.data?.message || "Internal server error"
      );
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "22px",
          fontWeight: "600",
          fontFamily: "Arial, sans-serif",
        }}
      >
        Loading...
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "20px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <h2
          style={{
            fontSize: "28px",
            color: "#111827",
          }}
        >
          Your cart is empty
        </h2>

        <button
          onClick={() => navigate("/")}
          style={{
            backgroundColor: "#2563eb",
            color: "#fff",
            border: "none",
            padding: "12px 24px",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "600",
          }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  const total = cart.items.reduce(
    (sum, item) => sum + item.productId.price * item.quantity,
    0
  );

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1
        style={{
          fontSize: "48px",
          fontWeight: "700",
          marginBottom: "25px",
          color: "#111827",
        }}
      >
        Checkout
      </h1>

      <div style={{ marginBottom: "25px" }}>
        <h2
          style={{
            fontSize: "18px",
            fontWeight: "700",
            marginBottom: "12px",
            color: "#111827",
          }}
        >
          Select Address
        </h2>

        {addresses.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              marginBottom: "25px",
            }}
          >
            {addresses.map((addr, index) => (
              <label
                key={addr._id || index}
                style={{
                  border:
                    selectedAddress?._id === addr._id
                      ? "2px solid #2563eb"
                      : "1px solid #d1d5db",
                  borderRadius: "6px",
                  padding: "18px",
                  backgroundColor:
                    selectedAddress?._id === addr._id
                      ? "#eff6ff"
                      : "#ffffff",
                  cursor: "pointer",
                  transition: "0.2s",
                  display: "block",
                }}
              >
                <input
                  type="radio"
                  name="address"
                  checked={
                    selectedAddress?._id === addr._id ||
                    selectedAddress?.addressLine === addr.addressLine
                  }
                  onChange={() => setSelectedAddress(addr)}
                  style={{ marginRight: "10px" }}
                />

                <strong
                  style={{
                    fontSize: "16px",
                    color: "#111827",
                  }}
                >
                  {addr.fullName}
                </strong>

                <p
                  style={{
                    fontSize: "14px",
                    color: "#6b7280",
                    marginTop: "8px",
                    marginBottom: "6px",
                  }}
                >
                  {addr.addressLine ||
                    addr.address ||
                    addr.street ||
                    addr.houseNo ||
                    addr.location ||
                    "No Address"}
                  , {addr.city}, {addr.state} - {addr.pincode}
                </p>

                <p
                  style={{
                    fontSize: "14px",
                    color: "#6b7280",
                  }}
                >
                  {addr.phone}
                </p>
              </label>
            ))}
          </div>
        ) : (
          <div
            style={{
              border: "1px solid #d1d5db",
              borderRadius: "6px",
              padding: "18px",
              backgroundColor: "#ffffff",
              marginBottom: "25px",
            }}
          >
            <p
              style={{
                color: "#6b7280",
                marginBottom: "15px",
              }}
            >
              No address found
            </p>

            <button
              onClick={() => navigate("/checkout-address")}
              style={{
                backgroundColor: "#2563eb",
                color: "#ffffff",
                border: "none",
                padding: "10px 18px",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              Add Address
            </button>
          </div>
        )}
      </div>

      <div
        style={{
          border: "1px solid #d1d5db",
          borderRadius: "6px",
          padding: "20px",
          backgroundColor: "#ffffff",
          marginBottom: "25px",
        }}
      >
        <h2
          style={{
            fontSize: "18px",
            fontWeight: "700",
            marginBottom: "20px",
            color: "#111827",
          }}
        >
          Order Summary
        </h2>

        {cart.items.map((item) => (
          <div
            key={item.productId._id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "14px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#111827",
                  marginBottom: "4px",
                }}
              >
                {item.productId.title}
              </p>

              <p
                style={{
                  fontSize: "14px",
                  color: "#6b7280",
                }}
              >
                Qty: {item.quantity}
              </p>
            </div>

            <p
              style={{
                fontSize: "16px",
                fontWeight: "600",
                color: "#111827",
              }}
            >
              ₹{(item.productId.price * item.quantity).toFixed(2)}
            </p>
          </div>
        ))}

        <div
          style={{
            marginTop: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3
            style={{
              fontSize: "18px",
              fontWeight: "700",
              color: "#111827",
            }}
          >
            Total Amount : ₹{total.toFixed(2)}
          </h3>
        </div>
      </div>

      <button
        onClick={placeOrder}
        style={{
          width: "100%",
          backgroundColor: "#22c55e",
          color: "#ffffff",
          border: "none",
          padding: "14px",
          borderRadius: "4px",
          fontSize: "18px",
          fontWeight: "600",
          cursor: "pointer",
        }}
      >
        Place Order (COD)
      </button>
    </div>
  );
}