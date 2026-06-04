import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";

export default function ProductList() {
  const [products, setProducts] = useState([]);

  const loadProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (err) {
      console.error("Error loading products:", err);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/delete/${id}`);
      alert("Product deleted successfully!");
      loadProducts();
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "40px auto",
        padding: "20px"
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px"
        }}
      >
        <h2
          style={{
            fontSize: "32px",
            fontWeight: "700"
          }}
        >
          Product List
        </h2>

        <Link
          to="/admin/products/add"
          style={{
            backgroundColor: "#3b82f6",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: "600"
          }}
        >
          Add New Product
        </Link>
      </div>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          backgroundColor: "#ffffff",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
        }}
      >
        <thead>
          <tr style={{ backgroundColor: "#f3f4f6" }}>
            <th style={tableHead}>Title</th>
            <th style={tableHead}>Price</th>
            <th style={tableHead}>Stock</th>
            <th style={tableHead}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => (
            <tr key={product._id}>
              <td style={tableCell}>{product.title}</td>
              <td style={tableCell}>₹{product.price}</td>
              <td style={tableCell}>{product.stock}</td>
              <td style={tableCell}>
                <Link
                  to={`/admin/products/edit/${product._id}`}
                  style={{
                    color: "#2563eb",
                    marginRight: "12px",
                    textDecoration: "none"
                  }}
                >
                  Edit
                </Link>

                <button
                  onClick={() => deleteProduct(product._id)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#dc2626",
                    cursor: "pointer"
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const tableHead = {
  border: "1px solid #d1d5db",
  padding: "12px",
  textAlign: "center"
};

const tableCell = {
  border: "1px solid #d1d5db",
  padding: "12px",
  textAlign: "center"
};