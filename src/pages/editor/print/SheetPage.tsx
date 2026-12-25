import { ReactNode } from "react";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { MARGIN, Orientation, PAPER } from "./sheet";

export const INK = "#111827";
export const MUTED = "#4b5563";

/** One A4 page with the project name and the date at the top. */
export default function SheetPage({
  orientation,
  name,
  description,
  children,
}: {
  orientation: Orientation;
  name: string;
  description: string;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const paper = PAPER[orientation];
  return (
    <div
      style={{
        // A hair under the page height, or browsers add an empty page.
        width: `${paper.width}mm`,
        height: `${paper.height - 0.5}mm`,
        padding: `${MARGIN}mm`,
        boxSizing: "border-box",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        background: "white",
        color: INK,
        breakInside: "avoid",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <header
        style={{
          height: "14mm",
          display: "flex",
          justifyContent: "space-between",
          gap: "8mm",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h1 className="truncate" style={{ fontSize: "6mm", fontWeight: 700 }}>
            {name}
          </h1>
          <p className="truncate" style={{ fontSize: "3.4mm", color: MUTED }}>
            {description}
          </p>
        </div>
        <p style={{ fontSize: "3.4mm", color: MUTED, whiteSpace: "nowrap" }}>
          {new Date().toLocaleDateString(
            language === "de" ? "de-DE" : "en-GB",
            { year: "numeric", month: "long", day: "numeric" }
          )}
        </p>
      </header>

      {children}
    </div>
  );
}
