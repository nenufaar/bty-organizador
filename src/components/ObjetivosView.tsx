import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import type { Objetivo, PlazoObjetivo } from '../types.ts'

interface ObjetivosViewProps {
  userId: string
}

const PLAZOS: { id: PlazoObjetivo; label: string; placeholder: string }[] = [
  {
    id: 'corto',
    label: 'Corto plazo',
    placeholder: 'Ej.: Publicar la primera versión de BTY',
  },
  {
    id: 'medio',
    label: 'Medio plazo',
    placeholder: 'Ej.: Conseguir mi primer trabajo en sistemas',
  },
  {
    id: 'largo',
    label: 'Largo plazo',
    placeholder: 'Ej.: Tener mi propio proyecto estable',
  },
]

function formatearFechaCorta(iso: string | null): string {
  if (!iso) return ''
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return ''
  return fecha.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function ObjetivosView({ userId }: ObjetivosViewProps) {
  const [objetivos, setObjetivos] = useState<Objetivo[]>([])
  const [plazoActivo, setPlazoActivo] = useState<PlazoObjetivo>('corto')
  const [nuevoTitulo, setNuevoTitulo] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [editTitulo, setEditTitulo] = useState('')
  const [editPlazo, setEditPlazo] = useState<PlazoObjetivo>('corto')
  const [confirmarBorrarId, setConfirmarBorrarId] = useState<string | null>(null)

  const cargarObjetivos = useCallback(async () => {
    if (!supabase) return
    setError(null)
    const { data, error: fetchErr } = await supabase
      .from('objetivos')
      .select('*')
      .eq('user_id', userId)
      .order('creado_en', { ascending: false })

    if (fetchErr) {
      setError('No se pudieron cargar tus objetivos. Probá recargar la página.')
    } else {
      setObjetivos((data ?? []) as Objetivo[])
    }
    setCargando(false)
  }, [userId])

  useEffect(() => {
    void cargarObjetivos()
  }, [cargarObjetivos])

  const conteos = useMemo(() => {
    const base: Record<PlazoObjetivo, number> = {
      corto: 0,
      medio: 0,
      largo: 0,
    }
    for (const o of objetivos) {
      if (!o.cumplido) base[o.plazo] += 1
    }
    return base
  }, [objetivos])

  const delPlazo = useMemo(
    () => objetivos.filter((o) => o.plazo === plazoActivo),
    [objetivos, plazoActivo],
  )

  const pendientes = delPlazo.filter((o) => !o.cumplido)
  const cumplidos = delPlazo.filter((o) => o.cumplido)

  const configPlazo =
    PLAZOS.find((p) => p.id === plazoActivo) ?? PLAZOS[0]

  const handleCrear = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    const titulo = nuevoTitulo.trim()
    if (!titulo) return

    setGuardando(true)
    setError(null)

    const { data, error: insertErr } = await supabase
      .from('objetivos')
      .insert({
        user_id: userId,
        titulo,
        plazo: plazoActivo,
        cumplido: false,
      })
      .select('*')
      .single()

    setGuardando(false)

    if (insertErr) {
      setError('No se pudo guardar el objetivo. Intentá de nuevo.')
      return
    }

    setObjetivos((prev) => [data as Objetivo, ...prev])
    setNuevoTitulo('')
  }

  const handleToggleCumplido = async (obj: Objetivo) => {
    if (!supabase) return
    setError(null)
    const nuevoEstado = !obj.cumplido
    const cumplidoEn = nuevoEstado ? new Date().toISOString() : null

    const { data, error: updateErr } = await supabase
      .from('objetivos')
      .update({
        cumplido: nuevoEstado,
        cumplido_en: cumplidoEn,
      })
      .eq('id', obj.id)
      .select('*')
      .single()

    if (updateErr) {
      setError('No se pudo actualizar el objetivo.')
      return
    }

    setObjetivos((prev) =>
      prev.map((item) => (item.id === obj.id ? (data as Objetivo) : item)),
    )
  }

  const iniciarEdicion = (obj: Objetivo) => {
    setEditandoId(obj.id)
    setEditTitulo(obj.titulo)
    setEditPlazo(obj.plazo)
    setConfirmarBorrarId(null)
  }

  const handleGuardarEdicion = async (e: FormEvent, obj: Objetivo) => {
    e.preventDefault()
    if (!supabase) return
    const titulo = editTitulo.trim()
    if (!titulo) return

    setError(null)
    const { data, error: updateErr } = await supabase
      .from('objetivos')
      .update({
        titulo,
        plazo: editPlazo,
      })
      .eq('id', obj.id)
      .select('*')
      .single()

    if (updateErr) {
      setError('No se pudieron guardar los cambios del objetivo.')
      return
    }

    setObjetivos((prev) =>
      prev.map((item) => (item.id === obj.id ? (data as Objetivo) : item)),
    )
    setEditandoId(null)
    if (editPlazo !== plazoActivo) {
      setPlazoActivo(editPlazo)
    }
  }

  const handleBorrar = async (id: string) => {
    if (!supabase) return
    setError(null)
    const { error: deleteErr } = await supabase
      .from('objetivos')
      .delete()
      .eq('id', id)

    if (deleteErr) {
      setError('No se pudo borrar el objetivo.')
      return
    }

    setObjetivos((prev) => prev.filter((item) => item.id !== id))
    setConfirmarBorrarId(null)
  }

  const renderItem = (obj: Objetivo) => {
    const editando = editandoId === obj.id
    const confirmandoBorrar = confirmarBorrarId === obj.id

    if (editando) {
      return (
        <li key={obj.id} className="item-row item-row-editing">
          <form
            className="inline-edit-form"
            onSubmit={(e) => void handleGuardarEdicion(e, obj)}
          >
            <input
              type="text"
              className="text-input"
              value={editTitulo}
              onChange={(e) => setEditTitulo(e.target.value)}
              maxLength={200}
              aria-label="Editar título del objetivo"
              autoFocus
            />
            <select
              className="select-input"
              value={editPlazo}
              onChange={(e) => setEditPlazo(e.target.value as PlazoObjetivo)}
              aria-label="Plazo del objetivo"
            >
              {PLAZOS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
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
        key={obj.id}
        className={`item-row ${obj.cumplido ? 'item-row-done' : ''}`}
      >
        <button
          type="button"
          className={`check-circle ${obj.cumplido ? 'checked' : ''}`}
          onClick={() => void handleToggleCumplido(obj)}
          aria-label={
            obj.cumplido ? 'Marcar como pendiente' : 'Marcar como cumplido'
          }
          title={
            obj.cumplido ? 'Marcar como pendiente' : 'Marcar como cumplido'
          }
        >
          {obj.cumplido ? '✓' : ''}
        </button>

        <div className="item-content">
          <span className={`item-title ${obj.cumplido ? 'done' : ''}`}>
            {obj.titulo}
          </span>
          {obj.cumplido && obj.cumplido_en && (
            <span className="item-meta">
              Cumplido el {formatearFechaCorta(obj.cumplido_en)}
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
                onClick={() => void handleBorrar(obj.id)}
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
                onClick={() => iniciarEdicion(obj)}
              >
                Editar
              </button>
              <button
                type="button"
                className="btn-small btn-small-danger-outline"
                onClick={() => {
                  setConfirmarBorrarId(obj.id)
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
          <h1 className="panel-title">Objetivos</h1>
          <p className="panel-muted">
            Organizá tus metas por plazo en pocos clics.
          </p>
        </div>
      </div>

      <div className="tabs-row" role="tablist" aria-label="Plazo de objetivos">
        {PLAZOS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={plazoActivo === p.id}
            className={`tab-pill ${plazoActivo === p.id ? 'active' : ''}`}
            onClick={() => {
              setPlazoActivo(p.id)
              setEditandoId(null)
              setConfirmarBorrarId(null)
            }}
          >
            <span>{p.label}</span>
            <span className="tab-count">{conteos[p.id]}</span>
          </button>
        ))}
      </div>

      <form className="quick-add-form" onSubmit={(e) => void handleCrear(e)}>
        <input
          type="text"
          className="text-input"
          placeholder={configPlazo.placeholder}
          value={nuevoTitulo}
          onChange={(e) => setNuevoTitulo(e.target.value)}
          maxLength={200}
          aria-label={`Nuevo objetivo de ${configPlazo.label}`}
        />
        <button
          type="submit"
          className="btn-primary"
          disabled={!nuevoTitulo.trim() || guardando}
        >
          {guardando ? 'Guardando...' : 'Agregar'}
        </button>
      </form>

      {error && <p className="error-box">{error}</p>}

      {cargando ? (
        <p className="empty-state">Cargando objetivos...</p>
      ) : pendientes.length === 0 && cumplidos.length === 0 ? (
        <p className="empty-state">
          Todavía no tenés objetivos de {configPlazo.label.toLowerCase()}.
          Escribí el primero arriba y tocá <strong>Agregar</strong>.
        </p>
      ) : (
        <>
          {pendientes.length > 0 && (
            <ul className="items-list">{pendientes.map(renderItem)}</ul>
          )}

          {cumplidos.length > 0 && (
            <div className="done-section">
              <h2 className="section-subtitle">
                Cumplidos ({cumplidos.length})
              </h2>
              <ul className="items-list">{cumplidos.map(renderItem)}</ul>
            </div>
          )}
        </>
      )}
    </section>
  )
}
