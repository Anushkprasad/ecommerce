import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link } from "react-router-dom";
import TrackingTimeline from "../components/TrackingTimeline";

const statusOptions = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const badgeStyles = {
  pending: { backgroundColor: "#fffbeb", color: "#b45309" },
  confirmed: { backgroundColor: "#eff6ff", color: "#1d4ed8" },
  shipped: { backgroundColor: "#f5f3ff", color: "#7c3aed" },
  delivered: { backgroundColor: "#ecfdf5", color: "#15803d" },
  cancelled: { backgroundColor: "#fef2f2", color: "#dc2626" },
};

const formatDateTime = (value) =>
  new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));

const formatCurrency = (value) => `₹${Number(value).toLocaleString()}`;

const calculateDaysRemaining = (expectedDate, orderStatus) => {
  if (orderStatus === "delivered" || orderStatus === "cancelled") {
    return null;
  }
  const today = new Date();
  const delivery = new Date(expectedDate);
  const daysLeft = Math.ceil((delivery - today) / (1000 * 60 * 60 * 24));
  return daysLeft;
};

const getDeliveryLabel = (expectedDate, orderStatus) => {
  if (orderStatus === "delivered") {
    return "✅ Delivered";
  }
  const daysLeft = calculateDaysRemaining(expectedDate, orderStatus);
  if (daysLeft === null) return null;
  if (daysLeft <= 0) {
    return "⚠️ Delivery Delayed";
  }
  if (daysLeft === 1) {
    return "🕐 Expected Tomorrow";
  }
  if (daysLeft <= 3) {
    return `🕐 Expected in ${daysLeft} days`;
  }
  return `🕐 Expected in ${daysLeft} days`;
};

