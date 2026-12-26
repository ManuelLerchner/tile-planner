# Tile Planner

A free online tile layout planner. Draw a room, choose a tile, and get the tile count, a cut plan, a printout to scale and a 3D view. I built it for my Dad to help him plan his next tile project.

**[Open Tile Planner](https://tile-planner.manuellerchner.de/en/tile-planner)** · [Try the demo without login](https://tile-planner.manuellerchner.de/demo) · [Fliesenplaner auf Deutsch](https://tile-planner.manuellerchner.de/)

![Tile Planner editor with the layout of a sunroom and its cut plan](docs/tile-planner-editor.webp)

| Print to scale | 3D view |
| --- | --- |
| ![Printed tile layout plan of a sunroom with the size of every cut tile](public/tile-layout-plan-print.webp) | ![Ray-traced 3D view of a terracotta tile floor with anthracite grout](public/tile-planner-3d.jpg) |

| Tile looks | Doors | Cutouts |
| --- | --- | --- |
| ![Marble tiles 60 × 30 cm in a brick pattern](public/tile-look-marble.webp) | ![Tiled room with a wooden door](public/room-door-tile-layout.webp) | ![Bathroom floor with a cutout for the shower tray](public/shower-tray-tile-cutout.webp) |

## Features

- Draw rooms wall by wall or as a rectangle, with right angles snapping into place
- Drag corners and walls, or type exact lengths
- Add doors and notes, and measure distances
- Leave out areas without tiles, such as columns, shower trays or kitchen islands
- Undo and redo
- Select different tiling patterns
- Move the tiles around
- Automatically calculate the amount of tiles needed
- Store & Edit your plans
- Print the plan to scale on A4, or save it as PDF
- Cut plan with numbered pieces, narrow-cut warnings and offcut reuse
- Suggest a layout with few cuts
- 3D view with ray-traced photos in five tile looks
- Demo without login, in English and German
- Read-only admin view of all users and their projects

## Database

The schema lives in `supabase/migrations`. The [Supabase CLI](https://supabase.com/docs/guides/deployment/database-migrations) applies the files a project does not have yet, in order:

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

A database that was set up by hand from the old `db.sql` already has the first migration. Mark it as applied once, before the first `db push`:

```bash
npx supabase migration repair --status applied 20230408000000
```

`npx supabase migration new <name>` creates the file for the next change.

### Admins

Admins see all users and can open their projects, but not change them. Add one in the SQL editor of Supabase, after they have signed in once:

```sql
insert into admins (user_id)
select id from auth.users where email = '<email>'
returning user_id;
```

It has to return exactly one row.
