-- Imported content bank (3 dated listening/reading series, writing combinations, speaking topics).
-- Scores are now computed on the server; attempts keep the detailed correction for the dashboard.
alter table public.attempts add column detail jsonb;
alter table public.profiles add column ee_free_used int not null default 0 check (ee_free_used >= 0);
