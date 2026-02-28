import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function Dashboard() {
  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div
      style={{
        padding: "40px",
        fontFamily: "system-ui, sans-serif",
        background: "linear-gradient(135deg, #0f172a, #020617)",
        minHeight: "100vh",
        color: "white",
      }}
    >
      <h1 style={{ fontSize: "32px", marginBottom: "8px" }}>
        ⚡ Vybe AI — Lead Intelligence System
      </h1>

      <p style={{ opacity: 0.6, marginBottom: "30px" }}>
        Multi-Industry AI Qualification + Automation Engine
      </p>

      {!leads?.length && <p>No leads yet.</p>}

      <div style={{ display: "grid", gap: "24px" }}>
        {leads?.map((lead) => {
          const isHot = lead.score >= 70;

          const service = lead.extracted?.service_type?.toLowerCase() || "";

          let badgeColor = "#334155";

          if (service.includes("roof")) badgeColor = "#7c3aed";
          if (service.includes("real")) badgeColor = "#2563eb";

          return (
            <div
              key={lead.id}
              style={{
                padding: "24px",
                borderRadius: "16px",
                background: "#1e293b",
                border: isHot
                  ? "2px solid #22c55e"
                  : "1px solid #334155",
                boxShadow: isHot
                  ? "0 0 25px rgba(34,197,94,0.35)"
                  : "none",
              }}
            >
              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <h2 style={{ margin: 0 }}>{lead.name}</h2>

                  {/* Tenant Label */}
                  <div
                    style={{
                      fontSize: "12px",
                      opacity: 0.6,
                      marginTop: "4px",
                    }}
                  >
                    Tenant: {lead.tenant_id}
                  </div>

                  {/* Service Badge */}
                  <span
                    style={{
                      fontSize: "12px",
                      background: badgeColor,
                      padding: "4px 10px",
                      borderRadius: "6px",
                      marginTop: "8px",
                      display: "inline-block",
                    }}
                  >
                    {lead.extracted?.service_type || "Unknown Service"}
                  </span>
                </div>

                {/* Score Badge */}
                <span
                  style={{
                    padding: "8px 16px",
                    borderRadius: "20px",
                    background: isHot ? "#22c55e" : "#475569",
                    fontWeight: "bold",
                    fontSize: "14px",
                  }}
                >
                  {lead.score}
                </span>
              </div>

              {/* Contact Info */}
              <div style={{ marginTop: "14px", opacity: 0.85 }}>
                <p style={{ margin: "4px 0" }}>{lead.email}</p>
                <p style={{ margin: "4px 0" }}>{lead.phone}</p>
              </div>

              {/* Lead Data */}
              <div
                style={{
                  marginTop: "14px",
                  fontSize: "14px",
                  opacity: 0.9,
                }}
              >
                <strong>Urgency:</strong>{" "}
                {lead.extracted?.urgency || "—"} <br />
                <strong>Budget:</strong>{" "}
                {lead.extracted?.budget || "—"} <br />
                <strong>Intent:</strong>{" "}
                {lead.extracted?.intent_level || "—"}
              </div>

              {/* AI Response */}
              <div
                style={{
                  marginTop: "18px",
                  padding: "14px",
                  background: "#0f172a",
                  borderRadius: "10px",
                  fontSize: "14px",
                }}
              >
                💬 {lead.extracted?.reply}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
