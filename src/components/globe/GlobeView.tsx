"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { publicEquities } from "@/data/assets/publicEquities.seed";
import { bonds } from "@/data/assets/bonds.seed";
import { emergingMarketData } from "@/data/assets/emData.seed";
import { funds } from "@/data/assets/funds.seed";
import { buildCountryIndex } from "@/lib/globe/buildCountryIndex";
import type { CountryGlobeEntry } from "@/lib/globe/buildCountryIndex";
import { ISO_NUMERIC_TO_ISO2 } from "@/lib/globe/isoNumericToIso2";
import { FIPS_TO_STATE_CODE } from "@/lib/globe/fipsToStateCode";
import { US_STATE_NAMES } from "@/lib/globe/usStateNames";
import { GLOBE_COLORS } from "@/lib/globe/globeColors";
import {
  ActiveLens,
  LENS_OPTIONS,
  buildDynamicHighlightSet,
} from "@/lib/globe/assetLens";
import type { Company } from "@/lib/claims/claimTypes";
import CountryPanel from "./CountryPanel";
import AddCompanyPanel from "./AddCompanyPanel";

// Module-level constants — built once, never change
const countryIndex = buildCountryIndex();

type GlobeFeature = {
  id?: string | number;
  properties: Record<string, unknown>;
  type: string;
  geometry: unknown;
};

function iso2FromFeature(feat: GlobeFeature): string {
  const id = String(feat.id ?? "");
  // US state features are tagged at load time to disambiguate from ISO numeric codes
  if (feat.properties?._isUsState) return FIPS_TO_STATE_CODE[id] ?? "";
  return ISO_NUMERIC_TO_ISO2[id] ?? "";
}

function getCountryName(iso2: string): string {
  if (US_STATE_NAMES[iso2]) return US_STATE_NAMES[iso2];
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(iso2) ?? iso2;
  } catch {
    return iso2;
  }
}

type PanelState =
  | { kind: "country"; entry: CountryGlobeEntry }
  | { kind: "add"; iso2: string; countryName: string };