export default function History() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    status: "all",
    search: "",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 6,
  });
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError("");

      const userId = localStorage.getItem("userId");
      if (!userId) {
        setError("Please login to view your order history.");
        setLoading(false);
        return;
      }

      try {
        const params = {
          userId,
          status: filters.status,
          page: filters.page,
          limit: filters.limit,
        };
        if (filters.search) params.search = filters.search;
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate) params.endDate = filters.endDate;

        const response = await api.get("/orders", { params });
        setOrders(response.data.orders || []);
        setTotalPages(response.data.totalPages || 1);
      } catch (err) {
        console.error("Order history fetch error", err);
        setError(err.response?.data?.message || "Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
    const refreshTimer = setInterval(fetchOrders, 30000);
    return () => clearInterval(refreshTimer);
  }, [filters]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value, page: field === "page" ? value : 1 }));
  };

  const handleDownloadInvoice = async (order) => {
    try {
      const response = await api.get(`/orders/${order.orderId || order._id}/invoice`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoice-${order.orderId || order._id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Invoice download failed", err);
      setError("Unable to download invoice at this time.");
    }
  };

  const renderDetails = (order) => {
    const address = order.shippingAddress || order.address || {};
    return (
      <div
        style={{
          marginTop: 18,
          borderTop: "1px solid #e5e7eb",
          paddingTop: 18,
          display: "grid",
          gap: 18,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 18, marginBottom: 12 }}>Items in this order</h3>
          {order.items.map((item) => {
            const productName = item.name || item.productId?.title || "Product";
            const image = item.image || item.productId?.image || "";
            return (
              <div
                key={`${productName}-${item.productId || Math.random()}`}
                style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}
              >
                <img
                  src={image}
                  alt={productName}
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/72?text=Product";
                  }}
                  style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 12 }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{productName}</div>
                  <div style={{ color: "#6b7280", marginTop: 4 }}>
                    {item.quantity} × {formatCurrency(item.price)}
                  </div>
                </div>
                <div style={{ fontWeight: 600 }}>{formatCurrency(item.quantity * item.price)}</div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <h4 style={{ margin: "0 0 8px 0" }}>Delivery Address</h4>
            <div>{address.name || "Customer"}</div>
            <div>{address.address}</div>
            <div>{address.city}</div>
            <div>{address.pincode}</div>
            <div>{address.phone}</div>
          </div>

          <div>
            <h4 style={{ margin: "0 0 8px 0" }}>Payment</h4>
            <div style={{ marginBottom: 6 }}><strong>Method:</strong> {order.paymentMethod}</div>
            <div><strong>Status:</strong> {order.paymentStatus}</div>
          </div>

          {(order.tracking || order.estimatedDelivery) && (
            <TrackingTimeline
              tracking={order.tracking}
              estimatedDelivery={order.estimatedDelivery}
              orderStatus={order.status}
            />
          )}

          <button
            onClick={() => handleDownloadInvoice(order)}
            style={{
              width: "fit-content",
              backgroundColor: "#1f2937",
              color: "#ffffff",
              border: "none",
              padding: "12px 18px",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Download Invoice
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ padding: 24 }}>
        <h2>My Orders</h2>
        {[1, 2, 3].map((index) => (
          <div
            key={index}
            style={{
              marginTop: 18,
              borderRadius: 16,
              backgroundColor: "#f8fafc",
              padding: 20,
              minHeight: 120,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 32, fontWeight: 700 }}>My Orders</h1>
        <Link
          to="/"
          style={{
            backgroundColor: "#111827",
            color: "#ffffff",
            padding: "12px 24px",
            borderRadius: 10,
            textDecoration: "none",
            fontWeight: 600,
            display: "inline-block",
          }}
        >
          ← Continue Shopping
        </Link>
      </div>
      
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
          <span style={{ color: "#6b7280" }}>{orders.length} orders found</span>
        </div>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr repeat(3, minmax(160px, 220px))" }}>
          <input
            type="text"
            placeholder="Search by order ID or product"
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            style={{ padding: 12, borderRadius: 12, border: "1px solid #d1d5db", minWidth: 200 }}
          />

          <select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            style={{ padding: 12, borderRadius: 12, border: "1px solid #d1d5db" }}
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange("startDate", e.target.value)}
            style={{ padding: 12, borderRadius: 12, border: "1px solid #d1d5db" }}
          />

          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange("endDate", e.target.value)}
            style={{ padding: 12, borderRadius: 12, border: "1px solid #d1d5db" }}
          />
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: 20, color: "#b91c1c", fontWeight: 600 }}>{error}</div>
      )}

      {orders.length === 0 ? (
        <div
          style={{
            padding: 40,
            textAlign: "center",
            backgroundColor: "#f8fafc",
            borderRadius: 20,
          }}
        >
          <div style={{ fontSize: 72, marginBottom: 16 }}>🛍️</div>
          <h3 style={{ margin: 0, fontSize: 24 }}>No orders yet</h3>
          <p style={{ color: "#6b7280", maxWidth: 560, margin: "12px auto 0" }}>
            Your order history will appear here once you place an order.
          </p>
          <Link
            to="/"
            style={{
              display: "inline-block",
              marginTop: 20,
              backgroundColor: "#111827",
              color: "#ffffff",
              padding: "12px 24px",
              borderRadius: 10,
              textDecoration: "none",
            }}
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 20 }}>
          {orders.map((order) => {
            const thumbnail =
              order.items?.[0]?.image || order.items?.[0]?.productId?.image || "";
            const itemCount = order.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
            const status = order.status || "pending";
            const deliveryLabel = getDeliveryLabel(order.estimatedDelivery?.expectedDate, status);
            const trackingId = order.tracking?.trackingId || "N/A";

            return (
              <div
                key={order.orderId || order._id}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: 20,
                  padding: 22,
                  backgroundColor: "#ffffff",
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "space-between" }}>
                  <div style={{ display: "flex", gap: 16, minWidth: 0, flex: 1, alignItems: "center" }}>
                    <img
                      src={thumbnail}
                      alt="Order thumbnail"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/96?text=Product";
                      }}
                      style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 18, flexShrink: 0, backgroundColor: "#f3f4f6" }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 6 }}>
                        Order ID: {order.orderId || order._id}
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 6 }}>
                        {formatDateTime(order.createdAt)}
                      </div>
                      <div style={{ color: "#374151", marginBottom: 8 }}>
                        {itemCount} item{itemCount === 1 ? "" : "s"} • {formatCurrency(order.totalAmount)}
                      </div>
                      {trackingId !== "N/A" && (
                        <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 4 }}>
                          🚚 {trackingId}
                        </div>
                      )}
                      {deliveryLabel && (
                        <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>
                          {deliveryLabel}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-end" }}>
                    <span style={{
                      ...badgeStyles[status],
                      padding: "9px 14px",
                      borderRadius: 999,
                      fontWeight: 700,
                      textTransform: "capitalize",
                    }}>
                      {status}
                    </span>
                    <button
                      onClick={() => setExpandedOrderId((prev) => (prev === (order.orderId || order._id) ? null : (order.orderId || order._id)))}
                      style={{
                        border: "1px solid #d1d5db",
                        backgroundColor: "#ffffff",
                        color: "#111827",
                        borderRadius: 10,
                        padding: "10px 16px",
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      {expandedOrderId === (order.orderId || order._id) ? "Hide Details" : "View Details"}
                    </button>
                  </div>
                </div>

                {expandedOrderId === (order.orderId || order._id) && renderDetails(order)}
              </div>
            );
          })}

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button
              disabled={filters.page <= 1}
              onClick={() => handleFilterChange("page", filters.page - 1)}
              style={{
                borderRadius: 10,
                padding: "10px 18px",
                border: "1px solid #d1d5db",
                backgroundColor: filters.page <= 1 ? "#f3f4f6" : "#ffffff",
                cursor: filters.page <= 1 ? "not-allowed" : "pointer",
              }}
            >
              Previous
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              Page {filters.page} of {totalPages}
            </div>
            <button
              disabled={filters.page >= totalPages}
              onClick={() => handleFilterChange("page", filters.page + 1)}
              style={{
                borderRadius: 10,
                padding: "10px 18px",
                border: "1px solid #d1d5db",
                backgroundColor: filters.page >= totalPages ? "#f3f4f6" : "#111827",
                color: filters.page >= totalPages ? "#6b7280" : "#ffffff",
                cursor: filters.page >= totalPages ? "not-allowed" : "pointer",
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
