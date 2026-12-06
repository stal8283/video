-- Full mock exam: one exam pass covers the speaking test and the 3 writing corrections of the mock.
alter table public.profiles add column exam_ee_used int not null default 0 check (exam_ee_used >= 0);
alter table public.profiles add column exam_kind text check (exam_kind in ('eo', 'mock'));
