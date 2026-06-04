import { useState } from "react";

export default function TrackingTimeline({ tracking, estimatedDelivery, orderStatus }) {
  const [copied, setCopied] = useState(false);

  if (!tracking) {
    return <div>No tracking information available.</div>;
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(tracking.trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const defaultTimeline = [
    { status: "Order Placed", location: "Order Confirmation", isCompleted: true },
    { status: "Order Confirmed", location: "Warehouse", isCompleted: false },
    { status: "Packed", location: "Warehouse", isCompleted: false },
    { status: "Picked Up by Courier", location: "Courier Hub", isCompleted: false },
    { status: "In Transit", location: "In Transit", isCompleted: false },
    { status: "Out for Delivery", location: "Local Hub", isCompleted: false },
    { status: "Delivered", location: "Delivery Address", isCompleted: false },
  ];

  const timeline = tracking.timeline && tracking.timeline.length > 0
    ? tracking.timeline
    : defaultTimeline;

  const getStatusIcon = (status, isCompleted, isCurrent) => {
    if (isCompleted) return "✅";
    if (isCurrent) return "🔵";
    return "⬜";
  };

  const statusColors = {
    completed: "#10b981",
    current: "#3b82f6",
    pending: "#9ca3af",
  };

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 12px 0", fontSize: 16, fontWeight: 600 }}>
          🚚 Tracking Information
        </h3>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 16px",
            backgroundColor: "#f3f4f6",
            borderRadius: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>Tracking ID</div>
            <div style={{ fontFamily: "monospace", fontWeight: 600, marginTop: 4 }}>
              {tracking.trackingId || "N/A"}
            </div>
          </div>
          <button
            onClick={copyToClipboard}
            style={{
              marginLeft: "auto",
              backgroundColor: "#ffffff",
              border: "1px solid #d1d5db",
              padding: "8px 12px",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 12,
            }}
          >
            {copied ? "✓ Copied" : "📋 Copy"}
          </button>
        </div>
        {tracking.courier && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 8 }}>Courier: {tracking.courier}</div>
            {tracking.trackingUrl && (
              <a
                href={tracking.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  backgroundColor: "#111827",
                  color: "#ffffff",
                  padding: "8px 14px",
                  borderRadius: 8,
                  textDecoration: "none",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Track on Courier Website →
              </a>
            )}
          </div>
        )}
      </div>

      <div style={{ marginBottom: 24 }}>
        <h4 style={{ margin: "0 0 16px 0", fontSize: 14, fontWeight: 600 }}>Order Status</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {timeline.map((event, index) => {
            const isCompleted = event.isCompleted === true || (tracking.timeline && index < tracking.timeline.length);
            const isCurrent =
              tracking.timeline &&
              index === tracking.timeline.length - 1 &&
              orderStatus !== "delivered";

            return (
              <div key={`${event.status}-${index}`} style={{ display: "flex", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ fontSize: 20 }}>
                    {getStatusIcon(event.status, isCompleted, isCurrent)}
                  </div>
                  {index < timeline.length - 1 && (
                    <div
                      style={{
                        width: 2,
                        height: 40,
                        backgroundColor: isCompleted ? statusColors.completed : statusColors.pending,
                        marginTop: 8,
                      }}
                    />
                  )}
                </div>
                <div style={{ flex: 1, paddingTop: 4 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      textTransform: "capitalize",
                      color: isCompleted ? "#1f2937" : "#6b7280",
                    }}
                  >
                    {event.status}
                  </div>
                  {event.location && (
                    <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>
                      📍 {event.location}
                    </div>
                  )}
                  {event.timestamp && (
                    <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>
                      {new Date(event.timestamp).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {estimatedDelivery && estimatedDelivery.expectedDate && (
        <div
          style={{
            padding: 16,
            backgroundColor: "#eff6ff",
            borderLeft: "4px solid #3b82f6",
            borderRadius: 8,
          }}
        >
          <div style={{ fontWeight: 600, color: "#1e40af", marginBottom: 4 }}>
            📅 Expected Delivery
          </div>
          <div style={{ fontSize: 14, color: "#1e40af" }}>
            {estimatedDelivery.minDays} - {estimatedDelivery.maxDays} days
            <br />
            By{" "}
            {new Date(estimatedDelivery.expectedDate).toLocaleDateString("en-US", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </div>
        </div>
      )}
    </div>
  );
}
