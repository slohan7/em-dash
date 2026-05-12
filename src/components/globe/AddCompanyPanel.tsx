"use client";

import type { Company } from "@/lib/claims/claimTypes";
import { GLOBE_COLORS } from "@/lib/globe/globeColors";
import { CompanyCriteriaForm } from "./CompanyCriteriaForm";

interface Props {
  iso2: string;
  countryName: string;
  onAdd: (company: Company) => void;
  onClose: () => void;
}

export default function AddCompanyPanel({ iso2, countryName, onAdd, onClose }: Props) {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        width: 400,
        background: GLOBE_COLORS.panelBg,
        color: GLOBE_COLORS.textPrimary,
        overflowY: "auto",
        padding: "24px 20px",
        boxShadow: "-8px 0 40px rgba(0,0,0,0.6)",
        zIndex: 100,
        borderLeft: `1px solid ${GLOBE_COLORS.panelBorder}`,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{countryName}</h2>
            <span
              style={{
                fontSize: 11,
                background: GLOBE_COLORS.panelBorder,
                color: GLOBE_COLORS.textMuted,
                padding: "2px 6px",
                borderRadius: 4,
                fontWeight: 600,
              }}
            >
              {iso2}
            </span>
          </div>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: GLOBE_COLORS.textMuted }}>
            No companies tracked yet
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close panel"
          style={{
            background: "none",
            border: `1px solid ${GLOBE_COLORS.panelBorder}`,
            color: GLOBE_COLORS.textMuted,
            fontSize: 16,
            cursor: "pointer",
            borderRadius: 6,
            width: 30,
            height: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          ×
        </button>
      </div>

      <div
        style={{ height: 1, background: GLOBE_COLORS.panelBorder, marginBottom: 24 }}
      />

      <p
        style={{
          fontSize: 13,
          color: GLOBE_COLORS.textMuted,
          margin: "0 0 24px",
          lineHeight: 1.7,
        }}
      >
        Add a company operating in {countryName} to begin tracking it on the globe.
      </p>

      <CompanyCriteriaForm onSubmit={onAdd} submitLabel="Add Company" autoFocus />
    </div>
  );
}
