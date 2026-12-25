import { Translation } from "./en";

export const de: Translation = {
  landing: {
    title: "Fliesenplaner online: kostenloser Verlegeplan mit Schnittliste und 3D",
    description:
      "Fliesen online planen, kostenlos und ohne Anmeldung. Raum zeichnen, Verlegemuster testen, Fliesenbedarf und Verschnitt berechnen, Plan im Maßstab drucken und in 3D ansehen.",
    heading: "Fliesenplaner: erst planen, dann schneiden",
    intro:
      "Zeichne den Raum, wähle eine Fliese und sieh jeden Schnitt. Der Fliesenplaner berechnet den Bedarf, warnt vor schmalen Streifen und zeigt den fertigen Boden in 3D.",
    start: "Ohne Anmeldung testen",
    signIn: "Anmelden",
    imageAlt: "3D-Ansicht eines gefliesten Bodens aus dem Fliesenplaner",
    templates: "Mit einer Vorlage starten",
    stepsTitle: "So erstellst du deinen Verlegeplan",
    steps: [
      {
        title: "Raum zeichnen",
        text: "Setze die Ecken mit genauen Wandlängen oder starte mit einer Vorlage und passe sie an.",
      },
      {
        title: "Fliese und Fuge wählen",
        text: "Gib Fliesengröße, Fugenbreite und Verlegemuster ein. Der Plan passt sich sofort an.",
      },
      {
        title: "Verlegeplan vorschlagen",
        text: "Lass den Planer einen Startpunkt mit wenigen Schnitten suchen oder verschiebe die Fliesen selbst.",
      },
      {
        title: "Drucken und zuschneiden",
        text: "Drucke den Plan mit dem Maß jedes Zuschnitts und nimm ihn mit in den Raum.",
      },
    ],
    patterns: {
      title: "Verlegemuster im Vergleich",
      text: "Jedes Muster in derselben Terrakotta-Optik. Im Editor wechselst du mit einem Klick.",
      items: [
        {
          image: "/tile-pattern-straight.webp",
          name: "Kreuzfuge",
          alt: "Terrakottafliesen im Kreuzverband mit durchgehenden Fugen",
          text: "Fliese an Fliese mit durchgehenden Fugen. Schnell verlegt und mit wenig Zuschnitt in rechteckigen Räumen.",
        },
        {
          image: "/tile-pattern-brick-rows.webp",
          name: "Halbverband quer",
          alt: "Terrakottafliesen im Halbverband, reihenweise um eine halbe Fliese versetzt",
          text: "Jede Reihe ist um eine halbe Fliese versetzt. Das Reststück an der Wand beginnt oft die nächste Reihe.",
        },
        {
          image: "/tile-pattern-brick-columns.webp",
          name: "Halbverband längs",
          alt: "Terrakottafliesen im Halbverband, spaltenweise um eine halbe Fliese versetzt",
          text: "Derselbe Versatz um 90 Grad gedreht, für Fugen, die von dir weg laufen.",
        },
        {
          image: "/tile-pattern-random-offset.webp",
          name: "Wilder Verband",
          alt: "Terrakottafliesen im wilden Verband mit unregelmäßigem Versatz",
          text: "Jede Reihe beginnt woanders, wie bei Dielen. Die Fugen benachbarter Reihen halten Abstand.",
        },
        {
          image: "/tile-pattern-diagonal.webp",
          name: "Diagonal",
          alt: "Quadratische Terrakottafliesen diagonal im 45-Grad-Winkel verlegt",
          text: "Fliesen im 45-Grad-Winkel zur Wand. Kaschiert schiefe Wände, braucht aber mehr Zuschnitte.",
        },
      ],
    },
    print: {
      title: "Verlegeplan im Maßstab drucken",
      text: "Nimm den Plan als A4-Seite oder PDF mit in den Raum. Auf jeder geschnittenen Fliese steht ihr Maß, und die 3D-Ansicht kommt auf Wunsch als zweite Seite dazu.",
      pages: [
        {
          image: "/fliesen-verlegeplan-drucken.webp",
          alt: "Druckbarer Verlegeplan für einen Wintergarten im Maßstab mit Wandlängen und dem Maß jeder geschnittenen Fliese",
          caption: "Verlegeplan im Maßstab mit allen Zuschnitten",
        },
        {
          image: "/terrakotta-fliesen-3d-ansicht.webp",
          alt: "Gedruckte 3D-Ansicht eines Wintergartens mit Terrakottafliesen und Fuge in Anthrazit",
          caption: "Optionale zweite Seite mit der 3D-Ansicht, hier mit Raytracing",
        },
      ],
    },
    features: [
      {
        title: "Fliesenrechner für deinen Raum",
        text: "Zählt ganze Fliesen, Zuschnitte und nutzbare Reststücke, auch bei L-Form, Ecken und schrägen Wänden.",
      },
      {
        title: "Schnittliste und Plan zum Ausdrucken",
        text: "Sieh das Maß jedes Zuschnitts in cm. Drucke einen klaren A4-Plan im Maßstab, mit dem Maß auf jeder geschnittenen Fliese.",
      },
      {
        title: "Vorschlag für den Startpunkt",
        text: "Probiert viele Startpunkte an Wänden und Ecken aus und schlägt einen mit wenigen und möglichst breiten Zuschnitten vor, Fugen eingerechnet.",
      },
      {
        title: "Fliesen in 3D ansehen",
        text: "Stell dich in den Raum mit Marmor, Betonoptik oder Terrakotta und erstelle ein Foto mit Raytracing direkt im Browser.",
      },
    ],
    faqTitle: "Häufige Fragen",
    faq: [
      {
        question: "Wie viele Fliesen brauche ich?",
        answer:
          "Zeichne den Raum und gib Fliesengröße und Fugenbreite ein. Der Schnittplan zeigt, wie viele Fliesen du kaufen musst, wenn du Reststücke nutzt, und rechnet 10 % Reserve für Bruch und spätere Reparaturen dazu.",
      },
      {
        question: "Wo fange ich beim Fliesenlegen an?",
        answer:
          "Das hängt vom Raum ab. Eine ganze Fliese an einer Wand spart Schnitte, kann aber gegenüber einen schmalen Streifen übrig lassen. Der Planer probiert jede Wand und Ecke aus und wählt einen Verlegeplan mit wenigen Schnitten, wobei ein schmaler so viel zählt wie drei normale.",
      },
      {
        question: "Wie vermeide ich schmale Streifen am Rand?",
        answer:
          "Verschiebe die Fliesen, bis der Streifen an der Wand breiter wird. Der Planer markiert jeden Schnitt unter einer Breite, die du festlegst, in Rot und zeigt die neuen Maße, sobald du die Fliesen verschiebst.",
      },
      {
        question: "Welche Verlegemuster gibt es?",
        answer:
          "Kreuzfuge, Halbverband in beide Richtungen, wilder Verband und diagonal mit 45°, mit jeder rechteckigen Fliesengröße.",
      },
      {
        question: "Ist der Fliesenplaner kostenlos?",
        answer:
          "Ja. Die Demo läuft ohne Konto. Melde dich mit Google an, wenn du mehrere Projekte speichern möchtest.",
      },
    ],
  },
  login: {
    title: "Willkommen zurück",
    text: "Melde dich an, um deine Fliesenprojekte zu verwalten",
    google: "Weiter mit Google",
    pageTitle: "Anmelden | Tile Planner",
  },
  notFound: {
    pageTitle: "Seite nicht gefunden | Tile Planner",
    title: "Diese Seite fehlt",
    text: "Vielleicht ist die Adresse falsch geschrieben oder die Seite umgezogen.",
    home: "Startseite",
    projects: "Deine Projekte",
    demo: "Demo öffnen",
  },
  admin: {
    pageTitle: "Admin | Fliesenplaner",
    link: "Admin",
    users: "Nutzer",
    name: "Name",
    email: "E-Mail",
    joined: "Registriert",
    lastSignIn: "Letzte Anmeldung",
    projects: "Projekte",
    noProjects: "Dieser Nutzer hat noch keine Projekte.",
    noAccess: "Nur Admins können die Nutzer sehen.",
    loadError: "Die Nutzer konnten nicht geladen werden:",
    viewOnly: "Nur Ansicht. Du kannst die Projekte dieses Nutzers nicht ändern.",
    back: "Alle Nutzer",
    backToProjects: "Zurück zum Nutzer",
  },
  dashboard: {
    pageTitle: "Projekte | Tile Planner",
    heading: (name) => `Projekte von ${name}`,
    lastPlan: "Weiter, wo du aufgehört hast",
    openPlan: "Plan öffnen",
    empty: "Du hast noch keine Projekte.",
    loadError: "Deine Projekte konnten nicht geladen werden.",
    retry: "Nochmal versuchen",
    signOut: "Abmelden",
    homepage: "Startseite",
    demo: "Demo",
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
  editor: {
    project: "Projekt",
    loadError: "Das Projekt konnte nicht geladen werden:",
    retry: "Erneut versuchen",
    home: "Start",
    edit: "Bearbeiten",
    help: "Hilfe",
    view2D: "2D-Plan",
    view3D: "3D-Ansicht",
    cutPlan: "Schnittplan",
    print: "Drucken",
    save: "Speichern",
    saved: "Gespeichert!",
    saveError: "Speichern fehlgeschlagen:",
    loading3D: "3D-Ansicht wird geladen…",
    tools: {
      Hand: "Bewegen",
      Marker: "Punkt",
      Connect: "Verbinden",
      Delete: "Löschen",
      Align: "Ausrichten",
    },
    markerMode: "Punkte setzen:",
    markerModes: { Free: "Frei", Ortho: "Feste Länge" },
    tile: "Fliese:",
    joint: "Fuge:",
    tileWidth: "Breite der Fliese in cm",
    tileHeight: "Höhe der Fliese in cm",
    patterns: {
      Straight: "Kreuzfuge",
      "Interlaced 1": "Halbverband quer",
      "Interlaced 2": "Halbverband längs",
      Wild: "Wilder Verband",
      Diagonal: "Diagonal (45°)",
    },
  },
  cutPlan: {
    title: "Schnittplan",
    tooManyTiles:
      "Diese Fliesen sind zu klein für den Raum. Gib eine größere Fliese ein.",
    empty: "Zeichne einen geschlossenen Raum, um die Schnitte zu sehen.",
    toBuy: "Fliesen kaufen",
    reuse: (tiles) =>
      `${tiles}, wenn du Reststücke nutzt, plus 10 % Reserve`,
    fullTiles: "Ganze Fliesen",
    cutPieces: "Zuschnitte",
    narrowCuts: "Schmale Schnitte",
    net: "Ohne Verschnitt",
    gross: "Mit Verschnitt",
    amount: (area: string, tiles: string) => `${area} m² ≙ ${tiles} Stk.`,
    narrowLimit: "Schmal heißt unter",
    optimize: "Verlegeplan vorschlagen",
    optimizing: "Suche läuft…",
    cut: "Teil",
    size: "Maß (cm)",
    pieces: "Stück",
    shaped: "(Form)",
    narrow: "schmal",
    note: "Reststücke können an der Fuge eine Sägekante haben. Bei Formteilen steht das Außenmaß.",
  },
  print: {
    title: "Plan drucken",
    orientation: "Seitenausrichtung",
    auto: "Automatisch",
    withPhoto: "3D-Ansicht als eigene Seite",
    photoPending: "Wenn du jetzt druckst, kommt die einfache 3D-Ansicht aufs Papier.",
    portrait: "Hochformat",
    landscape: "Querformat",
    tile: "Fliese",
    joint: "Fuge",
    pattern: "Muster",
    area: "Fläche",
    scale: "Maßstab",
    legend: "Getönt: Zuschnitte, Außenmaß in cm. Wandlängen in cm.",
  },
  room: {
    materialLabel: "Fliesenmaterial",
    materials: {
      porcelain: "Feinsteinzeug weiß",
      marble: "Marmor",
      concrete: "Betonoptik",
      terracotta: "Terrakotta",
      slate: "Dunkler Schiefer",
    },
    groutLabel: "Fugenfarbe",
    grouts: {
      white: "Fuge weiß",
      grey: "Fuge grau",
      anthracite: "Fuge anthrazit",
      sand: "Fuge sand",
    },
    sun: "Sonne",
    overview: "Von oben",
    inside: "Im Raum",
    startRaytracing: "Raytracing starten (kann langsam sein)",
    stopRaytracing: "Raytracing beenden",
    tracing: (percent) => `Raytracing ${percent} %`,
    ready: "Foto fertig",
    download: "Herunterladen",
    noWebGL:
      "Die 3D-Ansicht braucht WebGL 2, das dieser Browser nicht unterstützt.",
    photoError: "Raytracing fehlgeschlagen:",
    empty: "Zeichne zuerst einen geschlossenen Raum, dann siehst du ihn in 3D.",
  },
  demo: {
    label: "Demo-Plan",
    reset: "Zurücksetzen",
    note: "Änderungen bleiben in diesem Browser.",
    pageTitle: (name) => `${name} fliesen: Beispiel-Verlegeplan | Fliesenplaner`,
    pageDescription: (text) =>
      `${text} Verlegeplan online bearbeiten: Schnittliste, Fliesenbedarf und 3D-Ansicht, ohne Anmeldung.`,
    templates: {
      bathroom: {
        name: "Badezimmer",
        description:
          "Marmor 60 × 30 cm im Halbverband, mit Installationsschacht.",
      },
      kitchen: {
        name: "L-förmige Küche",
        description: "Große Fliesen 60 × 60 cm in Betonoptik, über Eck verlegt.",
      },
      sunroom: {
        name: "Wintergarten",
        description: "Terrakotta 30 × 30 cm an zwei schrägen Wänden.",
      },
    },
  },
  help: {
    tools: "Werkzeuge",
    toolTexts: {
      Hand: "Ziehen verschiebt den Plan, Scrollen zoomt.",
      Marker:
        "Klicke, um den ersten Punkt zu setzen. Für weitere Punkte klicke erst auf einen vorhandenen Punkt, dann auf die neue Position.",
      Connect: "Klicke zwei Punkte an, um sie mit einer Wand zu verbinden.",
      Delete:
        "Klicke auf einen Punkt oder die Mitte einer Wand, um sie zu löschen.",
      Align: "Ziehe die Fliesen, um sie am Grundriss auszurichten.",
    },
    settings: "Einstellungen",
    settingTexts: [
      [
        "Punkte setzen",
        "„Feste Länge“ setzt den nächsten Punkt im angegebenen Abstand, „Frei“ setzt ihn am Mauszeiger.",
      ],
      ["Fliese", "Die Größe der Fliesen und ihr Verlegemuster."],
      ["Fuge", "Die Breite der Fuge zwischen zwei Fliesen, in mm."],
    ],
    area: "Fliesenbedarf",
    areaTexts: [
      ["Ohne Verschnitt", "Die reine Fläche des Raums."],
      [
        "Mit Verschnitt",
        "Die Fläche aller Fliesen, wenn jeder Zuschnitt eine neue Fliese braucht.",
      ],
      [
        "Schnittplan",
        "Zeigt, wie viele Fliesen du mit Nutzung der Reststücke kaufen musst, und listet jeden Zuschnitt mit seinem Buchstaben. Rote Teile sind schmaler als deine Grenze.",
      ],
      [
        "Verlegeplan vorschlagen",
        "Probiert viele Startpunkte an Wänden und Ecken aus und schlägt einen mit wenigen Zuschnitten vor. Ein schmaler Schnitt zählt so viel wie drei normale. Du kannst die Fliesen danach weiter verschieben.",
      ],
    ],
    export: "Export",
    exportTexts: [
      [
        "Drucken",
        "Zeigt eine Vorschau und druckt den Plan im Maßstab auf A4, mit dem Maß jedes Zuschnitts.",
      ],
      ["Speichern", "Speichert den Plan. Das passiert auch alle 20 Sekunden."],
    ],
  },
};
