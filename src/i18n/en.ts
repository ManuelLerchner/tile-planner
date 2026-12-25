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
    recent: "Recent projects",
    loadMore: "Load more",
    empty: "You have no projects yet.",
    signOut: "Sign out",
    newProject: "New project",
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
