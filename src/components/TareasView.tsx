import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import {
  etiquetaDia,
  fechaLocalISO,
  formatearDiaAR,
  timestampAFechaLocal,
} from '../lib/dates.ts'
import type { Tarea } from '../types.ts'

interface TareasViewProps {
  userId: string
}

type VistaTareas = 'hoy' | 'historial'

export function TareasView({ userId }: TareasViewProps) {
  const [tareas, setTareas] = useState<Tarea[]>([])
  const [vista, setVista] = useState<VistaTareas>('hoy')
  const [nuevoTitulo, setNuevoTitulo] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [editTitulo, setEditTitulo] = useState('')
  const [confirmarBorrarId, setConfirmarBorrarId] = useState<string | null>(null)

  const hoy = fechaLocalISO()

  const cargarTareas = useCallback(async () => {
    if (!supabase) return
    setError(null)
    const { data, error: fetchErr } = await supabase
      .from('tareas')
      .select('*')
      .eq('user_id', userId)
      .order('creado_en', { ascending: false })

    if (fetchErr) {
      setError('No se pudieron cargar tus tareas. Probá recargar la página.')
    } else {
      setTareas((data ?? []) as Tarea[])
    }
    setCargando(false)
  }, [userId])

  useEffect(() => {
    void cargarTareas()
  }, [cargarTareas])

  const pendientes = useMemo(
    () =>
      tareas
        .filter((t) => !t.completada)
        .sort((a, b) => a.fecha.localeCompare(b.fecha) || b.creado_en.localeCompare(a.creado_en)),
    [tareas],
  )

  const completadasHoy = useMemo(
    () =>
      tareas.filter(
        (t) =>
          t.completada && timestampAFechaLocal(t.completada_en, t.fecha) === hoy,
      ),
    [tareas, hoy],
  )

  const historialPorDia = useMemo(() => {
    const grupos = new Map<string, Tarea[]>()
    for (const t of tareas) {
      if (!t.completada) continue
      const dia = timestampAFechaLocal(t.completada_en, t.fecha)
      const lista = grupos.get(dia) ?? []
      lista.push(t)
      grupos.set(dia, lista)
    }
    return Array.from(grupos.entries())
      .sort(([diaA], [diaB]) => diaB.localeCompare(diaA))
      .map(([dia, lista]) => ({
        dia,
        tareas: lista.sort((a, b) =>
          (b.completada_en ?? b.creado_en).localeCompare(
            a.completada_en ?? a.creado_en,
          ),
        ),
      }))
  }, [tareas])

  const totalCompletadas = useMemo(
    () => tareas.filter((t) => t.completada).length,
    [tareas],
  )

  const handleCrear = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    const titulo = nuevoTitulo.trim()
    if (!titulo) return

    setGuardando(true)
    setError(null)

    const { data, error: insertErr } = await supabase
      .from('tareas')
      .insert({
        user_id: userId,
        titulo,
        fecha: fechaLocalISO(),
        completada: false,
      })
      .select('*')
      .single()

    setGuardando(false)

    if (insertErr) {
      setError('No se pudo guardar la tarea. Intentá de nuevo.')
      return
    }

    setTareas((prev) => [data as Tarea, ...prev])
    setNuevoTitulo('')
  }

  const handleToggleCompletada = async (tarea: Tarea) => {
    if (!supabase) return
    setError(null)
    const nuevoEstado = !tarea.completada
    const completadaEn = nuevoEstado ? new Date().toISOString() : null

    const { data, error: updateErr } = await supabase
      .from('tareas')
      .update({
        completada: nuevoEstado,
        completada_en: completadaEn,
      })
      .eq('id', tarea.id)
      .select('*')
      .single()

    if (updateErr) {
      setError('No se pudo actualizar la tarea.')
      return
    }

    setTareas((prev) =>
      prev.map((item) => (item.id === tarea.id ? (data as Tarea) : item)),
    )
  }

  const iniciarEdicion = (tarea: Tarea) => {
    setEditandoId(tarea.id)
    setEditTitulo(tarea.titulo)
    setConfirmarBorrarId(null)
  }

  const handleGuardarEdicion = async (e: FormEvent, tarea: Tarea) => {
    e.preventDefault()
    if (!supabase) return
    const titulo = editTitulo.trim()
    if (!titulo) return

    setError(null)
    const { data, error: updateErr } = await supabase
      .from('tareas')
      .update({ titulo })
      .eq('id', tarea.id)
      .select('*')
      .single()

    if (updateErr) {
      setError('No se pudieron guardar los cambios de la tarea.')
      return
    }

    setTareas((prev) =>
      prev.map((item) => (item.id === tarea.id ? (data as Tarea) : item)),
    )
    setEditandoId(null)
  }

  const handleBorrar = async (id: string) => {
    if (!supabase) return
    setError(null)
    const { error: deleteErr } = await supabase
      .from('tareas')
      .delete()
      .eq('id', id)

    if (deleteErr) {
      setError('No se pudo borrar la tarea.')
      return
    }

    setTareas((prev) => prev.filter((item) => item.id !== id))
    setConfirmarBorrarId(null)
  }

  const renderTarea = (tarea: Tarea, mostrarPendienteAnterior: boolean) => {
    const editando = editandoId === tarea.id
    const confirmandoBorrar = confirmarBorrarId === tarea.id
    const esDeDiaAnterior =
      mostrarPendienteAnterior && !tarea.completada && tarea.fecha < hoy

    if (editando) {
      return (
        <li key={tarea.id} className="item-row item-row-editing">
          <form
            className="inline-edit-form"
            onSubmit={(e) => void handleGuardarEdicion(e, tarea)}
          >
            <input
              type="text"
              className="text-input"
              value={editTitulo}
              onChange={(e) => setEditTitulo(e.target.value)}
              maxLength={200}
              aria-label="Editar tarea"
              autoFocus
            />
            <div className="inline-edit-actions">
              <button
                type="submit"
                className="btn-small btn-small-primary"
                disabled={!editTitulo.trim()}
              >
                Guardar
              </button>
              <button
                type="button"
                className="btn-small"
                onClick={() => setEditandoId(null)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </li>
      )
    }

    return (
      <li
        key={tarea.id}
        className={`item-row ${tarea.completada ? 'item-row-done' : ''}`}
      >
        <button
          type="button"
          className={`check-circle ${tarea.completada ? 'checked' : ''}`}
          onClick={() => void handleToggleCompletada(tarea)}
          aria-label={
            tarea.completada ? 'Marcar como pendiente' : 'Marcar como completada'
          }
          title={
            tarea.completada ? 'Marcar como pendiente' : 'Marcar como completada'
          }
        >
          {tarea.completada ? '✓' : ''}
        </button>

        <div className="item-content">
          <span className={`item-title ${tarea.completada ? 'done' : ''}`}>
            {tarea.titulo}
          </span>
          {esDeDiaAnterior && (
            <span className="date-chip">
              Pendiente del {formatearDiaAR(tarea.fecha)}
            </span>
          )}
          {tarea.completada && tarea.completada_en && (
            <span className="item-meta">
              Completada{' '}
              {new Date(tarea.completada_en).toLocaleTimeString('es-AR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        <div className="item-actions">
          {confirmandoBorrar ? (
            <>
              <span className="confirm-label">¿Borrar?</span>
              <button
                type="button"
                className="btn-small btn-small-danger"
                onClick={() => void handleBorrar(tarea.id)}
              >
                Sí
              </button>
              <button
                type="button"
                className="btn-small"
                onClick={() => setConfirmarBorrarId(null)}
              >
                No
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-small"
                onClick={() => iniciarEdicion(tarea)}
              >
                Editar
              </button>
              <button
                type="button"
                className="btn-small btn-small-danger-outline"
                onClick={() => {
                  setConfirmarBorrarId(tarea.id)
                  setEditandoId(null)
                }}
              >
                Borrar
              </button>
            </>
          )}
        </div>
      </li>
    )
  }

  return (
    <section className="panel-card">
      <div className="panel-header-row">
        <div>
          <h1 className="panel-title">Tareas diarias</h1>
          <p className="panel-muted">
            Cargá rápido lo que tenés que hacer hoy y revisá tu historial por
            día.
          </p>
        </div>
      </div>

      <div className="tabs-row" role="tablist" aria-label="Vista de tareas">
        <button
          type="button"
          role="tab"
          aria-selected={vista === 'hoy'}
          className={`tab-pill ${vista === 'hoy' ? 'active' : ''}`}
          onClick={() => {
            setVista('hoy')
            setEditandoId(null)
            setConfirmarBorrarId(null)
          }}
        >
          <span>Hoy</span>
          <span className="tab-count">{pendientes.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vista === 'historial'}
          className={`tab-pill ${vista === 'historial' ? 'active' : ''}`}
          onClick={() => {
            setVista('historial')
            setEditandoId(null)
            setConfirmarBorrarId(null)
          }}
        >
          <span>Historial</span>
          <span className="tab-count">{totalCompletadas}</span>
        </button>
      </div>

      {error && <p className="error-box">{error}</p>}

      {vista === 'hoy' ? (
        <>
          <form
            className="quick-add-form"
            onSubmit={(e) => void handleCrear(e)}
          >
            <input
              type="text"
              className="text-input"
              placeholder="Ej.: Responder mails, estudiar 30 min..."
              value={nuevoTitulo}
              onChange={(e) => setNuevoTitulo(e.target.value)}
              maxLength={200}
              aria-label="Nueva tarea de hoy"
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={!nuevoTitulo.trim() || guardando}
            >
              {guardando ? 'Guardando...' : 'Agregar'}
            </button>
          </form>

          {cargando ? (
            <p className="empty-state">Cargando tareas...</p>
          ) : pendientes.length === 0 && completadasHoy.length === 0 ? (
            <p className="empty-state">
              No tenés tareas cargadas para hoy. Escribí la primera arriba y
              tocá <strong>Agregar</strong>.
            </p>
          ) : (
            <>
              {pendientes.length === 0 ? (
                <p className="empty-state">
                  ¡No te quedan tareas pendientes!
                </p>
              ) : (
                <ul className="items-list">
                  {pendientes.map((t) => renderTarea(t, true))}
                </ul>
              )}

              {completadasHoy.length > 0 && (
                <div className="done-section">
                  <h2 className="section-subtitle">
                    Completadas hoy ({completadasHoy.length})
                  </h2>
                  <ul className="items-list">
                    {completadasHoy.map((t) => renderTarea(t, false))}
                  </ul>
                </div>
              )}
            </>
          )}
        </>
      ) : cargando ? (
        <p className="empty-state">Cargando historial...</p>
      ) : historialPorDia.length === 0 ? (
        <p className="empty-state">
          Todavía no completaste tareas. Cuando marques una como hecha, va a
          aparecer acá agrupada por día.
        </p>
      ) : (
        <div className="history-groups">
          {historialPorDia.map((grupo) => (
            <div key={grupo.dia} className="history-group">
              <div className="history-group-header">
                <h2 className="history-group-title">
                  {etiquetaDia(grupo.dia)}
                </h2>
                <span className="history-group-count">
                  {grupo.tareas.length}{' '}
                  {grupo.tareas.length === 1 ? 'completada' : 'completadas'}
                </span>
              </div>
              <ul className="items-list">
                {grupo.tareas.map((t) => renderTarea(t, false))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
