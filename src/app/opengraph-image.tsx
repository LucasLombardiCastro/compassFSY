import { ImageResponse } from "next/og";

import { SITE_NAME } from "@/lib/seo";

export const alt = "Compass FSY — FSY Campinas 2027";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#FFCB05",
        color: "#0B2230",
        padding: "64px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "68px",
              height: "68px",
              borderRadius: "20px",
              background: "#FFFFFF",
              fontSize: "30px",
              fontWeight: 800,
            }}
          >
            C
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "28px", fontWeight: 800 }}>
              {SITE_NAME}
            </span>
            <span
              style={{
                fontSize: "16px",
                fontWeight: 600,
                letterSpacing: "4px",
                textTransform: "uppercase",
                opacity: 0.65,
              }}
            >
              Campinas
            </span>
          </div>
        </div>
        <span
          style={{
            borderRadius: "999px",
            background: "rgba(11, 34, 48, 0.12)",
            padding: "12px 22px",
            fontSize: "18px",
            fontWeight: 700,
          }}
        >
          5–10 fev 2027
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <span
          style={{
            fontSize: "22px",
            fontWeight: 700,
            letterSpacing: "5px",
            textTransform: "uppercase",
            opacity: 0.65,
          }}
        >
          Planejamento de atividades
        </span>
        <span
          style={{
            maxWidth: "980px",
            fontSize: "76px",
            fontWeight: 900,
            lineHeight: 1.02,
            letterSpacing: "-2px",
          }}
        >
          FSY Campinas 2027
        </span>
        <span
          style={{
            maxWidth: "900px",
            fontSize: "28px",
            fontWeight: 500,
            lineHeight: 1.35,
            opacity: 0.8,
          }}
        >
          Agenda, planos por companhia e acompanhamento em tempo real.
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid rgba(11, 34, 48, 0.18)",
          paddingTop: "24px",
          fontSize: "18px",
          fontWeight: 600,
          opacity: 0.7,
        }}
      >
        <span>fsycompass.com.br</span>
        <span>Site independente · modo visitante</span>
      </div>
    </div>,
    { ...size }
  );
}
