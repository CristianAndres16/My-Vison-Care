create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete restrict,
  nombre_completo text not null check (length(trim(nombre_completo)) > 0),
  tipo_documento text not null check (
    tipo_documento in ('CC', 'TI', 'CE', 'RC', 'PA')
  ),
  numero_documento text not null check (length(trim(numero_documento)) > 0),
  telefono text,
  direccion text,
  ocupacion text,
  afiliacion text,
  archivado_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tipo_documento, numero_documento),
  unique (id, usuario_id)
);

create index pacientes_usuario_activos_nombre_idx
  on public.pacientes (usuario_id, nombre_completo)
  where archivado_at is null;

create table public.historias_clinicas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null,
  usuario_id uuid not null references auth.users (id) on delete restrict,
  fecha_atencion timestamptz not null default now(),
  edad_en_atencion smallint check (
    edad_en_atencion between 0 and 120
  ),
  sexo_en_atencion text,
  motivo_consulta text not null check (length(trim(motivo_consulta)) > 0),
  antecedentes text,
  agudeza_visual_sin_correccion jsonb not null default '{}'::jsonb
    check (jsonb_typeof(agudeza_visual_sin_correccion) = 'object'),
  agudeza_visual_con_correccion jsonb not null default '{}'::jsonb
    check (jsonb_typeof(agudeza_visual_con_correccion) = 'object'),
  lensometria jsonb not null default '{}'::jsonb
    check (jsonb_typeof(lensometria) = 'object'),
  refraccion jsonb not null default '{}'::jsonb
    check (jsonb_typeof(refraccion) = 'object'),
  retinoscopia jsonb not null default '{}'::jsonb
    check (jsonb_typeof(retinoscopia) = 'object'),
  estereopsis text,
  formula_final jsonb not null default '{}'::jsonb
    check (jsonb_typeof(formula_final) = 'object'),
  recomendaciones text,
  archivado_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (paciente_id, usuario_id)
    references public.pacientes (id, usuario_id)
    on delete restrict
);

create index historias_usuario_activas_fecha_idx
  on public.historias_clinicas (usuario_id, fecha_atencion desc)
  where archivado_at is null;

create table public.diagnosticos_cie10 (
  codigo text primary key,
  nombre text not null check (length(trim(nombre)) > 0)
);

create table public.historia_diagnosticos (
  historia_id uuid not null references public.historias_clinicas (id)
    on delete restrict,
  codigo_cie10 text not null references public.diagnosticos_cie10 (codigo)
    on delete restrict,
  es_principal boolean not null default false,
  lateralidad text not null default 'No especificado' check (
    lateralidad in ('OD', 'OI', 'AO', 'No especificado')
  ),
  primary key (historia_id, codigo_cie10)
);

create unique index historia_diagnostico_principal_unico
  on public.historia_diagnosticos (historia_id)
  where es_principal;

insert into public.diagnosticos_cie10 (codigo, nombre)
values
  ('H52.0', 'Hipermetropía'),
  ('H52.1', 'Miopía'),
  ('H52.2', 'Astigmatismo'),
  ('H52.4', 'Presbicia'),
  ('H53.0', 'Ambliopía ex anopsia (ojo perezoso)'),
  ('H53.1', 'Alteraciones visuales subjetivas (astenopía / fatiga visual)'),
  ('H00.1', 'Calacio (chalazión)'),
  ('H04.1', 'Síndrome de ojo seco / Otros trastornos de la glándula lagrimal'),
  ('H10.9', 'Conjuntivitis, no especificada'),
  ('H11.0', 'Pterigión'),
  ('H18.6', 'Queratocono'),
  ('H25.9', 'Catarata senil, no especificada'),
  ('H40.1', 'Glaucoma primario de ángulo abierto'),
  ('H50.0', 'Estrabismo concomitante convergente (endotropía)')
on conflict (codigo) do nothing;

alter table public.pacientes enable row level security;
alter table public.historias_clinicas enable row level security;
alter table public.diagnosticos_cie10 enable row level security;
alter table public.historia_diagnosticos enable row level security;

create policy pacientes_propietaria_lectura
  on public.pacientes
  for select
  to authenticated
  using ((select auth.uid()) = usuario_id);

create policy pacientes_propietaria_creacion
  on public.pacientes
  for insert
  to authenticated
  with check ((select auth.uid()) = usuario_id);

create policy pacientes_propietaria_actualizacion
  on public.pacientes
  for update
  to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

create policy historias_propietaria_lectura
  on public.historias_clinicas
  for select
  to authenticated
  using ((select auth.uid()) = usuario_id);

create policy historias_propietaria_creacion
  on public.historias_clinicas
  for insert
  to authenticated
  with check ((select auth.uid()) = usuario_id);

create policy historias_propietaria_actualizacion
  on public.historias_clinicas
  for update
  to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

create policy diagnosticos_cie10_lectura
  on public.diagnosticos_cie10
  for select
  to anon, authenticated
  using (true);

