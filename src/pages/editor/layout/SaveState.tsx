import CloudDoneIcon from "@mui/icons-material/CloudDone";
import CloudOffIcon from "@mui/icons-material/CloudOff";
import SyncIcon from "@mui/icons-material/Sync";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { SaveStatus } from "../autosave";

const ICONS = { saved: CloudDoneIcon, saving: SyncIcon, error: CloudOffIcon };
const COLORS = {
  saved: "text-slate-400",
  saving: "text-slate-300",
  error: "text-red-400",
};

/** Tells whether the changes are stored; after a failure a click tries again. */
export default function SaveState({
  status,
  retry,
}: {
  status: SaveStatus;
  retry: () => void;
}) {
  const { t } = useLanguage();
  const Icon = ICONS[status];
  const label = t.editor.saveStatus[status];
  const content = (
    <>
      <Icon style={{ fontSize: "1.5rem" }} />
      <span className="hidden md:block text-xs font-medium whitespace-nowrap">
        {label}
      </span>
    </>
  );
  // The fixed width keeps the buttons next to it in place.
  const cls = `flex flex-col items-center gap-0.5 md:w-20 ${COLORS[status]}`;
  return (
    <div role="status" aria-label={label} title={label}>
      {status === "error" ? (
        <button className={cls} aria-label={label} onClick={retry}>
          {content}
        </button>
      ) : (
        <div className={cls}>{content}</div>
      )}
    </div>
  );
}
