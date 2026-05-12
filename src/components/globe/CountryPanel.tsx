"use client";

import { useState, useEffect } from "react";
import type { CountryGlobeEntry } from "@/lib/globe/buildCountryIndex";
import type {
  Bond,
  Company,
  CountryProfile,
  EmergingMarketData,
  Fund,
  PublicEquity,
} from "@/lib/claims/claimTypes";
import type { IntelItem } from "@/lib/intel/types";
import type { ActiveLens } from "@/lib/globe/assetLens";
import { getBondsByCountry } from "@/lib/data/getBondsByCountry";
import { getEmDataByCountry } from "@/lib/data/getEmDataByCountry";
import { getFundsByFocusRegion } from "@/lib/data/getFundsByFocusRegion";
import { getPublicEquitiesByCountry } from "@/lib/data/getPublicEquitiesByCountry";
import { CompanySnapshot } from "@/components/company/CompanySnapshot";
import { GLOBE_COLORS } from "@/lib/globe/globeColors";
import { CompanyCriteriaForm } from "./CompanyCriteriaForm";

interface Props {
  entry: CountryGlobeEntry;
  activeLens: ActiveLens;
  notes: string[];
  onAddCompany: (company: Company) => void;
  onAddNote: (note: string) => void;
  onClose: () => void;
}

const PANEL_WIDTH = 400;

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

function Badge({ label, colors }: { label: string; colors: { bg: string; text: string } }) {
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        background: colors.bg,
        color: colors.text,
        padding: "2px 7px",
        borderRadius: 4,
        marginLeft: 8,
        flexShrink: 0,
      }}
    >
      {label}
    </span>
  );
}

