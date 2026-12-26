import { useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  DEFAULT_LANGUAGE,
  Language,
  TRANSLATIONS,
  useLanguage,
} from "../../i18n/LanguageProvider";
import { Translation } from "../../i18n/en";
import { useAuth } from "../../hooks/useAuth";
import { usePageMeta } from "../../hooks/usePageMeta";
import TopBar from "../../components/TopBar";
import PlanPreview from "../../components/PlanPreview";
import { TEMPLATES } from "../demo/templates";
import { ALTERNATES, PATHS } from "./paths";

function Gallery({
  title,
  text,
  items,
  columns,
}: Translation["landing"]["patterns"] & {
  /** Grid columns on wide screens. */
  columns: string;
}) {
  return (
    <section className="py-10">
      <h2 className="text-2xl font-semibold mb-2">{title}</h2>
      <p className="text-slate-300 mb-6 max-w-2xl">{text}</p>
      <div className={"grid sm:grid-cols-2 gap-6 " + columns}>
        {items.map(({ image, name, alt, text }) => (
          <figure key={image}>
            <img
              src={image}
              alt={alt}
              width={1200}
              height={900}
              loading="lazy"
              className="rounded-lg w-full h-auto"
            />
            <figcaption className="mt-3">
              <h3 className="font-semibold">{name}</h3>
              <p className="text-sm text-slate-300">{text}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function Landing({ lang }: { lang: Language }) {
  const { user } = useAuth();
  const { state } = useLocation();
  const { language, setLanguage } = useLanguage();
  const { landing: text, demo } = TRANSLATIONS[lang];

  usePageMeta({
    title: text.title,
    description: text.description,
    path: PATHS[lang],
    alternates: ALTERNATES,
  });

  // Whoever arrives on the English page, e.g. from a search, wants English.
  useEffect(() => {
    if (lang !== DEFAULT_LANGUAGE) setLanguage(lang);
  }, [lang, setLanguage]);

  if (user && !state?.stay) return <Navigate to="/dashboard" replace />;
  // The bare domain leads to the language chosen earlier.
  if (lang === DEFAULT_LANGUAGE && language !== lang) {
    return <Navigate to={PATHS[language]} state={state} replace />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <TopBar page="landing" />

      <main className="max-w-6xl mx-auto px-6 pb-20">
        <section className="grid md:grid-cols-2 gap-10 items-center py-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-5">
              {text.heading}
            </h1>
            <p className="text-lg text-slate-300 mb-8">{text.intro}</p>
            <Link
              to={"/demo/" + TEMPLATES[0].id}
              className="inline-block px-6 py-3 rounded-lg bg-teal-600 hover:bg-teal-700 font-semibold transition-colors"
            >
              {text.start}
            </Link>
          </div>
          <img
            src="/tile-planner-3d.jpg"
            alt={text.imageAlt}
            width={1200}
            height={630}
            className="rounded-xl w-full h-auto"
          />
        </section>

        <section className="py-10">
          <h2 className="text-2xl font-semibold mb-6">{text.templates}</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {TEMPLATES.map((template) => {
              const { name, description } = demo.templates[template.id];
              return (
                <Link
                  key={template.id}
                  to={"/demo/" + template.id}
                  className="bg-slate-800 hover:bg-slate-700 rounded-xl p-5 transition-colors"
                >
                  <PlanPreview
                    rooms={[template.plan.mesh.vertices]}
                    plan={template.plan}
                    label={name}
                  />
                  <h3 className="font-semibold mt-4">{name}</h3>
                  <p className="text-sm text-slate-300">{description}</p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="py-10">
          <h2 className="text-2xl font-semibold mb-6">{text.stepsTitle}</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {text.steps.map((step, i) => (
              <li key={step.title}>
                <span className="text-teal-400 font-bold">{i + 1}</span>
                <h3 className="font-semibold mt-1 mb-1">{step.title}</h3>
                <p className="text-sm text-slate-300">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Gallery {...text.patterns} columns="lg:grid-cols-3" />
        <Gallery {...text.looks} columns="lg:grid-cols-4" />
        <Gallery {...text.openings} columns="lg:grid-cols-3" />

        <section className="py-10">
          <h2 className="text-2xl font-semibold mb-2">{text.print.title}</h2>
          <p className="text-slate-300 mb-6 max-w-2xl">{text.print.text}</p>
          <div className="grid md:grid-cols-2 gap-6">
            {text.print.pages.map(({ image, alt, caption }) => (
              <figure key={image}>
                <img
                  src={image}
                  alt={alt}
                  width={1754}
                  height={1240}
                  loading="lazy"
                  className="rounded-lg w-full h-auto"
                />
                <figcaption className="mt-3 text-sm text-slate-300">
                  {caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="grid sm:grid-cols-2 gap-x-12 gap-y-8 py-10">
          {text.features.map((feature) => (
            <div key={feature.title}>
              <h2 className="text-lg font-semibold mb-1">{feature.title}</h2>
              <p className="text-slate-300">{feature.text}</p>
            </div>
          ))}
        </section>

        <section className="py-10 max-w-3xl">
          <h2 className="text-2xl font-semibold mb-6">{text.faqTitle}</h2>
          {text.faq.map(({ question, answer }) => (
            <div key={question} className="mb-6">
              <h3 className="font-semibold mb-1">{question}</h3>
              <p className="text-slate-300">{answer}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
