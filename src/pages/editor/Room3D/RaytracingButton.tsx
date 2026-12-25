import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { useLanguage } from "../../../i18n/LanguageProvider";

/** Turns ray tracing on and off; off by default, as it can block slow GPUs. */
export default function RaytracingButton({
  active,
  onClick,
}: {
  active: boolean;
  onClick: () => void;
}) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-amber-600 hover:bg-amber-700"
          : "bg-slate-700 hover:bg-slate-600"
      }`}
      onClick={onClick}
    >
      <WarningAmberIcon
        className={active ? "" : "text-amber-400"}
        style={{ fontSize: "1.1rem" }}
      />
      {active ? t.room.stopRaytracing : t.room.startRaytracing}
    </button>
  );
}