create policy historia_diagnosticos_propietaria_lectura
  on public.historia_diagnosticos
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.historias_clinicas historia
      where historia.id = historia_diagnosticos.historia_id
        and historia.usuario_id = (select auth.uid())
    )
  );

create policy historia_diagnosticos_propietaria_creacion
  on public.historia_diagnosticos
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.historias_clinicas historia
      where historia.id = historia_diagnosticos.historia_id
        and historia.usuario_id = (select auth.uid())
    )
  );

create policy historia_diagnosticos_propietaria_actualizacion
  on public.historia_diagnosticos
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.historias_clinicas historia
      where historia.id = historia_diagnosticos.historia_id
        and historia.usuario_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.historias_clinicas historia
      where historia.id = historia_diagnosticos.historia_id
        and historia.usuario_id = (select auth.uid())
    )
  );

create policy historia_diagnosticos_propietaria_eliminacion
  on public.historia_diagnosticos
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.historias_clinicas historia
      where historia.id = historia_diagnosticos.historia_id
        and historia.usuario_id = (select auth.uid())
    )
  );

create policy pacientes_bloqueo_escritura_demo
  on public.pacientes
  as restrictive
  for insert
  to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy pacientes_bloqueo_actualizacion_demo
  on public.pacientes
  as restrictive
  for update
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  )
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy pacientes_bloqueo_eliminacion_demo
  on public.pacientes
  as restrictive
  for delete
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy historias_bloqueo_escritura_demo
  on public.historias_clinicas
  as restrictive
  for insert
  to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy historias_bloqueo_actualizacion_demo
  on public.historias_clinicas
  as restrictive
  for update
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  )
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy historias_bloqueo_eliminacion_demo
  on public.historias_clinicas
  as restrictive
  for delete
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy historia_diagnosticos_bloqueo_escritura_demo
  on public.historia_diagnosticos
  as restrictive
  for insert
  to authenticated
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy historia_diagnosticos_bloqueo_actualizacion_demo
  on public.historia_diagnosticos
  as restrictive
  for update
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  )
  with check (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );

create policy historia_diagnosticos_bloqueo_eliminacion_demo
  on public.historia_diagnosticos
  as restrictive
  for delete
  to authenticated
  using (
    (select auth.jwt() -> 'app_metadata' ->> 'access_mode')
      is distinct from 'demo_read_only'
  );
revoke all on table
  public.pacientes,
  public.historias_clinicas,
  public.historia_diagnosticos,
  public.diagnosticos_cie10
from anon, authenticated;

grant select, insert, update on table
  public.pacientes,
  public.historias_clinicas
to authenticated;

grant select, insert, update, delete on table
  public.historia_diagnosticos
to authenticated;

grant select on table public.diagnosticos_cie10 to anon, authenticated;

create function public.actualizar_fecha_modificacion()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger pacientes_actualizar_fecha
before update on public.pacientes
for each row
execute function public.actualizar_fecha_modificacion();

create trigger historias_actualizar_fecha
before update on public.historias_clinicas
for each row
execute function public.actualizar_fecha_modificacion();

