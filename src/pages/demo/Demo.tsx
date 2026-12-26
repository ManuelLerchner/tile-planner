import { useCallback, useRef, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageProvider";
import { usePageMeta } from "../../hooks/usePageMeta";
import { Plan } from "../../types/Plan";
import TopBar from "../../components/TopBar";
import PlanEditor from "../editor/PlanEditor";
import { Template, TEMPLATES } from "./templates";

const storageKey = (id: string) => "tile-planner-demo-" + id;

function loadPlan({ id, plan }: Template): Plan {
  try {
    const stored = localStorage.getItem(storageKey(id));
    return stored ? { ...plan, ...JSON.parse(stored) } : plan;
  } catch {
    return plan;
  }
}

export default function Demo() {
  const { template: id } = useParams();
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) return <Navigate to={`/demo/${TEMPLATES[0].id}`} replace />;
  return <DemoEditor key={template.id} template={template} />;
}

function DemoEditor({ template }: { template: Template }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { name, description } = t.demo.templates[template.id];
  const [plan, setPlan] = useState(() => loadPlan(template));
  const [version, setVersion] = useState(0);
  const shown = useRef(version);

  usePageMeta({
    title: t.demo.pageTitle(name),
    description: t.demo.pageDescription(description),
    path: `/demo/${template.id}`,
  });

  const save = useCallback(
    async (edited: Plan) => {
      // The editor that a reset replaces still saves its last change.
      if (shown.current !== version) return;
      localStorage.setItem(storageKey(template.id), JSON.stringify(edited));
    },
    [template.id, version]
  );

  const reset = () => {
    localStorage.removeItem(storageKey(template.id));
    setPlan(template.plan);
    shown.current = version + 1;
    setVersion(shown.current);
  };

  return (
    <PlanEditor
      key={version}
      initialPlan={plan}
      initialLook={template.look}
      name={name}
      description={description}
      onSave={save}
      header={<TopBar page="demo" />}
      banner={
        <div className="bg-teal-700 text-white text-sm px-3 md:px-6 py-2 flex items-center gap-3">
          <label className="flex items-center gap-2 font-semibold">
            <span className="hidden md:inline">{t.demo.label}</span>
            <select
              aria-label={t.demo.label}
              className="bg-teal-800 border border-teal-600 rounded-lg px-2 py-1 font-normal"
              value={template.id}
              onChange={(e) => navigate("/demo/" + e.target.value)}
            >
              {TEMPLATES.map(({ id }) => (
                <option key={id} value={id}>
                  {t.demo.templates[id].name}
                </option>
              ))}
            </select>
          </label>
          <button className="underline" onClick={reset}>
            {t.demo.reset}
          </button>
          <span className="hidden md:inline">{t.demo.note}</span>
        </div>
      }
    />
  );
}
