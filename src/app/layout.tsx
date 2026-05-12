import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frontier Signal OS",
  description:
    "Africa Energy Access research with evidence-backed claims and dual scorecards.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          color: "#e6edf3",
          background: "#0d1117",
        }}
      >
        {children}
      </body>
    </html>
  );
}
