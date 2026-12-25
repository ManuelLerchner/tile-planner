# Tile Planner

A project built for my Dad to help him plan his next tile project. It is a simple web app that allows him to draw a floor plan and place tiles into it.

Hosted at: [https://tile-planner.manuellerchner.de/](https://tile-planner.manuellerchner.de/)

## Features

- Draw the floor plan
- Select different tiling patterns
- Move the tiles around to find the best layout
- Automatically calculate the amount of tiles needed
- Store & Edit your plans
- Print the plan to scale on A4, or save it as PDF
- Cut plan with numbered pieces, narrow-cut warnings and offcut reuse
- Search for the tile position with the least waste
- 3D view with ray-traced photos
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

## Demo Images

![image](https://user-images.githubusercontent.com/54124311/230743027-bc21c573-185d-4827-a559-b180d040168c.png)

![image](https://user-images.githubusercontent.com/54124311/230743005-0d89e1f2-d45d-42f1-8028-cff4cbb5ef68.png)

![image](https://user-images.githubusercontent.com/54124311/231230075-6dbc4056-6f36-40ef-860c-f5ee5b08afc1.png)