create or replace function public.guardar_historia_clinica(
  p_historia_id uuid,
  p_datos jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_usuario_id uuid := auth.uid();
  v_paciente_id uuid;
  v_historia_id uuid;
  v_archivado_at timestamptz;
  v_historia jsonb := p_datos -> 'historia';
  v_paciente jsonb := p_datos -> 'paciente';
  v_diagnostico jsonb;
begin
  if v_usuario_id is null then
    raise exception 'Se requiere una sesión autenticada.'
      using errcode = '42501';
  end if;

  if jsonb_typeof(p_datos) is distinct from 'object'
    or jsonb_typeof(v_paciente) is distinct from 'object'
    or jsonb_typeof(v_historia) is distinct from 'object'
    or jsonb_typeof(p_datos -> 'diagnosticos') is distinct from 'array' then
    raise exception 'Los datos de la historia clínica no son válidos.'
      using errcode = '22023';
  end if;

  if nullif(v_paciente ->> 'id', '') is not null then
    v_paciente_id := (v_paciente ->> 'id')::uuid;

    update public.pacientes
    set
      nombre_completo = v_paciente ->> 'nombre_completo',
      tipo_documento = v_paciente ->> 'tipo_documento',
      numero_documento = v_paciente ->> 'numero_documento',
      telefono = nullif(v_paciente ->> 'telefono', ''),
      direccion = nullif(v_paciente ->> 'direccion', ''),
      ocupacion = nullif(v_paciente ->> 'ocupacion', ''),
      afiliacion = nullif(v_paciente ->> 'afiliacion', '')
    where id = v_paciente_id
      and usuario_id = v_usuario_id
      and archivado_at is null
    returning id into v_paciente_id;

    if not found then
      raise exception 'No se encontró el paciente activo.'
        using errcode = 'P0002';
    end if;
  else
    select id, archivado_at
    into v_paciente_id, v_archivado_at
    from public.pacientes
    where usuario_id = v_usuario_id
      and tipo_documento = v_paciente ->> 'tipo_documento'
      and numero_documento = v_paciente ->> 'numero_documento';

    if found and v_archivado_at is not null then
      raise exception 'El paciente está archivado.'
        using errcode = 'P0001';
    end if;

    if found then
      update public.pacientes
      set
        nombre_completo = v_paciente ->> 'nombre_completo',
        telefono = nullif(v_paciente ->> 'telefono', ''),
        direccion = nullif(v_paciente ->> 'direccion', ''),
        ocupacion = nullif(v_paciente ->> 'ocupacion', ''),
        afiliacion = nullif(v_paciente ->> 'afiliacion', '')
      where id = v_paciente_id
        and usuario_id = v_usuario_id;
    else
      insert into public.pacientes (
        usuario_id,
        nombre_completo,
        tipo_documento,
        numero_documento,
        telefono,
        direccion,
        ocupacion,
        afiliacion
      )
      values (
        v_usuario_id,
        v_paciente ->> 'nombre_completo',
        v_paciente ->> 'tipo_documento',
        v_paciente ->> 'numero_documento',
        nullif(v_paciente ->> 'telefono', ''),
        nullif(v_paciente ->> 'direccion', ''),
        nullif(v_paciente ->> 'ocupacion', ''),
        nullif(v_paciente ->> 'afiliacion', '')
      )
      returning id into v_paciente_id;
    end if;
  end if;

  if p_historia_id is null then
    insert into public.historias_clinicas (
      paciente_id,
      usuario_id,
      edad_en_atencion,
      sexo_en_atencion,
      motivo_consulta,
      antecedentes,
      agudeza_visual_sin_correccion,
      agudeza_visual_con_correccion,
      lensometria,
      refraccion,
      formula_final,
      recomendaciones
    )
    values (
      v_paciente_id,
      v_usuario_id,
      nullif(v_historia ->> 'edad_en_atencion', '')::smallint,
      nullif(v_historia ->> 'sexo_en_atencion', ''),
      v_historia ->> 'motivo_consulta',
      nullif(v_historia ->> 'antecedentes', ''),
      coalesce(v_historia -> 'agudeza_visual_sin_correccion', '{}'::jsonb),
      coalesce(v_historia -> 'agudeza_visual_con_correccion', '{}'::jsonb),
      coalesce(v_historia -> 'lensometria', '{}'::jsonb),
      coalesce(v_historia -> 'refraccion', '{}'::jsonb),
      coalesce(v_historia -> 'formula_final', '{}'::jsonb),
      nullif(v_historia ->> 'recomendaciones', '')
    )
    returning id into v_historia_id;
  else
    update public.historias_clinicas
    set
      paciente_id = v_paciente_id,
      edad_en_atencion =
        nullif(v_historia ->> 'edad_en_atencion', '')::smallint,
      sexo_en_atencion = nullif(v_historia ->> 'sexo_en_atencion', ''),
      motivo_consulta = v_historia ->> 'motivo_consulta',
      antecedentes = nullif(v_historia ->> 'antecedentes', ''),
      agudeza_visual_sin_correccion =
        coalesce(v_historia -> 'agudeza_visual_sin_correccion', '{}'::jsonb),
      agudeza_visual_con_correccion =
        coalesce(v_historia -> 'agudeza_visual_con_correccion', '{}'::jsonb),
      lensometria = coalesce(v_historia -> 'lensometria', '{}'::jsonb),
      refraccion = coalesce(v_historia -> 'refraccion', '{}'::jsonb),
      formula_final = coalesce(v_historia -> 'formula_final', '{}'::jsonb),
      recomendaciones = nullif(v_historia ->> 'recomendaciones', '')
    where id = p_historia_id
      and usuario_id = v_usuario_id
      and archivado_at is null
    returning id into v_historia_id;

    if not found then
      raise exception 'No se encontró la historia clínica activa.'
        using errcode = 'P0002';
    end if;
  end if;

  delete from public.historia_diagnosticos
  where historia_id = v_historia_id;

  for v_diagnostico in
    select value
    from jsonb_array_elements(p_datos -> 'diagnosticos')
  loop
    insert into public.historia_diagnosticos (
      historia_id,
      codigo_cie10,
      es_principal,
      lateralidad
    )
    values (
      v_historia_id,
      v_diagnostico ->> 'codigo',
      coalesce((v_diagnostico ->> 'esPrincipal')::boolean, false),
      coalesce(
        nullif(v_diagnostico ->> 'lateralidad', ''),
        'No especificado'
      )
    );
  end loop;

  return v_historia_id;
end;
$$;

revoke all on function public.guardar_historia_clinica(uuid, jsonb)
from public, anon;

grant execute on function public.guardar_historia_clinica(uuid, jsonb)
to authenticated;
