import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

const defaultProductImage = "https://via.placeholder.com/250?text=No+Image";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get(
        `/products?search=${search}&category=${category}`
      );
      setProducts(res.data || []);
    } catch (err) {
      console.error("Error loading products:", err);
      setError("Failed to load products. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [search, category]);

  const addToCart = async (productId) => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      alert("Please log in to add items to your cart.");
      return;
    }

    try {
      const res = await api.post("/cart/add", { userId, productId });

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

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f3f4f6",
        padding: "25px"
      }}
    >
      {/* Search and Filter */}
      <div
        style={{
          display: "flex",
          gap: "15px",
          marginBottom: "30px",
          alignItems: "center",
          flexWrap: "wrap"
        }}
      >
        <input
          type="text"
          placeholder="Search Products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            maxWidth: "450px",
            padding: "14px 16px",
            border: "1px solid #bdbdbd",
            borderRadius: "6px",
            fontSize: "16px",
            outline: "none",
            backgroundColor: "#fff"
          }}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{
            width: "170px",
            padding: "14px",
            border: "1px solid #bdbdbd",
            borderRadius: "6px",
            fontSize: "16px",
            backgroundColor: "#fff",
            outline: "none",
            cursor: "pointer"
          }}
        >
          <option value="">All Categories</option>
          <option value="Laptops">Laptops</option>
          <option value="Phones">Mobiles</option>
          <option value="Accessories">Accessories</option>
        </select>
      </div>

      {/* Error Message */}
      {error && (
        <div
          style={{
            backgroundColor: "#fee2e2",
            color: "#dc2626",
            padding: "15px",
            borderRadius: "6px",
            marginBottom: "20px",
            borderLeft: "4px solid #dc2626"
          }}
        >
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "22px"
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              style={{
                backgroundColor: "#fff",
                border: "1px solid #222",
                borderRadius: "4px",
                height: "360px",
                animation: "pulse 2s infinite",
                opacity: 0.6
              }}
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div
          style={{
            backgroundColor: "#fff",
            border: "1px solid #ddd",
            borderRadius: "8px",
            padding: "60px 20px",
            textAlign: "center"
          }}
        >
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📦</div>
          <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#111", marginBottom: "8px" }}>
            No Products Found
          </h2>
          <p style={{ color: "#666", fontSize: "16px", maxWidth: "400px", margin: "0 auto" }}>
            {search || category
              ? "Try adjusting your search or filter criteria."
              : "Check back soon for new products!"}
          </p>
        </div>
      ) : (
        /* Products Grid */
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "22px"
          }}
        >
        {products.map((product) => (
          <div
            key={product._id}
            style={{
              backgroundColor: "#fff",
              border: "1px solid #222",
              borderRadius: "4px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: "360px"
            }}
          >
            <Link
              to={`/product/${product._id}`}
              style={{
                textDecoration: "none",
                color: "inherit",
                flex: 1
              }}
            >
              <div
                style={{
                  height: "180px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "20px",
                  backgroundColor: "#fff"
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
                    maxWidth: "160px",
                    maxHeight: "160px",
                    objectFit: "contain"
                  }}
                />
              </div>

              <div
                style={{
                  padding: "0 18px 18px 18px"
                }}
              >
                <h2
                  style={{
                    fontSize: "18px",
                    fontWeight: "700",
                    marginBottom: "10px",
                    color: "#111",
                    lineHeight: "1.4"
                  }}
                >
                  {product.title}
                </h2>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <p
                    style={{
                      fontSize: "18px",
                      color: "#111",
                      margin: 0
                    }}
                  >
                    ${product.price}
                  </p>

                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      addToCart(product._id);
                    }}
                    style={{
                      backgroundColor: "#3b82f6",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "1000"
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
            </Link>
          </div>
        ))}
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}