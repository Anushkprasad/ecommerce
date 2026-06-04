import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function AddProduct() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: ""
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/products/add", {
        ...form,
        image: form.image || "https://via.placeholder.com/250?text=No+Image",
      });
      alert("Product added successfully!");
      navigate("/admin/products");
    } catch (err) {
      console.error("Error adding product:", err);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f3f4f6",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "600px",
          backgroundColor: "#ffffff",
          padding: "40px",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
        }}
      >
        <h2
          style={{
            fontSize: "32px",
            fontWeight: "700",
            marginBottom: "30px",
            textAlign: "center"
          }}
        >
          Add New Product
        </h2>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px"
          }}
        >
          <input
            type="text"
            name="title"
            placeholder="title"
            value={form.title}
            onChange={handleChange}
            style={inputStyle}
          />

          <input
            type="text"
            name="description"
            placeholder="description"
            value={form.description}
            onChange={handleChange}
            style={inputStyle}
          />

          <input
            type="number"
            name="price"
            placeholder="price"
            value={form.price}
            onChange={handleChange}
            style={inputStyle}
          />

          <input
            type="text"
            name="category"
            placeholder="category"
            value={form.category}
            onChange={handleChange}
            style={inputStyle}
          />

          <input
            type="text"
            name="image"
            placeholder="image"
            value={form.image}
            onChange={handleChange}
            style={inputStyle}
          />

          <input
            type="number"
            name="stock"
            placeholder="stock"
            value={form.stock}
            onChange={handleChange}
            style={inputStyle}
          />

          <button
            type="submit"
            style={{
              backgroundColor: "#3b82f6",
              color: "#ffffff",
              padding: "14px",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Add Product
          </button>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "14px",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  fontSize: "16px",
  boxSizing: "border-box",
  outline: "none"
};