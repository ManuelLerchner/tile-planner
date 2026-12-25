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
    empty: "Du hast noch keine Projekte.",
    loadError: "Deine Projekte konnten nicht geladen werden.",
    retry: "Nochmal versuchen",
    signOut: "Abmelden",
    newProject: "Neues Projekt",
    newProjectText: "Raum zeichnen, Fliesen planen",
    noRoom: "Noch kein Raum gezeichnet",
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
