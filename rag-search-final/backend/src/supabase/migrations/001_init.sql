create extension if not exists vector;
create extension if not exists pgcrypto;

create table if not exists documents (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  file_name     text not null,
  file_type     text not null,
  file_size     bigint not null,
  storage_path  text not null,
  status        text not null default 'uploaded'
                  check (status in ('uploaded','parsing','chunking','embedding','ready','failed')),
  error_message text,
  chunk_count   integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists documents_user_id_idx on documents(user_id);

create table if not exists document_chunks (
  id            uuid primary key default gen_random_uuid(),
  document_id   uuid not null references documents(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  chunk_index   integer not null,
  content       text not null,
  embedding     vector(768),
  created_at    timestamptz not null default now()
);

create index if not exists document_chunks_document_id_idx on document_chunks(document_id);
create index if not exists document_chunks_user_id_idx on document_chunks(user_id);

create index if not exists document_chunks_embedding_idx
  on document_chunks using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

create table if not exists query_history (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  question     text not null,
  answer       text not null,
  source_chunk_ids uuid[] not null default '{}',
  created_at   timestamptz not null default now()
);

create index if not exists query_history_user_id_idx on query_history(user_id);

alter table documents enable row level security;
alter table document_chunks enable row level security;
alter table query_history enable row level security;

create policy "documents_select_own" on documents
  for select using (auth.uid() = user_id);
create policy "documents_insert_own" on documents
  for insert with check (auth.uid() = user_id);
create policy "documents_update_own" on documents
  for update using (auth.uid() = user_id);
create policy "documents_delete_own" on documents
  for delete using (auth.uid() = user_id);

create policy "chunks_select_own" on document_chunks
  for select using (auth.uid() = user_id);
create policy "chunks_insert_own" on document_chunks
  for insert with check (auth.uid() = user_id);
create policy "chunks_delete_own" on document_chunks
  for delete using (auth.uid() = user_id);

create policy "history_select_own" on query_history
  for select using (auth.uid() = user_id);
create policy "history_insert_own" on query_history
  for insert with check (auth.uid() = user_id);

create or replace function match_chunks (
  query_embedding vector(768),
  match_user_id uuid,
  match_count int default 6
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  similarity float
)
language sql stable
as $$
  select
    document_chunks.id,
    document_chunks.document_id,
    document_chunks.content,
    1 - (document_chunks.embedding <=> query_embedding) as similarity
  from document_chunks
  where document_chunks.user_id = match_user_id
  order by document_chunks.embedding <=> query_embedding
  limit match_count;
$$;

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy "storage_own_files_select" on storage.objects
  for select using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "storage_own_files_insert" on storage.objects
  for insert with check (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "storage_own_files_delete" on storage.objects
  for delete using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);
