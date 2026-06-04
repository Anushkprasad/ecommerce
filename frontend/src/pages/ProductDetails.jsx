import { useEffect, useState } from "react";
import api from "../api/axios";
import { useParams } from "react-router-dom";

const defaultProductImage = "https://via.placeholder.com/400?text=No+Image";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  const loadProduct = async () => {
    try {
      const res = await api.get("/products");
      const p = res.data.find((item) => item._id === id);
      setProduct(p);
    } catch (err) {
      console.error("Error loading product:", err);
    }
  };

  useEffect(() => {
    loadProduct();
  }, []);

  const addToCart = async () => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      alert("Please login first");
      return;
    }

    try {
      const res = await api.post("/cart/add", {
        userId,
        productId: product._id,
      });

      const total = res.data.cart.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      localStorage.setItem("cartCount", total);
      window.dispatchEvent(new Event("cartUpdated"));

      alert("Product added to cart");
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  if (!product) {
    return (
      <div
        style={{
          textAlign: "center",
          marginTop: "100px",
          fontSize: "22px",
          fontWeight: "600",
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f3f4f6",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1000px",
          backgroundColor: "#ffffff",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          padding: "40px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "50px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            flex: "1",
            minWidth: "300px",
            textAlign: "center",
          }}
        >
          <img
            src={product.image || defaultProductImage}
            alt={product.title}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = defaultProductImage;
            }}
            style={{
              width: "100%",
              maxWidth: "400px",
              height: "350px",
              objectFit: "contain",
            }}
          />
        </div>

        <div
          style={{
            flex: "1",
            minWidth: "300px",
          }}
        >
          <h1
            style={{
              fontSize: "42px",
              fontWeight: "700",
              marginBottom: "15px",
              color: "#111827",
            }}
          >
            {product.title}
          </h1>

          <p
            style={{
              fontSize: "18px",
              color: "#6b7280",
              lineHeight: "1.7",
              marginBottom: "25px",
            }}
          >
            {product.description}
          </p>

          <h2
            style={{
              fontSize: "34px",
              fontWeight: "700",
              color: "#111827",
              marginBottom: "30px",
            }}
          >
            ₹{product.price}
          </h2>

          <button
            onClick={addToCart}
            style={{
              backgroundColor: "#2563eb",
              color: "#ffffff",
              border: "none",
              padding: "14px 28px",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}