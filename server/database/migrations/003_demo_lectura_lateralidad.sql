alter table public.historia_diagnosticos
  add column if not exists lateralidad text not null
    default 'No especificado'
    check (lateralidad in ('OD', 'OI', 'AO', 'No especificado'));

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