function CompanyRow({
  company,
  badge,
  badgeColors,
}: {
  company: Company;
  badge: string;
  badgeColors: { bg: string; text: string };
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      style={{
        borderBottom: `1px solid ${GLOBE_COLORS.panelBorder}`,
        paddingBottom: 12,
        marginBottom: 12,
      }}
    >
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{
          all: "unset",
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", minWidth: 0 }}>
          <span
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: GLOBE_COLORS.textPrimary,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {company.name}
          </span>
          <Badge label={badge} colors={badgeColors} />
        </div>
        <span
          style={{
            color: GLOBE_COLORS.textMuted,
            fontSize: 11,
            marginLeft: 8,
            flexShrink: 0,
            transition: "transform 0.15s",
            display: "inline-block",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
          }}
        >
          ▼
        </span>
      </button>

      {expanded && (
        <div
          style={{
            marginTop: 12,
            padding: 14,
            background: "rgba(0,0,0,0.3)",
            borderRadius: 8,
            border: `1px solid ${GLOBE_COLORS.panelBorder}`,
          }}
        >
          <CompanySnapshot company={company} />
          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-block",
                marginTop: 10,
                fontSize: 12,
                color: "#60a5fa",
                textDecoration: "none",
              }}
            >
              {company.website} ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function CompanySection({
  title,
  companies,
  badge,
  badgeColors,
}: {
  title: string;
  companies: Company[];
  badge: string;
  badgeColors: { bg: string; text: string };
}) {
  if (companies.length === 0) return null;
  return (
    <section style={{ marginBottom: 24 }}>
      <h3
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: GLOBE_COLORS.textMuted,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          marginBottom: 12,
          marginTop: 0,
        }}
      >
        {title}
      </h3>
      {companies.map((c) => (
        <CompanyRow key={c.id} company={c} badge={badge} badgeColors={badgeColors} />
      ))}
    </section>
  );
}

// ─── Recent Intelligence ────────────────────────────────────────────────────

const TYPE_BADGE: Record<
  IntelItem["type"],
  { label: string; bg: string; color: string }
> = {
  legislative: { label: "Legislation", bg: "#422006", color: "#fbbf24" },
  company: { label: "Company", bg: "#1e3a5f", color: "#93c5fd" },
  news: { label: "News", bg: "#1e293b", color: "#94a3b8" },
};

function formatAge(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / 86_400_000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function RecentIntel({ iso2, lens }: { iso2: string; lens?: string }) {
  const [items, setItems] = useState<IntelItem[]>([]);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    const query = lens && lens !== "all" ? `?lens=${encodeURIComponent(lens)}` : "";
    setStatus("loading");
    fetch(`/api/country-intel/${iso2}${query}`)
      .then((r) => {
        if (!r.ok) throw new Error("fetch failed");
        return r.json();
      })
      .then((data) => {
        setItems(data.items ?? []);
        setStatus("done");
      })
      .catch(() => setStatus("error"));
  }, [iso2, lens]);

  const subheadStyle: React.CSSProperties = {
    fontSize: 10,
    fontWeight: 700,
    color: GLOBE_COLORS.textMuted,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    marginBottom: 10,
    marginTop: 16,
  };

  if (status === "loading") {
    return (
      <div>
        <div style={subheadStyle}>Recent Intelligence</div>
        <p style={{ fontSize: 12, color: GLOBE_COLORS.textMuted, margin: 0 }}>
          Fetching latest updates…
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div>
        <div style={subheadStyle}>Recent Intelligence</div>
        <p style={{ fontSize: 12, color: GLOBE_COLORS.textMuted, margin: 0 }}>
          Could not load recent items.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <div style={subheadStyle}>Recent Intelligence</div>
        <p style={{ fontSize: 12, color: GLOBE_COLORS.textMuted, margin: 0 }}>
          No recent items found.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={subheadStyle}>Recent Intelligence</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((item) => {
          const badge = TYPE_BADGE[item.type];
          return (
            <div
              key={item.url}
              style={{
                padding: "10px 12px",
                background: "rgba(0,0,0,0.2)",
                borderRadius: 6,
                border: `1px solid ${GLOBE_COLORS.panelBorder}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    background: badge.bg,
                    color: badge.color,
                    padding: "2px 6px",
                    borderRadius: 3,
                    flexShrink: 0,
                  }}
                >
                  {badge.label}
                </span>
                <span style={{ fontSize: 10, color: GLOBE_COLORS.textMuted, marginLeft: "auto", flexShrink: 0 }}>
                  {formatAge(item.date)}
                </span>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 12,
                  color: "#e2e8f0",
                  textDecoration: "none",
                  lineHeight: 1.5,
                  display: "block",
                }}
              >
                {item.title}
              </a>
              <div style={{ fontSize: 10, color: GLOBE_COLORS.textMuted, marginTop: 4 }}>
                {item.source}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Country Intelligence accordion ─────────────────────────────────────────

function ProfileSection({
  profile,
  iso2,
  intelLens,
  notes,
  onAddNote,
}: {
  profile: CountryProfile | null;
  iso2: string;
  intelLens?: string;
  notes: string[];
  onAddNote: (note: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draftNote, setDraftNote] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draftNote.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setDraftNote("");
  }

  return (
    <div
      style={{
        marginBottom: 24,
        padding: 14,
        background: "rgba(0,0,0,0.25)",
        borderRadius: 8,
        border: `1px solid ${GLOBE_COLORS.panelBorder}`,
      }}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          all: "unset",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: GLOBE_COLORS.textMuted,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          Country Intelligence
        </span>
        <span
          style={{
            color: GLOBE_COLORS.textMuted,
            fontSize: 11,
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            display: "inline-block",
          }}
        >
          ▼
        </span>
      </button>

      {open && (
        <div style={{ marginTop: 12 }}>
          {profile && (
            <>
              {profile.legislation?.summary && (
                <div style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: GLOBE_COLORS.textMuted,
                      letterSpacing: "0.08em",
                      marginBottom: 4,
                    }}
                  >
                    Legislation
                  </div>
                  <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.6 }}>
                    {profile.legislation.summary}
                  </p>
                  {profile.legislation.keyPolicies && (
                    <ul
                      style={{
                        margin: "6px 0 0 0",
                        paddingLeft: 16,
                        fontSize: 11,
                        color: GLOBE_COLORS.textMuted,
                        lineHeight: 1.8,
                      }}
                    >
                      {profile.legislation.keyPolicies.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {profile.capitalAvailability && (
                <div style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: GLOBE_COLORS.textMuted,
                      letterSpacing: "0.08em",
                      marginBottom: 4,
                    }}
                  >
                    Capital Availability
                  </div>
                  <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.6 }}>
                    {profile.capitalAvailability}
                  </p>
                </div>
              )}

              {profile.aiRegulation && (
                <div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: GLOBE_COLORS.textMuted,
                      letterSpacing: "0.08em",
                      marginBottom: 4,
                    }}
                  >
                    AI / Data Regulation
                  </div>
                  <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.6 }}>
                    {profile.aiRegulation}
                  </p>
                </div>
              )}

              {profile.notes && (
                <div style={{ marginTop: 10 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: GLOBE_COLORS.textMuted,
                      letterSpacing: "0.08em",
                      marginBottom: 4,
                    }}
                  >
                    Notes
                  </div>
                  <p style={{ fontSize: 12, color: "#94a3b8", margin: 0, lineHeight: 1.6 }}>
                    {profile.notes}
                  </p>
                </div>
              )}
            </>
          )}

          {profile && (
            <div
              style={{
                height: 1,
                background: GLOBE_COLORS.panelBorder,
                margin: "16px 0",
              }}
            />
          )}

          <form onSubmit={handleSubmit} style={{ marginBottom: 18 }}>
            <label style={labelStyle}>Add Note</label>
            <textarea
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              rows={3}
              placeholder="Capture a country-level diligence note..."
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }}
            />
            <button
              type="submit"
              disabled={!draftNote.trim()}
              style={{
                marginTop: 8,
                width: "100%",
                background: draftNote.trim()
                  ? GLOBE_COLORS.highlight
                  : "rgba(100,116,139,0.28)",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                padding: "9px 0",
                fontSize: 12,
                fontWeight: 700,
                cursor: draftNote.trim() ? "pointer" : "not-allowed",
                fontFamily: "inherit",
              }}
            >
              Add Note
            </button>
          </form>

          {notes.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <div style={labelStyle}>Added Notes</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {notes.map((note, index) => (
                  <p
                    key={`${note}-${index}`}
                    style={{
                      margin: 0,
                      padding: "9px 10px",
                      background: "rgba(0,0,0,0.22)",
                      border: `1px solid ${GLOBE_COLORS.panelBorder}`,
                      borderRadius: 6,
                      color: "#cbd5e1",
                      fontSize: 12,
                      lineHeight: 1.55,
                    }}
                  >
                    {note}
                  </p>
                ))}
              </div>
            </div>
          )}

          <RecentIntel iso2={iso2} lens={intelLens} />
        </div>
      )}
    </div>
  );
}

function mapActiveLensToIntelLens(activeLens: ActiveLens) {
  if (activeLens === "public_equity") return "equity";
  if (activeLens === "bonds") return "bonds";
  return "all";
}

function AddCompanyInline({ onAddCompany }: { onAddCompany: (company: Company) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <section style={{ marginBottom: 24 }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          background: "rgba(34,197,94,0.12)",
          color: "#bbf7d0",
          border: `1px solid rgba(34,197,94,0.35)`,
          borderRadius: 6,
          padding: "10px 12px",
          fontSize: 12,
          fontWeight: 700,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        Add Company
      </button>

      {open && (
        <div
          style={{
            marginTop: 12,
            padding: 14,
            background: "rgba(0,0,0,0.25)",
            border: `1px solid ${GLOBE_COLORS.panelBorder}`,
            borderRadius: 8,
          }}
        >
          <CompanyCriteriaForm
            submitLabel="Add Company"
            onSubmit={(company) => {
              onAddCompany(company);
              setOpen(false);
            }}
          />
        </div>
      )}
    </section>
  );
}

function formatUsd(value?: number) {
  if (value === undefined) return "n/a";
  if (value >= 1_000_000_000_000) return `$${(value / 1_000_000_000_000).toFixed(1)}T`;
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M`;
  return `$${value.toLocaleString()}`;
}

function formatPct(value?: number) {
  return value === undefined ? "n/a" : `${value.toFixed(1)}%`;
}

function ratingTone(rating?: string) {
  if (!rating) return { bg: "#21262d", text: "#8b949e" };
  const upper = rating.toUpperCase();
  if (/^(AAA|AA|A|BBB|BAA|AAA|AA1|AA2|AA3|A1|A2|A3|BAA1|BAA2|BAA3)/.test(upper)) {
    return { bg: "#122116", text: "#86efac" };
  }
  if (/^(BB|B|BA|B1|B2|B3)/.test(upper)) {
    return { bg: "#2f2105", text: "#fbbf24" };
  }
  if (/^(CCC|CC|C|CAA|CA)/.test(upper)) {
    return { bg: "#3b1010", text: "#fca5a5" };
  }
  return { bg: "#21262d", text: "#8b949e" };
}

function RatingBadge({ label, rating }: { label: string; rating?: string }) {
  const tone = ratingTone(rating);
  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        background: tone.bg,
        color: tone.text,
        borderRadius: 4,
        padding: "2px 6px",
        whiteSpace: "nowrap",
      }}
    >
      {label}: {rating ?? "NR"}
    </span>
  );
}

function AssetSectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      style={{
        fontSize: 10,
        fontWeight: 700,
        color: GLOBE_COLORS.textMuted,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        marginBottom: 12,
        marginTop: 0,
      }}
    >
      {children}
    </h3>
  );
}

function PublicEquityRow({ equity }: { equity: PublicEquity }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${GLOBE_COLORS.panelBorder}`, paddingBottom: 10 }}>
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{
          all: "unset",
          cursor: "pointer",
          width: "100%",
          display: "grid",
          gridTemplateColumns: "54px 1fr",
          gap: 10,
          boxSizing: "border-box",
        }}
      >
        <span
          style={{
            alignSelf: "start",
            justifySelf: "start",
            fontSize: 10,
            fontWeight: 800,
            color: "#bfdbfe",
            background: "#1e3a8a",
            borderRadius: 4,
            padding: "3px 6px",
          }}
        >
          {equity.ticker}
        </span>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 13, fontWeight: 700 }}>
            {equity.name}
          </span>
          <span style={{ display: "block", marginTop: 3, fontSize: 11, color: GLOBE_COLORS.textMuted }}>
            {equity.exchange} | {equity.sector} | {formatUsd(equity.marketCapUsd)}
          </span>
        </span>
      </button>
      {expanded && equity.analystNotes && (
        <p style={{ margin: "8px 0 0 64px", fontSize: 12, color: "#cbd5e1", lineHeight: 1.55 }}>
          {equity.analystNotes}
        </p>
      )}
    </div>
  );
}

function PublicEquitySection({ equities }: { equities: PublicEquity[] }) {
  if (!equities.length) return null;
  return (
    <section style={{ marginBottom: 24 }}>
      <AssetSectionTitle>Listed Equities</AssetSectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {equities.map((equity) => (
          <PublicEquityRow key={equity.id} equity={equity} />
        ))}
      </div>
    </section>
  );
}

function BondRow({ bond }: { bond: Bond }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${GLOBE_COLORS.panelBorder}`, paddingBottom: 10 }}>
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{
          all: "unset",
          cursor: "pointer",
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
          boxSizing: "border-box",
        }}
      >
        <span style={{ minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 13, fontWeight: 700 }}>
            {bond.issuerName}
          </span>
          <span style={{ display: "block", marginTop: 3, fontSize: 11, color: GLOBE_COLORS.textMuted }}>
            {bond.couponPct ? `${bond.couponPct.toFixed(2)}%` : "Coupon n/a"} |{" "}
            {bond.maturityDate ?? "Maturity n/a"} | {bond.currency}
          </span>
        </span>
        <span
          style={{
            alignSelf: "start",
            fontSize: 10,
            color: "#fef3c7",
            background: "#422006",
            borderRadius: 4,
            padding: "3px 6px",
            whiteSpace: "nowrap",
            textTransform: "capitalize",
          }}
        >
          {bond.bondType}
        </span>
      </button>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
        <RatingBadge label="Moody's" rating={bond.moodyRating} />
        <RatingBadge label="S&P" rating={bond.spRating} />
        <RatingBadge label="Fitch" rating={bond.fitchRating} />
      </div>
      {expanded && bond.analystNotes && (
        <p style={{ margin: "8px 0 0", fontSize: 12, color: "#cbd5e1", lineHeight: 1.55 }}>
          {bond.analystNotes}
        </p>
      )}
    </div>
  );
}

