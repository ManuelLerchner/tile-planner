import { useEffect } from "react";
import { useLanguage } from "../i18n/LanguageProvider";

const ORIGIN = "https://tile-planner.manuellerchner.de";

function setTag(selector: string, create: () => HTMLElement, value?: string) {
  const existing = document.head.querySelector<HTMLElement>(selector);
  if (value === undefined) {
    existing?.remove();
    return;
  }
  const element = existing ?? document.head.appendChild(create());
  element.setAttribute(element.tagName === "LINK" ? "href" : "content", value);
}

const link = (attributes: Record<string, string>) => () =>
  Object.assign(document.createElement("link"), attributes);

const meta = (name: string) => () =>
  Object.assign(document.createElement("meta"), { name });

/**
 * Every route is served from the same HTML file, so each page sets its own
 * title and canonical URL. Pages without a path are private and get neither
 * a canonical nor an index entry.
 */
export function usePageMeta({
  title,
  description,
  path,
  alternates,
}: {
  title: string;
  description?: string;
  path?: string;
  /** Paths of the same page in other languages, keyed by language. */
  alternates?: Record<string, string>;
}) {
  const { language } = useLanguage();

  useEffect(() => {
    document.title = title;
    document.documentElement.lang = language;
    if (description) {
      setTag('meta[name="description"]', meta("description"), description);
    }
    setTag(
      'link[rel="canonical"]',
      link({ rel: "canonical" }),
      path && ORIGIN + path
    );
    setTag(
      'meta[name="robots"]',
      meta("robots"),
      path ? undefined : "noindex"
    );

    const links = Object.entries(alternates ?? {}).map(([hreflang, target]) => {
      const element = link({ rel: "alternate", hreflang })();
      element.href = ORIGIN + target;
      return document.head.appendChild(element);
    });
    return () => links.forEach((element) => element.remove());
  }, [title, description, path, language, alternates]);
}
