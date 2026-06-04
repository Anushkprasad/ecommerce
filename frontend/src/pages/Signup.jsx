import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });

  const [msg, setMsg] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (!form.email && !form.phone) {
        setMsg("Please provide email or phone");
        return;
      }

      const payload = {
        name: form.name,
        email: form.email || undefined,
        phone: form.phone || undefined,
        password: form.password
      };

      const response = await api.post("/auth/signup", payload);
      setMsg(response.data.message);
      // After successful signup, redirect to login page
      setTimeout(() => navigate("/login"), 700);
    } catch (err) {
      setMsg(err.response?.data?.message || "An error occurred");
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
          backgroundColor: "#ffffff",
          padding: "50px 40px",
          borderRadius: "16px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "500px"
        }}
      >
        <h2
          style={{
            fontSize: "56px",
            fontWeight: "700",
            marginBottom: "35px",
            textAlign: "center",
            color: "#111827"
          }}
        >
          Create Account
        </h2>

        {msg && (
          <div
            style={{
              marginBottom: "20px",
              textAlign: "center",
              color: "#2563eb",
              fontSize: "22px",
              fontWeight: "700"
            }}
          >
            {msg}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px"
          }}
        >
          <input
            name="name"
            placeholder="Enter Name"
            value={form.name}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "16px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "18px",
              outline: "none",
              boxSizing: "border-box"
            }}
          />

          <input
            name="email"
            type="email"
            placeholder="Enter Email"
            value={form.email}
            onChange={handleChange}
            
            style={{
              width: "100%",
              padding: "16px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "18px",
              outline: "none",
              boxSizing: "border-box"
            }}
          />

          <input
            name="phone"
            type="text"
            placeholder="Enter Phone (optional)"
            value={form.phone}
            onChange={handleChange}
            style={{
              width: "100%",
              padding: "16px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "18px",
              outline: "none",
              boxSizing: "border-box"
            }}
          />

          <input
            name="password"
            type="password"
            placeholder="Enter Password"
            value={form.password}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "16px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "18px",
              outline: "none",
              boxSizing: "border-box"
            }}
          />

          <button
            type="submit"
            style={{
              width: "100%",
              backgroundColor: "#3b82f6",
              color: "#ffffff",
              padding: "16px",
              border: "none",
              borderRadius: "8px",
              fontSize: "22px",
              fontWeight: "600",
              cursor: "pointer",
              marginTop: "10px"
            }}
          >
            Sign Up
          </button>
        </form>
      </div>
    </div>
  );
}