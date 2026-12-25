import { useLanguage } from "../../../i18n/LanguageProvider";
import { Look } from "../Room3D/look";
import SheetPage, { MUTED } from "./SheetPage";
import { Orientation, photoArea } from "./sheet";

export default function PhotoSheet({
  name,
  description,
  orientation,
  look,
  image,
}: {
  name: string;
  description: string;
  orientation: Orientation;
  look: Look;
  image?: string;
}) {
  const { t } = useLanguage();
  const { width, height } = photoArea(orientation);
  return (
    <SheetPage
      orientation={orientation}
      name={name}
      description={description}
    >
      <div style={{ width: `${width}mm`, height: `${height}mm`, flexShrink: 0 }}>
        {image && (
          <img
            src={image}
            alt={t.editor.view3D}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        )}
      </div>
      <p style={{ marginTop: "3mm", fontSize: "3.2mm", color: MUTED }}>
        {t.room.materials[look.material]} · {t.room.grouts[look.grout]}
      </p>
    </SheetPage>
  );
}
