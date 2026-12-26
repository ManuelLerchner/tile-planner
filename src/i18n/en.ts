export const en = {
  landing: {
    title: "Tile Planner: free tile layout planner with cut list and 3D view",
    description:
      "Plan your floor tiles online for free. Draw any room, try brick and grid patterns, get the tile count and a cut list, and see the result in 3D. No login needed.",
    heading: "Plan your tile layout before you cut",
    intro:
      "Draw the room, choose a tile and see every cut. Tile Planner counts the tiles you need, warns about narrow strips and shows the finished floor in 3D.",
    start: "Try it without login",
    signIn: "Sign in",
    imageAlt: "Ray-traced 3D view of a tiled floor made in Tile Planner",
    templates: "Start from a template",
    stepsTitle: "How to plan your tile layout",
    steps: [
      {
        title: "Draw the room",
        text: "Draw it wall by wall with exact lengths, add doors, or start from a template and change it.",
      },
      {
        title: "Choose tile and joint",
        text: "Enter tile size, joint width and pattern. The plan updates as you type.",
      },
      {
        title: "Get a layout suggestion",
        text: "Let the planner search for a starting point with few cuts that avoids narrow strips at the door, or move the tiles yourself.",
      },
      {
        title: "Print and cut",
        text: "Print the plan with the size of every cut and take it to the room.",
      },
    ],
    patterns: {
      title: "Tile patterns compared",
      text: "Every pattern in the same terracotta look. Switch between them in the editor with one click.",
      items: [
        {
          image: "/tile-pattern-straight.webp",
          name: "Straight",
          alt: "Terracotta floor tiles in a straight grid",
          text: "Tiles in line, joints forming a cross. Quick to lay, and few cuts in rectangular rooms.",
        },
        {
          image: "/tile-pattern-brick-rows.webp",
          name: "Brick, rows",
          alt: "Terracotta floor tiles in a half-offset brick pattern, in rows",
          text: "Every row moves by half a tile. The offcut at one wall often starts the next row.",
        },
        {
          image: "/tile-pattern-brick-columns.webp",
          name: "Brick, columns",
          alt: "Terracotta floor tiles in a half-offset brick pattern, in columns",
          text: "The same offset turned by 90 degrees, for joints that run away from you.",
        },
        {
          image: "/tile-pattern-random-offset.webp",
          name: "Random offset",
          alt: "Terracotta floor tiles with a random offset from row to row",
          text: "Every row starts somewhere else, like floorboards. Joints of neighbouring rows stay apart.",
        },
        {
          image: "/tile-pattern-diagonal.webp",
          name: "Diagonal",
          alt: "Square terracotta floor tiles laid diagonally at 45 degrees",
          text: "Tiles at 45 degrees to the wall. Hides walls that are out of square, but needs more cuts.",
        },
      ],
    },
    looks: {
      title: "Try tile looks in 3D",
      text: "Choose a material and grout color and see them in your room, in any size.",
      items: [
        {
          image: "/tile-look-white-porcelain.webp",
          name: "White porcelain",
          alt: "White porcelain tiles 60 × 60 cm with grey grout",
          text: "60 × 60 cm with grey grout. Bright and calm, also in small rooms.",
        },
        {
          image: "/tile-look-marble.webp",
          name: "Marble",
          alt: "Marble tiles 60 × 30 cm in a brick pattern with grey grout",
          text: "60 × 30 cm in a brick pattern. The veins differ on every tile.",
        },
        {
          image: "/tile-look-concrete.webp",
          name: "Concrete",
          alt: "Large concrete-look tiles 80 × 80 cm with anthracite grout",
          text: "80 × 80 cm with dark grout. Large tiles need fewer joints.",
        },
        {
          image: "/tile-look-dark-slate.webp",
          name: "Dark slate",
          alt: "Dark slate tiles 60 × 30 cm with random offset and grey grout",
          text: "60 × 30 cm with a random offset. The light grout brings out the pattern.",
        },
      ],
    },
    openings: {
      title: "Plan around doors and cutouts",
      text: "The plan leaves areas without tiles empty and works out the cuts around them.",
      items: [
        {
          image: "/room-door-tile-layout.webp",
          name: "Doors",
          alt: "3D view of a tiled room with a wooden door and large concrete-look tiles",
          text: "Add doors with their exact width. The suggested layout avoids narrow strips in the doorway.",
        },
        {
          image: "/shower-tray-tile-cutout.webp",
          name: "Shower tray",
          alt: "Bathroom with marble tiles and a cutout for the shower tray in the corner",
          text: "Leave out a shower, column or pipe chase. The tile count skips the area below.",
        },
        {
          image: "/kitchen-island-tile-cutout.webp",
          name: "Kitchen island",
          alt: "Kitchen with dark slate tiles and a cutout for the kitchen island",
          text: "Type its size and drag it into place. The cut list updates right away.",
        },
      ],
    },
    print: {
      title: "Print your tile layout to scale",
      text: "Take the plan to the room as an A4 page or PDF. Every cut tile carries its size, and the 3D view can be added as a second page.",
      pages: [
        {
          image: "/tile-layout-plan-print.webp",
          alt: "Printable tile layout plan of a sunroom to scale with wall lengths and the size of every cut tile",
          caption: "Tile layout to scale with all cut sizes",
        },
        {
          image: "/terracotta-tile-3d-view-print.webp",
          alt: "Printed 3D view of a sunroom floor with terracotta tiles and anthracite grout",
          caption:
            "Optional second page with the 3D view, here with ray tracing",
        },
      ],
    },
    features: [
      {
        title: "Tile calculator that knows your room",
        text: "Counts full tiles, cut pieces and reusable offcuts for L-shapes, corners and angled walls.",
      },
      {
        title: "Cut list and printable plan",
        text: "See the size of every cut in cm. Print a clean A4 plan to scale, with your notes and the size of each cut tile.",
      },
      {
        title: "Suggested starting point",
        text: "Tries many starting points at walls and corners and suggests one with few cuts and no needless slivers, grout joints included.",
      },
      {
        title: "3D tile visualizer",
        text: "Step into the room with marble, concrete or terracotta, then render a ray-traced photo in your browser.",
      },
    ],
    faqTitle: "Questions",
    faq: [
      {
        question: "How many tiles do I need?",
        answer:
          "Draw the room and enter the tile size and joint width. The cut plan shows how many tiles to buy when offcuts are reused, and adds 10% spare for breakage and later repairs.",
      },
      {
        question: "Where should I start laying tiles?",
        answer:
          "It depends on the room. A full tile along one wall saves cuts but can leave a narrow strip on the other side. The planner tries every wall and corner and picks a layout with few cuts, where a narrow one counts as much as three ordinary ones.",
      },
      {
        question: "How do I avoid narrow cuts at the wall?",
        answer:
          "Shift the layout so that the strip at the wall gets wider. The planner marks every cut below a width you choose in red, and shows the new sizes as soon as you move the tiles.",
      },
      {
        question: "Which tile patterns can I plan?",
        answer:
          "Straight grid, half-offset brick patterns in both directions, a random offset and diagonal at 45°, with any rectangular tile size.",
      },
      {
        question: "Is Tile Planner free?",
        answer:
          "Yes. The demo works without an account. Sign in with Google if you want to store several projects.",
      },
    ],
  },
  login: {
    title: "Welcome back",
    text: "Sign in to manage your tile projects",
    google: "Continue with Google",
    pageTitle: "Sign in | Tile Planner",
  },
  notFound: {
    pageTitle: "Page not found | Tile Planner",
    title: "This page is missing",
    text: "The address may be mistyped, or the page has moved.",
    home: "Home",
    projects: "Your projects",
    demo: "Open the demo",
  },
  admin: {
    pageTitle: "Admin | Tile Planner",
    link: "Admin",
    users: "Users",
    name: "Name",
    email: "Email",
    joined: "Joined",
    lastSignIn: "Last sign-in",
    projects: "Projects",
    noProjects: "This user has no projects yet.",
    noAccess: "Only admins can see the users.",
    loadError: "Could not load the users:",
    viewOnly: "View only. You cannot change this user's projects.",
    back: "All users",
    backToProjects: "Back to the user",
  },
  dashboard: {
    pageTitle: "Projects | Tile Planner",
    heading: (name: string) => `${name}'s projects`,
    lastPlan: "Continue where you left off",
    openPlan: "Open plan",
    empty: "You have no projects yet.",
    loadError: "Could not load your projects.",
    retry: "Try again",
    signOut: "Sign out",
    homepage: "Homepage",
    demo: "Demo",
    newProject: "New project",
    newProjectText: "Draw a room, plan the tiles",
    noRoom: "No room drawn yet",
    createText: "Create a new project",
  },
  project: {
    edit: "Edit project",
    name: "Project name",
    description: "Project description",
    nameRequired: "Please enter a project name",
    remove: "Delete project",
    save: "Save",
    cancel: "Cancel",
    create: "Create",
  },
  editor: {
    project: "Project",
    loadError: "Could not load this project:",
    retry: "Try again",
    home: "Home",
    edit: "Edit",
    help: "Help",
    view2D: "2D plan",
    view3D: "3D view",
    cutPlan: "Cut plan",
    print: "Print",
    saveStatus: {
      saved: "Saved",
      saving: "Saving…",
      error: "Retry saving",
    },
    loading3D: "Loading 3D view…",
    tools: {
      Hand: "Move",
      Wall: "Wall",
      Rectangle: "Rectangle",
      Cutout: "Cutout",
      Door: "Door",
      Measure: "Measure",
      Note: "Note",
      Delete: "Delete",
      Align: "Align",
    },
    undo: "Undo",
    redo: "Redo",
    fit: "Fit view",
    wallLength: "Wall length",
    apply: "Apply",
    splitWall: "Add a corner",
    doorWidth: "Door width",
    width: "Width",
    height: "Height",
    remove: "Remove",
    notePlaceholder: "e.g. drain, start here",
    markerMode: "Wall length:",
    markerModes: { Free: "Free", Ortho: "Fixed" },
    tile: "Tile:",
    joint: "Joint:",
    tileWidth: "Tile width in cm",
    tileHeight: "Tile height in cm",
    patterns: {
      Straight: "Straight",
      "Interlaced 1": "Brick, rows",
      "Interlaced 2": "Brick, columns",
      Wild: "Random offset",
      Diagonal: "Diagonal (45°)",
    },
  },
  cutPlan: {
    title: "Cut plan",
    tooManyTiles:
      "These tiles are too small for this room. Enter a larger tile size.",
    empty: "Draw a closed room to see the cuts.",
    toBuy: "Tiles to buy",
    reuse: (tiles: number) =>
      `${tiles} when offcuts are reused, plus 10% spare`,
    fullTiles: "Full tiles",
    cutPieces: "Cut pieces",
    narrowCuts: "Narrow cuts",
    net: "Without waste",
    gross: "With waste",
    amount: (area: string, tiles: string) => `${area} m² = ${tiles} pcs`,
    narrowLimit: "Narrow means under",
    optimize: "Suggest a layout",
    optimizing: "Searching…",
    cut: "Cut",
    size: "Size (cm)",
    pieces: "Pieces",
    shaped: "(shaped)",
    narrow: "narrow",
    note: "Reused offcuts can leave a sawn edge at a joint. Shaped pieces list their outer size.",
  },
  print: {
    title: "Print plan",
    orientation: "Page orientation",
    auto: "Best fit",
    withPhoto: "3D view as extra page",
    photoPending: "Printing now uses the simple 3D view.",
    portrait: "Portrait",
    landscape: "Landscape",
    tile: "Tile",
    joint: "Joint",
    pattern: "Pattern",
    area: "Area",
    scale: "Scale",
    legend: "Shaded: cut tiles, outer size in cm. Wall lengths in cm.",
  },
  room: {
    materialLabel: "Tile material",
    materials: {
      porcelain: "White porcelain",
      marble: "Marble",
      concrete: "Concrete",
      terracotta: "Terracotta",
      slate: "Dark slate",
    },
    groutLabel: "Grout color",
    grouts: {
      white: "White grout",
      grey: "Grey grout",
      anthracite: "Anthracite grout",
      sand: "Sand grout",
    },
    sun: "Sun",
    overview: "From above",
    inside: "Step inside",
    startRaytracing: "Start ray tracing (may be slow)",
    stopRaytracing: "Stop ray tracing",
    tracing: (percent: number) => `Ray tracing ${percent}%`,
    ready: "Photo ready",
    download: "Download",
    noWebGL: "The 3D view needs WebGL 2, which this browser does not offer.",
    photoError: "Ray tracing failed:",
    empty: "Draw a closed room first, then come back to see it in 3D.",
  },
  demo: {
    label: "Demo plan",
    reset: "Reset",
    note: "Changes stay in this browser.",
    pageTitle: (name: string) =>
      `${name} tile layout example | Free Tile Planner demo`,
    pageDescription: (text: string) =>
      `${text} Edit this tile layout online: cut list, tile count and 3D view, no login needed.`,
    templates: {
      bathroom: {
        name: "Bathroom",
        description: "Marble 60 × 30 cm in a brick pattern, with a pipe chase.",
      },
      kitchen: {
        name: "L-shaped kitchen",
        description: "Large 60 × 60 cm concrete tiles around a corner.",
      },
      sunroom: {
        name: "Sunroom",
        description: "Terracotta 30 × 30 cm meeting two angled walls.",
      },
    },
  },
  help: {
    tools: "Tools",
    toolTexts: {
      Hand: "Drag a corner, wall, door, note or cutout to move it, or anywhere else to move the plan. Click a wall or door to type its size, double-click a wall to add a corner. Scroll to zoom.",
      Wall: "Click where the first wall starts, then corner after corner. Type a length and press Enter to draw a wall towards the cursor with exactly that length. Click the first corner to close the room, or press Esc to stop. A click on a wall adds a corner to it.",
      Rectangle:
        "Drag out a rectangular room, or click to type its width and height.",
      Cutout:
        "Drag out an area without tiles, such as a column, shower tray or kitchen island, or click to type its size. For other shapes, draw the outline inside the room with Wall and then click into it with this tool.",
      Door: "Click a wall to add a door. Click the door to change its width.",
      Measure:
        "Drag, or click twice, to measure between corners, walls and joints.",
      Note: "Click anywhere to write a note. Notes are printed with the plan.",
      Delete:
        "Click a corner, door, note, cutout or the center of a wall to delete it.",
      Align: "Drag the tiles to align them with your floor plan.",
    },
    shortcuts: "Snapping and shortcuts",
    shortcutTexts: [
      [
        "Snapping",
        "Corners snap to right angles, extended walls and other corners, otherwise to whole cm.",
      ],
      ["Alt", "Hold it to place things freely."],
      ["Esc", "Cancels what you are dragging."],
      ["Ctrl/Cmd + Z", "Undo. With Shift: redo."],
      ["1 to 9", "Choose a tool. While you draw a wall, they set its length."],
      ["F", "Fits the plan into the window."],
    ],
    settings: "Settings",
    settingTexts: [
      [
        "Wall length",
        "“Fixed” gives every new wall the given length and turns it in steps of 45°, “Free” ends it at the cursor.",
      ],
      ["Tile", "The size of the tiles and their pattern."],
      ["Joint", "The width of the grout joint between two tiles, in mm."],
    ],
    area: "Tile count",
    areaTexts: [
      ["Without waste", "The area of the room without its cutouts and without any loss from cutting."],
      [
        "With waste",
        "The area of all tiles used when every cut takes a new tile.",
      ],
      [
        "Cut plan",
        "Shows how many tiles to buy when offcuts are reused, and lists every cut by its letter. Red pieces are narrower than the limit you set.",
      ],
      [
        "Suggest a layout",
        "Tries many starting points at walls and corners and suggests one with few cuts. A narrow cut counts as much as three ordinary ones. You can still move the tiles afterwards.",
      ],
    ],
    export: "Export",
    exportTexts: [
      [
        "Print",
        "Shows a preview, then prints the plan to scale on A4 with the size of each cut.",
      ],
      [
        "Saving",
        "Every change is saved by itself after a second. The cloud at the top right shows when that is done.",
      ],
    ],
  },
};

export type Translation = typeof en;
