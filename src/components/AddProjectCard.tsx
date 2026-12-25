import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { DEFAULT_TILE } from "../database/drawingRow";
import { supabase } from "../database/subabaseClient";
import { useLanguage } from "../i18n/LanguageProvider";
import { useAuth } from "../hooks/useAuth";

export default function AddProjectCard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const submit = async () => {
    if (projectName === "") {
      alert(t.project.nameRequired);
      return;
    }

    const { data, error } = await supabase
      .from("projects")
      .insert([
        {
          name: projectName,
          description: projectDescription,
          user_id: user?.id,
        },
      ])
      .select("id")
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    const { error: error2 } = await supabase.from("drawings").insert([
      {
        id: data.id,
        ...DEFAULT_TILE,
      },
    ]);

    if (error2) {
      alert(error2.message);
      return;
    }

    navigate("/editor/" + data.id);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="bg-stone-800 text-white rounded-lg p-6 w-96 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold">
              {t.dashboard.createText}
            </h3>

            <div className="flex flex-col gap-4 my-4">
              <label htmlFor="projectName">{t.project.name}</label>
              <input
                type="text"
                id="projectName"
                className="rounded px-3 py-2 bg-gray-400 placeholder:text-gray-600 text-black"
                placeholder={t.project.name}
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
              <label htmlFor="projectDescription">
                {t.project.description}
              </label>
              <textarea
                id="projectDescription"
                className="rounded px-3 py-2 h-24 bg-gray-400 placeholder:text-gray-600 text-black"
                placeholder={t.project.description}
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
              />

              <div className="flex justify-end gap-4">
                <button
                  className="px-4 py-2 rounded bg-red-600 hover:bg-red-700"
                  onClick={() => setIsOpen(false)}
                >
                  {t.project.cancel}
                </button>
                <button
                  className="px-4 py-2 rounded bg-green-600 hover:bg-green-700"
                  onClick={submit}
                >
                  {t.project.create}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        className="group w-72 text-left bg-slate-800 rounded-xl border border-slate-700 hover:border-teal-500/60 shadow-xl hover:scale-[102%] transition-all duration-150 overflow-hidden"
        onClick={() => setIsOpen(true)}
      >
        <MissingTile />
        <div className="px-4 py-3">
          <h2 className="text-white font-semibold">{t.dashboard.newProject}</h2>
          <p className="text-slate-400 text-sm mt-0.5">
            {t.dashboard.newProjectText}
          </p>
        </div>
      </button>
    </>
  );
}

/** A brick pattern that fades out around the one tile still to be laid. */
function MissingTile() {
  const [w, h, gap] = [64, 32, 3];
  const tiles = [-2, -1, 0, 1, 2].flatMap((row) =>
    [-3, -2, -1, 0, 1, 2, 3].map((col) => ({
      key: `${row},${col}`,
      missing: row === 0 && col === 0,
      x: (col + (row % 2 !== 0 ? 0.5 : 0)) * (w + gap) - w / 2,
      y: row * (h + gap) - h / 2,
      opacity: 0.6 - 0.09 * Math.hypot(col, row * 1.4),
    }))
  );
  return (
    <svg
      aria-hidden="true"
      viewBox="-144 -88 288 176"
      className="block w-full h-44 bg-slate-900/60"
    >
      {tiles.map(({ key, missing, x, y, opacity }) =>
        missing ? null : (
          <rect
            key={key}
            x={x}
            y={y}
            width={w}
            height={h}
            rx={2}
            fill="#0d9488"
            opacity={Math.max(opacity, 0.06)}
          />
        )
      )}
      <g className="stroke-teal-300 group-hover:stroke-white transition-colors">
        <rect
          x={-w / 2 + 1}
          y={-h / 2 + 1}
          width={w - 2}
          height={h - 2}
          rx={2}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="5 4"
        />
        <path d="M-8 0H8M0-8V8" strokeWidth={2.5} strokeLinecap="round" />
      </g>
    </svg>
  );
}
