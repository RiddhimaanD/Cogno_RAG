alter table documents
  add column if not exists has_images boolean not null default false,
  add column if not exists ocr_used boolean not null default false,
  add column if not exists extraction_warning text;

alter table document_chunks
  add column if not exists chunk_type text not null default 'text'
    check (chunk_type in ('text', 'image_caption'));
