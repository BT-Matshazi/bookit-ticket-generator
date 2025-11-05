import Image from "next/image";

type TicketPrintProps = {
  category: string;
  name: string;
  email: string;
  company: string;
  qrCode: string;
  event: {
    name: string;
    dateText: string;
    timeText: string;
    regText: string;
  };
};

export function TicketPrint({
  category,
  name,
  email,
  company,
  qrCode,
  event,
}: TicketPrintProps) {
  return (
    <div
      style={{
        width: "448px",
        backgroundColor: "#ffffff",
        border: "1px solid #e5e5e5",
        borderRadius: "10px",
        overflow: "hidden",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Header */}
      <div style={{ padding: "24px 24px 16px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Image
              src="/zpde-logo.webp"
              alt="PDAZ logo"
              width={60}
              height={60}
            />
          </div>
          <div
            style={{
              border: "1px solid #e5e5e5",
              borderRadius: "6px",
              padding: "4px 8px",
              fontSize: "12px",
              fontWeight: 600,
              color: "#111111",
            }}
          >
            {category}
          </div>
        </div>

        {/* Event Title */}
        <h2
          style={{
            marginTop: "16px",
            textAlign: "center",
            fontSize: "24px",
            fontWeight: 600,
            color: "#111111",
            lineHeight: "1.2",
            letterSpacing: "0",
          }}
        >
          {event.name}
        </h2>

        {/* Event Details */}
        <div
          style={{
            textAlign: "center",
            fontSize: "14px",
            color: "#666666",
            marginTop: "8px",
            lineHeight: "1.4",
            letterSpacing: "0",
          }}
        >
          <div>{event.dateText}</div>
          <div>{event.timeText}</div>
          <div>{event.regText}</div>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "0 24px 24px" }}>
        {/* QR Code */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginBottom: "16px",
          }}
        >
          {qrCode ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrCode}
              alt="Ticket QR code"
              style={{
                height: "192px",
                width: "192px",
                borderRadius: "6px",
                backgroundColor: "#ffffff",
                padding: "8px",
                boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1)",
              }}
            />
          ) : (
            <div
              style={{
                height: "192px",
                width: "192px",
                borderRadius: "6px",
                backgroundColor: "#f5f5f5",
              }}
            />
          )}
        </div>

        {/* Attendee Info */}
        <div>
          <div
            style={{
              fontSize: "12px",
              textTransform: "uppercase",
              color: "#666666",
              marginBottom: "4px",
            }}
          >
            Present this ticket at the Registration desk.
          </div>
          <div
            style={{
              fontSize: "14px",
              color: "#111111",
              lineHeight: "1.4",
              letterSpacing: "0",
            }}
          >
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: 500 }}>Name:</span> {name || "—"}
            </div>
            <div style={{ marginBottom: "4px" }}>
              <span style={{ fontWeight: 500 }}>Email:</span> {email || "—"}
            </div>
            <div>
              <span style={{ fontWeight: 500 }}>Company:</span> {company || "—"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