export default function GlobeView() {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const geoFeaturesRef = useRef<GlobeFeature[]>([]);
  const activeLensRef = useRef<ActiveLens>("all");

  // Mutable highlight set — starts with seeded countries, grows as user adds companies.
  // Read by the globe's color accessor functions; mutations trigger a polygonsData refresh.
  const dynamicHighlightRef = useRef(
    buildDynamicHighlightSet(
      "all",
      countryIndex,
      publicEquities,
      bonds,
      funds,
      emergingMarketData,
    ),
  );

  // Latest user-submitted companies by iso2. Stored in a ref so the globe click
  // handler (set once on init) always sees the current value without re-binding.
  const userCompaniesRef = useRef<Map<string, Company[]>>(new Map());

  const [panelState, setPanelState] = useState<PanelState | null>(null);
  const [activeLens, setActiveLens] = useState<ActiveLens>("all");
  const [countryNotes, setCountryNotes] = useState<Map<string, string[]>>(new Map());
  const [geoReady, setGeoReady] = useState(false);

  // Toggle auto-rotate: spin when nothing is selected, pause when panel is open.
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    globe.controls().autoRotate = panelState === null;
  }, [panelState]);

  const closePanel = useCallback(() => setPanelState(null), []);

  const rebuildHighlights = useCallback((lens: ActiveLens) => {
    const nextHighlights = buildDynamicHighlightSet(
      lens,
      countryIndex,
      publicEquities,
      bonds,
      funds,
      emergingMarketData,
    );

    if (lens === "all" || lens === "private_equity") {
      for (const iso2 of userCompaniesRef.current.keys()) {
        nextHighlights.add(iso2);
      }
    }

    dynamicHighlightRef.current = nextHighlights;
    if (globeRef.current && geoFeaturesRef.current.length > 0) {
      globeRef.current.polygonsData([...geoFeaturesRef.current]);
    }
  }, []);

  useEffect(() => {
    activeLensRef.current = activeLens;
    rebuildHighlights(activeLens);
  }, [activeLens, rebuildHighlights]);

  const addCompany = useCallback(
    (iso2: string, countryName: string, company: Company) => {
      const builtIn = countryIndex.get(iso2);
      const companyForCountry: Company = {
        ...company,
        countryIds: company.countryIds.length
          ? company.countryIds
          : builtIn
            ? [builtIn.countryId]
            : company.countryIds,
      };

      // Append to the mutable ref map
      const existing = userCompaniesRef.current.get(iso2) ?? [];
      const updated = [...existing, companyForCountry];
      const next = new Map(userCompaniesRef.current);
      next.set(iso2, updated);
      userCompaniesRef.current = next;

      rebuildHighlights(activeLensRef.current);

      // Build the entry to display in CountryPanel
      const newEntry: CountryGlobeEntry = builtIn
        ? { ...builtIn, userAddedCompanies: updated }
        : {
            iso2,
            countryId: iso2.toLowerCase(),
            countryName,
            hqCompanies: [],
            primaryMarketCompanies: [],
            otherCompanies: [],
            userAddedCompanies: updated,
            profile: null,
          };

      setPanelState({ kind: "country", entry: newEntry });
    },
    [rebuildHighlights]
  );

  const addCountryNote = useCallback((iso2: string, note: string) => {
    setCountryNotes((current) => {
      const next = new Map(current);
      next.set(iso2, [...(next.get(iso2) ?? []), note]);
      return next;
    });
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    async function init(el: HTMLDivElement) {
      const [{ default: Globe }, worldRes, statesRes] = await Promise.all([
        import("globe.gl"),
        fetch("/geo/countries-110m.json"),
        fetch("/geo/us-states-topo.json"),
      ]);

      if (cancelled) return;

      const [worldTopo, statesTopo] = (await Promise.all([
        worldRes.json(),
        statesRes.json(),
      ])) as [Topology, Topology];

      // World countries — exclude US (ISO numeric 840); states replace it
      const worldFeatures = (
        feature(worldTopo, worldTopo.objects["countries"] as GeometryCollection)
          .features as GlobeFeature[]
      ).filter((f) => String(f.id) !== "840");

      // US state features — tag so iso2FromFeature uses the FIPS lookup
      const stateFeatures = (
        feature(statesTopo, statesTopo.objects["states"] as GeometryCollection)
          .features as GlobeFeature[]
      ).map((f) => ({
        ...f,
        properties: { ...f.properties, _isUsState: true },
      }));

      const geoFeatures = [...worldFeatures, ...stateFeatures];
      geoFeaturesRef.current = geoFeatures;

      if (cancelled) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const globe = new (Globe as any)(el);
      globeRef.current = globe;

      globe
        .width(el.clientWidth)
        .height(el.clientHeight)
        .backgroundColor(GLOBE_COLORS.ocean)
        .showAtmosphere(true)
        .atmosphereColor(GLOBE_COLORS.atmosphere)
        .atmosphereAltitude(0.12)
        .globeImageUrl(null)
        .polygonsData(geoFeatures)
        .polygonCapColor((feat: object) => {
          const iso2 = iso2FromFeature(feat as GlobeFeature);
          return dynamicHighlightRef.current.has(iso2)
            ? GLOBE_COLORS.lens[activeLensRef.current]
            : GLOBE_COLORS.neutral;
        })
        .polygonSideColor((feat: object) => {
          const iso2 = iso2FromFeature(feat as GlobeFeature);
          return dynamicHighlightRef.current.has(iso2)
            ? GLOBE_COLORS.lens[activeLensRef.current]
            : GLOBE_COLORS.neutralSide;
        })
        .polygonStrokeColor(() => GLOBE_COLORS.stroke)
        .polygonAltitude((feat: object) => {
          const iso2 = iso2FromFeature(feat as GlobeFeature);
          return dynamicHighlightRef.current.has(iso2) ? 0.014 : 0.005;
        })
        .onPolygonClick((feat: object) => {
          const iso2 = iso2FromFeature(feat as GlobeFeature);
          if (!iso2) return;

          const builtIn = countryIndex.get(iso2);
          const userCos = userCompaniesRef.current.get(iso2) ?? [];
          const isHighlighted = dynamicHighlightRef.current.has(iso2);

          if (builtIn || userCos.length > 0 || isHighlighted) {
            const entry: CountryGlobeEntry = builtIn
              ? { ...builtIn, userAddedCompanies: userCos }
              : {
                  iso2,
                  countryId: iso2.toLowerCase(),
                  countryName: getCountryName(iso2),
                  hqCompanies: [],
                  primaryMarketCompanies: [],
                  otherCompanies: [],
                  userAddedCompanies: userCos,
                  profile: null,
                };
            setPanelState({ kind: "country", entry });
          } else {
            setPanelState({ kind: "add", iso2, countryName: getCountryName(iso2) });
          }
        })
        .onPolygonHover((feat: object | null) => {
          el.style.cursor = feat ? "pointer" : "default";
        });

      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.4;
      globe.controls().enableZoom = true;
      globe.controls().zoomSpeed = 0.8;

      setGeoReady(true);
    }

    init(container).catch(console.error);

    const handleResize = () => {
      if (globeRef.current) {
        globeRef.current
          .width(container.clientWidth)
          .height(container.clientHeight);
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", handleResize);
      if (globeRef.current) {
        try {
          globeRef.current.renderer()?.dispose();
          container.querySelector("canvas")?.remove();
        } catch {
          // ignore disposal errors
        }
      }
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: "100vw",
        height: "100vh",
        background: GLOBE_COLORS.ocean,
        overflow: "hidden",
      }}
    >
      {!geoReady && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: GLOBE_COLORS.textMuted,
            fontSize: 14,
            letterSpacing: "0.08em",
            zIndex: 10,
          }}
        >
          Loading globe…
        </div>
      )}

      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />

      {/* Brand + nav HUD */}
      <div
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          zIndex: 20,
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: "rgba(7,13,26,0.82)",
          borderRadius: 8,
          border: `1px solid ${GLOBE_COLORS.panelBorder}`,
          padding: "8px 16px",
          backdropFilter: "blur(6px)",
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: GLOBE_COLORS.textPrimary,
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
          }}
        >
          Frontier Signal OS
        </span>
        <span
          style={{
            width: 1,
            height: 14,
            background: GLOBE_COLORS.panelBorder,
            flexShrink: 0,
          }}
        />
        <a
          href="/criteria"
          style={{
            fontSize: 12,
            color: GLOBE_COLORS.textMuted,
            textDecoration: "none",
            letterSpacing: "0.03em",
            whiteSpace: "nowrap",
          }}
        >
          Criteria
        </a>
        <span
          style={{
            width: 1,
            height: 14,
            background: GLOBE_COLORS.panelBorder,
            flexShrink: 0,
          }}
        />
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {LENS_OPTIONS.map((lens) => {
            const selected = lens.id === activeLens;
            return (
              <button
                key={lens.id}
                type="button"
                onClick={() => setActiveLens(lens.id)}
                style={{
                  border: `1px solid ${
                    selected ? GLOBE_COLORS.lens[lens.id] : GLOBE_COLORS.panelBorder
                  }`,
                  background: selected
                    ? GLOBE_COLORS.lens[lens.id]
                    : "rgba(15,23,42,0.55)",
                  color: selected ? "#fff" : GLOBE_COLORS.textMuted,
                  borderRadius: 999,
                  padding: "3px 8px",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  whiteSpace: "nowrap",
                }}
              >
                {lens.label}
              </button>
            );
          })}
        </div>
      </div>

      {geoReady && !panelState && (
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            color: GLOBE_COLORS.textMuted,
            fontSize: 12,
            letterSpacing: "0.06em",
            zIndex: 20,
            pointerEvents: "none",
          }}
        >
          Click any country to explore or add companies
        </div>
      )}

      {panelState?.kind === "country" && (
        <CountryPanel
          entry={panelState.entry}
          activeLens={activeLens}
          notes={countryNotes.get(panelState.entry.iso2) ?? []}
          onAddCompany={(company) =>
            addCompany(panelState.entry.iso2, panelState.entry.countryName, company)
          }
          onAddNote={(note) => addCountryNote(panelState.entry.iso2, note)}
          onClose={closePanel}
        />
      )}

      {panelState?.kind === "add" && (
        <AddCompanyPanel
          iso2={panelState.iso2}
          countryName={panelState.countryName}
          onAdd={(company) =>
            addCompany(panelState.iso2, panelState.countryName, company)
          }
          onClose={closePanel}
        />
      )}
    </div>
  );
}
