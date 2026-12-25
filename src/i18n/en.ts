export const en = {
  login: {
    title: "Welcome back",
    text: "Sign in to manage your tile projects",
    google: "Continue with Google",
    pageTitle: "Sign in | Tile Planner",
  },
  dashboard: {
    pageTitle: "Projects | Tile Planner",
    heading: (name: string) => `${name}'s projects`,
    empty: "You have no projects yet.",
    loadError: "Could not load your projects.",
    retry: "Try again",
    signOut: "Sign out",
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
};

export type Translation = typeof en;
