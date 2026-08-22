-- ============================================================================
-- El Halcón · Catálogo público · Acceso de solo lectura para el rol `anon`
-- ----------------------------------------------------------------------------
-- Correr COMPLETO en el SQL Editor de Supabase (una sola vez).
--
-- El catálogo online consulta sin autenticación (rol `anon`). Las tablas ya
-- tienen RLS habilitado (ver schema.sql del admin); acá se agregan las políticas
-- y grants que permiten LECTURA anónima de lo que el sitio necesita. NADA de
-- escritura: el `anon` solo puede SELECT.
--
-- Los buckets de Storage ('productos','marcas','banners','categorias') ya son
-- públicos, así que las imágenes se leen por su URL pública sin políticas extra.
-- ============================================================================

-- ─────────────────────────────────────────────
-- 1. GRANTS · el rol `anon` necesita el privilegio sobre el objeto
--    (RLS filtra filas, pero primero hace falta el GRANT).
-- ─────────────────────────────────────────────

grant usage on schema public to anon;

grant select on
    marca, etiqueta, categoria, producto,
    producto_imagen, producto_etiqueta, descuento,
    parametro, banner
to anon;

grant select on vw_producto_detalle  to anon;
grant select on vw_categoria_detalle to anon;

-- ─────────────────────────────────────────────
-- 2. POLÍTICAS RLS · lectura anónima
-- ─────────────────────────────────────────────

-- Catálogos de lectura total.
do $$
declare t text;
begin
    foreach t in array array[
        'marca','etiqueta','categoria','parametro','banner',
        'producto_imagen','producto_etiqueta','descuento'
    ]
    loop
        execute format('drop policy if exists p_anon_read on %I', t);
        execute format(
            'create policy p_anon_read on %I for select to anon using (true)', t);
    end loop;
end $$;

-- Productos: el público SOLO ve los activos. La vista vw_producto_detalle es
-- security_invoker, así que hereda esta restricción automáticamente.
drop policy if exists p_anon_read on producto;
create policy p_anon_read on producto
    for select to anon using (activo = 1);
