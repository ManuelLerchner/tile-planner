import { Translation } from "./en";

export const de: Translation = {
  login: {
    title: "Willkommen zurück",
    text: "Melde dich an, um deine Fliesenprojekte zu verwalten",
    google: "Weiter mit Google",
    pageTitle: "Anmelden | Tile Planner",
  },
  dashboard: {
    pageTitle: "Projekte | Tile Planner",
    heading: (name) => `Projekte von ${name}`,
    recent: "Letzte Projekte",
    loadMore: "Mehr laden",
    empty: "Du hast noch keine Projekte.",
    signOut: "Abmelden",
    newProject: "Neues Projekt",
    createText: "Neues Projekt anlegen",
  },
  project: {
    edit: "Projekt bearbeiten",
    name: "Projektname",
    description: "Projektbeschreibung",
    nameRequired: "Bitte gib einen Projektnamen ein",
    remove: "Projekt löschen",
    save: "Speichern",
    cancel: "Abbrechen",
    create: "Anlegen",
  },
};
