import React from "react";
import LanguageSwitch from "../../../components/LanguageSwitch";
import { useLanguage } from "../../../i18n/LanguageProvider";
import HomeIcon from "@mui/icons-material/Home";
import LocalPrintshopIcon from "@mui/icons-material/LocalPrintshop";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import GridOnIcon from "@mui/icons-material/GridOn";
import ViewInArIcon from "@mui/icons-material/ViewInAr";
import SaveIcon from "@mui/icons-material/Save";
import HelpIcon from "@mui/icons-material/Help";
import { Edit } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

export default function TopBar({
  showSiteLinks,
  onPrint,
  onEditDetails,
  setShowHelp,
  show3D,
  setShow3D,
  showCutPlan,
  setShowCutPlan,
  save,
}: {
  /** Home and language; off when the page has its own navigation. */
  showSiteLinks: boolean;
  onPrint: () => void;
  onEditDetails?: () => void;
  show3D: boolean;
  setShow3D: (show: boolean) => void;
  showCutPlan: boolean;
  setShowCutPlan: (show: boolean) => void;
  setShowHelp: React.Dispatch<React.SetStateAction<boolean>>;
  save?: () => Promise<void>;
}) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const Action = ({
    icon,
    label,
    onClick,
  }: {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
  }) => (
    <button
      className="flex flex-col items-center gap-0.5 cursor-pointer hover:text-teal-400 text-slate-300 transition-colors hover:scale-105"
      aria-label={label}
      onClick={onClick}
    >
      {icon}
      <span className="hidden md:block text-xs font-medium">{label}</span>
    </button>
  );

  return (
    <div className="bg-slate-800 border-b border-slate-700 text-white h-12 md:h-16 flex flex-row items-center justify-between px-3 md:px-6 flex-shrink-0">
      <div className="flex items-center gap-3 md:gap-6">
        {showSiteLinks && (
          <Action
            icon={<HomeIcon style={{ fontSize: "1.5rem" }} />}
            label={t.editor.home}
            onClick={() => navigate("/")}
          />
        )}
        {onEditDetails && (
          <Action
            icon={<Edit style={{ fontSize: "1.5rem" }} />}
            label={t.editor.edit}
            onClick={onEditDetails}
          />
        )}
        <Action
          icon={<HelpIcon style={{ fontSize: "1.5rem" }} />}
          label={t.editor.help}
          onClick={() => setShowHelp(true)}
        />
        {showSiteLinks && <LanguageSwitch />}
      </div>

      <div className="flex items-center gap-3 md:gap-6">
        <Action
          icon={
            show3D ? (
              <GridOnIcon style={{ fontSize: "1.5rem" }} />
            ) : (
              <ViewInArIcon style={{ fontSize: "1.5rem" }} />
            )
          }
          label={show3D ? t.editor.view2D : t.editor.view3D}
          onClick={() => setShow3D(!show3D)}
        />
        <Action
          icon={<ContentCutIcon style={{ fontSize: "1.5rem" }} />}
          label={t.editor.cutPlan}
          onClick={() => setShowCutPlan(!showCutPlan)}
        />
        <Action
          icon={<LocalPrintshopIcon style={{ fontSize: "1.5rem" }} />}
          label={t.editor.print}
          onClick={onPrint}
        />
        {save && (
          <Action
            icon={<SaveIcon style={{ fontSize: "1.5rem" }} />}
            label={t.editor.save}
            onClick={async () => {
              try {
                await save();
                alert(t.editor.saved);
              } catch (error) {
                alert(`${t.editor.saveError} ${(error as Error).message}`);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
