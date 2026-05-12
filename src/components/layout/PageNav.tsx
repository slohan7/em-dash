import Link from "next/link";

export function PageNav({ title }: { title: string }) {
  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "0 28px",
        height: 52,
        background: "#161b22",
        borderBottom: "1px solid #30363d",
        position: "sticky",
        top: 0,
        zIndex: 10,
        flexShrink: 0,
      }}
    >
      <Link
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12,
          color: "#8b949e",
          textDecoration: "none",
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
        }}
      >
        ← Globe
      </Link>
      <span
        style={{
          width: 1,
          height: 14,
          background: "#30363d",
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "#e6edf3",
          letterSpacing: "0.02em",
        }}
      >
        {title}
      </span>
    </nav>
  );
}
