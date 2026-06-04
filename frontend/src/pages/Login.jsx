import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  // Google sign-in removed — using only local auth (email/password)

  const [form, setForm] = useState({
    identifier: "",
    password: ""
  });

  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleLoginSuccess = (data, message) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("userId", data.user.id);

    setMsg(message);
    window.dispatchEvent(new Event("authChanged"));

    setTimeout(() => {
      navigate("/");
    }, 1000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/login", form);

      handleLoginSuccess(res.data, "Login Successful");
    } catch (err) {
      setMsg(err.response?.data?.message || "An error occurred");
    }
  };

  // no Google sign-in effect
  useEffect(() => {}, []);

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
          padding: "40px",
          borderRadius: "16px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "420px"
        }}
      >
        <h2
          style={{
            fontSize: "32px",
            fontWeight: "700",
            marginBottom: "30px",
            textAlign: "center",
            color: "#111827"
          }}
        >
          Login to Your Account
        </h2>

        {msg && (
          <div
            style={{
              marginBottom: "16px",
              textAlign: "center",
              color: msg === "Login Successful" ? "#16a34a" : "#dc2626",
              fontSize: "15px",
              fontWeight: "600"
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
            name="identifier"
            type="text"
            placeholder="Enter Email or Phone"
            value={form.identifier}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "14px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "16px",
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
              padding: "14px",
              border: "1px solid #d1d5db",
              borderRadius: "8px",
              fontSize: "16px",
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
              padding: "14px",
              border: "none",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Login
          </button>
        </form>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            margin: "24px 0",
            color: "#6b7280",
            fontSize: "14px"
          }}
        >
          <span
            style={{
              flex: 1,
              height: "1px",
              backgroundColor: "#e5e7eb"
            }}
          />
          <span>OR</span>
          <span
            style={{
              flex: 1,
              height: "1px",
              backgroundColor: "#e5e7eb"
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => navigate("/signup")}
          style={{
            width: "100%",
            backgroundColor: "#ffffff",
            color: "#374151",
            padding: "14px",
            border: "1px solid #d1d5db",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer"
          }}
        >
          Create an account
        </button>
      </div>
    </div>
  );
}
