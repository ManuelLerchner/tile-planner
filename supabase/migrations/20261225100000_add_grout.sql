-- Run before deploying the cut plan: the editor writes this column on every save.
alter table drawings add column if not exists grout float not null default 0;
