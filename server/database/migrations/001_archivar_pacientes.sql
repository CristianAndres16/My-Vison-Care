alter table public.pacientes
  add column if not exists archivado_at timestamptz;

create index if not exists pacientes_usuario_activos_nombre_idx
  on public.pacientes (usuario_id, nombre_completo)
  where archivado_at is null;
