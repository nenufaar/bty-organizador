# Guía de seguridad con 2 cuentas y copia de seguridad semanal — BTY

## 1. Cómo guardar una copia de seguridad semanal gratis (5 minutos)

El plan gratuito de Supabase **no hace copias de seguridad automáticas** y **pausa el proyecto tras 7 días sin uso**. Haciendo esto una vez por semana (por ejemplo, todos los domingos) evitás ambas cosas:

1. Entrá a https://supabase.com/dashboard → abrí tu proyecto **`bty`**.
2. En el menú izquierdo, tocá **Table Editor**.
3. Creá en tu PC (fuera de la carpeta `bty`, por ejemplo en `Documentos/BTY-Backups/2026-12-29/`) una carpeta con la fecha de hoy.
4. Para **cada una de las 5 tablas** (`perfiles`, `objetivos`, `tareas`, `categorias`, `movimientos`):
   - Hacé clic en la tabla.
   - Tocá **Export** (arriba a la derecha) → **Export as CSV**.
   - Guardá el archivo en la carpeta con la fecha de hoy.
5. **Tip extra:** ponete un recordatorio semanal en Google Calendar (*"Backup BTY"*). Si además te logueás en BTY una vez por semana, el proyecto nunca se pausa.
6. **Seguridad:** guardá esas copias en un lugar privado (nunca las subas a GitHub), porque contienen datos personales de usuarios.

*(Además, cada usuario individual puede bajar sus propios datos en JSON cuando quiera desde **Mi cuenta → Descargar mis datos**.)*

---

## 2. Prueba de seguridad RLS con 2 cuentas de Google

Esta prueba confirma que **ninguna cuenta puede ver, editar ni borrar datos de la otra**:

1. En **Google Cloud Console** → tu proyecto `BTY` → **Google Auth platform → Audience → Test users**, agregá una **segunda cuenta de Google** tuya (o de alguien de confianza).
2. En tu navegador normal (sesión con **Cuenta A**), creá en BTY:
   - 1 objetivo de prueba (ej. `"Solo Cuenta A"`).
   - 1 tarea de prueba (ej. `"Tarea A"`).
   - 1 movimiento de Plata (ej. `$ 1234`, nota `"Movimiento A"`).
3. Abrí una **ventana de incógnito / privada**, entrá a https://bty-organizador.pages.dev/, marcá las 3 casillas e iniciá sesión con **Cuenta B**.
4. Confirmá en **Cuenta B**:
   - En **Objetivos**, **Tareas** y **Plata** **NO** aparece nada de la Cuenta A.
   - En **Mi cuenta → Descargar mis datos (JSON)**, el archivo solo trae datos de la Cuenta B.
   - Creá 1 objetivo/tarea/movimiento propio en **Cuenta B**, volvé a la ventana normal (**Cuenta A**), recargá (`F5`) y confirmá que **NO** aparece nada de la Cuenta B.
5. **Probar Borrar mi cuenta (en Cuenta B, la de prueba):**
   - En **Cuenta B** → **Mi cuenta → Borrar mi cuenta...** → escribí `BORRAR` → confirmá.
   - Verificá que te saca a la pantalla de ingreso.
   - En Supabase → **Table Editor**, confirmá que ya **no** existen filas de la Cuenta B, y que las de la Cuenta A siguen intactas.
   - En Supabase → **Authentication → Users**, confirmá que la Cuenta B ya no aparece.

### Prueba extra en SQL Editor (opcional, 30 segundos)
En Supabase → **SQL Editor → New query**, pegá y ejecutá esto para verificar que las 5 tablas tienen **RLS activado (`rowsecurity = true`)**:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('perfiles', 'objetivos', 'tareas', 'categorias', 'movimientos')
order by tablename;
```

Las 5 filas deben mostrar `true` en la columna `rowsecurity`.

---

## 3. Qué falta antes de abrir BTY al público general (Semana 2+)

- [ ] Completar tus datos reales en lugar de `[nombre y apellido]`, `[domicilio]` y `[correo]` en `src/components/LegalModal.tsx`.
- [ ] Revisar los borradores legales con un abogado/a y consultar/tramitar la inscripción ante la **AAIP (TAD)**.
- [ ] Pasar Google Cloud de modo **Testing (Prueba)** a **In production** (mientras tanto podés sumar hasta 100 usuarios de prueba a mano).
- [ ] Probar BTY en un **celular real** en ventana privada (sin tu sesión iniciada).
- [ ] *(Opcional, con costo)* Comprar dominio propio y conectarlo a Cloudflare Pages + actualizar `Site URL` / `Redirect URLs` en Supabase y Google Cloud.
