"use client";

import { useState } from "react";
import type {
  Company,
  CompanyCriteriaFieldValue,
  ConfidenceLevel,
} from "@/lib/claims/claimTypes";
import {
  TIER_ONE_FIELDS,
  TIER_TWO_FIELDS,
  TIER_THREE_FIELDS,
} from "@/lib/claims/evidencePolicy";
import { GLOBE_COLORS } from "@/lib/globe/globeColors";

type FieldDraft = {
  value: string;
  confidence: ConfidenceLevel;
  notes: string;
};

type FieldGroup = {
  title: string;
  fields: readonly string[];
};

const FIELD_GROUPS: FieldGroup[] = [
  { title: "Tier 1 Metrics", fields: TIER_ONE_FIELDS },
  { title: "Tier 2 Signals", fields: TIER_TWO_FIELDS },
  { title: "Tier 3 Judgment", fields: TIER_THREE_FIELDS },
];

const CONFIDENCE_LEVELS: ConfidenceLevel[] = ["high", "medium", "low"];

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  background: "rgba(0,0,0,0.35)",
  border: `1px solid ${GLOBE_COLORS.panelBorder}`,
  borderRadius: 6,
  padding: "9px 12px",
  fontSize: 13,
  color: GLOBE_COLORS.textPrimary,
  outline: "none",
  fontFamily: "inherit",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 10,
  fontWeight: 700,
  color: GLOBE_COLORS.textMuted,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  marginBottom: 6,
};

function formatFieldName(fieldName: string) {
  return fieldName.replace(/_/g, " ");
}

function buildInitialFields() {
  return [...TIER_ONE_FIELDS, ...TIER_TWO_FIELDS, ...TIER_THREE_FIELDS].reduce<
    Record<string, FieldDraft>
  >((acc, fieldName) => {
    acc[fieldName] = { value: "", confidence: "low", notes: "" };
    return acc;
  }, {});
}

function toSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function CompanyCriteriaForm({
  onSubmit,
  submitLabel = "Add Company",
  autoFocus = false,
}: {
  onSubmit: (company: Company) => void;
  submitLabel?: string;
  autoFocus?: boolean;
}) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [subsectorId, setSubsectorId] = useState("");
  const [nameError, setNameError] = useState(false);
  const [fields, setFields] = useState(buildInitialFields);

  function updateField(fieldName: string, patch: Partial<FieldDraft>) {
    setFields((current) => ({
      ...current,
      [fieldName]: { ...current[fieldName], ...patch },
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError(true);
      return;
    }

    const criteriaFields = Object.entries(fields).reduce<
      Record<string, CompanyCriteriaFieldValue>
    >((acc, [fieldName, draft]) => {
      const value = draft.value.trim();
      if (!value) return acc;

      acc[fieldName] = {
        value,
        confidence: draft.confidence,
        notes: draft.notes.trim() || undefined,
      };
      return acc;
    }, {});

    onSubmit({
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      slug: toSlug(trimmedName),
      name: trimmedName,
      subsectorId,
      countryIds: [],
      description: description.trim(),
      website: website.trim() || undefined,
      criteriaFields,
    });

    setName("");
    setWebsite("");
    setDescription("");
    setSubsectorId("");
    setNameError(false);
    setFields(buildInitialFields());
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>
          Company Name <span style={{ color: "#ef4444" }}>*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError(false);
          }}
          placeholder="e.g. Acme Energy Ltd"
          autoFocus={autoFocus}
          style={{
            ...inputStyle,
            borderColor: nameError ? "#ef4444" : GLOBE_COLORS.panelBorder,
          }}
        />
        {nameError && (
          <p style={{ margin: "5px 0 0", fontSize: 11, color: "#ef4444" }}>
            Company name is required.
          </p>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Subsector</label>
          <select
            value={subsectorId}
            onChange={(e) => setSubsectorId(e.target.value)}
            style={inputStyle}
          >
            <option value="">Unknown</option>
            <option value="paygo">PAYGo Solar</option>
            <option value="mini_grid">Mini-Grid</option>
          </select>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Website</label>
          <input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://"
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={labelStyle}>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Business model, footprint, or investment context"
          style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }}
        />
      </div>

      {FIELD_GROUPS.map((group) => (
        <section key={group.title} style={{ marginBottom: 22 }}>
          <h3
            style={{
              margin: "0 0 10px",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: GLOBE_COLORS.textMuted,
            }}
          >
            {group.title}
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {group.fields.map((fieldName) => {
              const field = fields[fieldName];
              return (
                <div
                  key={fieldName}
                  style={{
                    padding: 10,
                    background: "rgba(0,0,0,0.18)",
                    border: `1px solid ${GLOBE_COLORS.panelBorder}`,
                    borderRadius: 6,
                  }}
                >
                  <label style={labelStyle}>{formatFieldName(fieldName)}</label>
                  <textarea
                    value={field.value}
                    onChange={(e) =>
                      updateField(fieldName, { value: e.target.value })
                    }
                    rows={2}
                    placeholder="Value or evidence note"
                    style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }}
                  />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "120px 1fr",
                      gap: 8,
                      marginTop: 8,
                    }}
                  >
                    <select
                      value={field.confidence}
                      onChange={(e) =>
                        updateField(fieldName, {
                          confidence: e.target.value as ConfidenceLevel,
                        })
                      }
                      style={inputStyle}
                    >
                      {CONFIDENCE_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={field.notes}
                      onChange={(e) =>
                        updateField(fieldName, { notes: e.target.value })
                      }
                      placeholder="Optional note"
                      style={inputStyle}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <button
        type="submit"
        style={{
          width: "100%",
          background: GLOBE_COLORS.highlight,
          color: "#fff",
          border: "none",
          borderRadius: 6,
          padding: "11px 0",
          fontSize: 13,
          fontWeight: 700,
          cursor: "pointer",
          letterSpacing: "0.05em",
          fontFamily: "inherit",
        }}
      >
        {submitLabel}
      </button>
    </form>
  );
}