function BondSection({ bonds }: { bonds: Bond[] }) {
  if (!bonds.length) return null;
  return (
    <section style={{ marginBottom: 24 }}>
      <AssetSectionTitle>Fixed Income</AssetSectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {bonds.map((bond) => (
          <BondRow key={bond.id} bond={bond} />
        ))}
      </div>
    </section>
  );
}

function FundSection({ funds }: { funds: Fund[] }) {
  if (!funds.length) return null;
  return (
    <section style={{ marginBottom: 24 }}>
      <AssetSectionTitle>Funds & ETFs</AssetSectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {funds.map((fund) => (
          <div
            key={fund.id}
            style={{
              borderBottom: `1px solid ${GLOBE_COLORS.panelBorder}`,
              paddingBottom: 10,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>
                  {fund.ticker ? `${fund.ticker} | ` : ""}
                  {fund.name}
                </div>
                <div style={{ marginTop: 3, fontSize: 11, color: GLOBE_COLORS.textMuted }}>
                  {formatUsd(fund.aumUsd)} AUM | {formatPct(fund.expenseRatioPct)} expense
                </div>
              </div>
              <span
                style={{
                  alignSelf: "start",
                  fontSize: 10,
                  color: "#e9d5ff",
                  background: "#3b0764",
                  borderRadius: 4,
                  padding: "3px 6px",
                  whiteSpace: "nowrap",
                }}
              >
                {fund.fundStructure.replace(/_/g, " ")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function MacroSnapshot({ emData }: { emData: EmergingMarketData | null }) {
  const [expanded, setExpanded] = useState(false);
  if (!emData) return null;

  const rating = emData.sovereignRating;
  const metrics = [
    { label: "Currency", value: emData.currencyCode ?? "n/a" },
    { label: "Inflation", value: formatPct(emData.inflationPct) },
    { label: "GDP Growth", value: formatPct(emData.gdpGrowthPct) },
    { label: "Debt/GDP", value: formatPct(emData.debtToGdpPct) },
    { label: "FX Regime", value: emData.fxRegime?.replace(/_/g, " ") ?? "n/a" },
    { label: "IMF Program", value: emData.imfProgramActive ? "Active" : "No" },
  ];

  return (
    <section style={{ marginBottom: 24 }}>
      <button
        onClick={() => setExpanded((v) => !v)}
        style={{
          all: "unset",
          cursor: "pointer",
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        <AssetSectionTitle>Macro Snapshot</AssetSectionTitle>
        <span style={{ color: GLOBE_COLORS.textMuted, fontSize: 11 }}>
          {expanded ? "Hide" : "Show"}
        </span>
      </button>
      {expanded && (
        <div
          style={{
            padding: 12,
            border: `1px solid ${GLOBE_COLORS.panelBorder}`,
            borderRadius: 8,
            background: "rgba(0,0,0,0.22)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            <RatingBadge label="Moody's" rating={rating?.moodys} />
            <RatingBadge label="S&P" rating={rating?.sp} />
            <RatingBadge label="Fitch" rating={rating?.fitch} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {metrics.map((metric) => (
              <div key={metric.label}>
                <div style={{ fontSize: 10, color: GLOBE_COLORS.textMuted }}>
                  {metric.label}
                </div>
                <div style={{ fontSize: 13, color: GLOBE_COLORS.textPrimary }}>
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
          {emData.notes && (
            <p style={{ margin: "12px 0 0", fontSize: 12, color: "#cbd5e1", lineHeight: 1.55 }}>
              {emData.notes}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

export default function CountryPanel({
  entry,
  activeLens,
  notes,
  onAddCompany,
  onAddNote,
  onClose,
}: Props) {
  const totalCompanies =
    entry.hqCompanies.length +
    entry.primaryMarketCompanies.length +
    entry.otherCompanies.length +
    entry.userAddedCompanies.length;
  const publicEquityItems = getPublicEquitiesByCountry(entry.iso2);
  const bondItems = getBondsByCountry(entry.iso2);
  const fundItems = getFundsByFocusRegion(entry.iso2);
  const emData = getEmDataByCountry(entry.iso2);
  const showPrivateEquity = activeLens === "all" || activeLens === "private_equity";
  const showPublicEquity = activeLens === "all" || activeLens === "public_equity";
  const showBonds = activeLens === "all" || activeLens === "bonds";
  const showFunds = activeLens === "all" || activeLens === "funds";
  const showEmergingMarket =
    activeLens === "all" || activeLens === "emerging_market";
  const intelLens = mapActiveLensToIntelLens(activeLens);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        width: PANEL_WIDTH,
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
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
              {entry.countryName}
            </h2>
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
              {entry.iso2}
            </span>
          </div>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: 12,
              color: GLOBE_COLORS.textMuted,
            }}
          >
            {totalCompanies} compan{totalCompanies === 1 ? "y" : "ies"} tracked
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
        style={{ height: 1, background: GLOBE_COLORS.panelBorder, marginBottom: 20 }}
      />

      {showPublicEquity && <PublicEquitySection equities={publicEquityItems} />}
      {showBonds && <BondSection bonds={bondItems} />}
      {showFunds && <FundSection funds={fundItems} />}
      {showEmergingMarket && <MacroSnapshot emData={emData} />}
      {!showPrivateEquity && <RecentIntel iso2={entry.iso2} lens={intelLens} />}

      {showPrivateEquity && (
        <>
          <ProfileSection
            profile={entry.profile}
            iso2={entry.iso2}
            intelLens={intelLens}
            notes={notes}
            onAddNote={onAddNote}
          />

          <AddCompanyInline onAddCompany={onAddCompany} />

          <CompanySection
            title="Headquartered Here"
            companies={entry.hqCompanies}
            badge="HQ"
            badgeColors={GLOBE_COLORS.badgeHq}
          />
          <CompanySection
            title="Primary Market Here"
            companies={entry.primaryMarketCompanies}
            badge="Market"
            badgeColors={GLOBE_COLORS.badgeMarket}
          />
          <CompanySection
            title="Also Operating Here"
            companies={entry.otherCompanies}
            badge="Operates"
            badgeColors={GLOBE_COLORS.badgeOther}
          />
          <CompanySection
            title="User Added"
            companies={entry.userAddedCompanies}
            badge="Added"
            badgeColors={GLOBE_COLORS.badgeUserAdded}
          />
        </>
      )}
    </div>
  );
}
