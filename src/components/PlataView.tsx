import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import {
  fechaLocalISO,
  formatearDiaAR,
  mesLocalActual,
} from '../lib/dates.ts'
import type { Categoria, Movimiento, TipoMovimiento } from '../types.ts'

interface PlataViewProps {
  userId: string
  activa: boolean
}

const NUEVA_CAT_VALUE = '__nueva__'

function formatearARS(valor: number): string {
  const esEntero = Math.abs(valor - Math.round(valor)) < 0.001
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: esEntero ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(valor)
}

function parsearMonto(texto: string): number | null {
  const limpio = texto.trim().replace(/\s+/g, '')
  if (!limpio) return null

  // Permite "1500", "1500,50", "1500.50", "1.500,50" o "1,500.50"
  let normalizado = limpio
  if (limpio.includes(',') && limpio.includes('.')) {
    if (limpio.lastIndexOf(',') > limpio.lastIndexOf('.')) {
      normalizado = limpio.replace(/\./g, '').replace(',', '.')
    } else {
      normalizado = limpio.replace(/,/g, '')
    }
  } else if (limpio.includes(',')) {
    normalizado = limpio.replace(',', '.')
  }

  const num = Number(normalizado)
  if (!Number.isFinite(num) || num <= 0) return null
  return Math.round(num * 100) / 100
}

function cambiarMes(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number)
  if (!y || !m) return mesLocalActual()
  const fecha = new Date(y, m - 1 + delta, 1)
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
}

function etiquetaMes(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  if (!y || !m) return ym
  const fecha = new Date(y, m - 1, 1)
  const texto = fecha.toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function rangoDelMes(ym: string): { desde: string; hasta: string } {
  const [y, m] = ym.split('-').map(Number)
  const ultimoDia = new Date(y, m, 0).getDate()
  return {
    desde: `${ym}-01`,
    hasta: `${ym}-${String(ultimoDia).padStart(2, '0')}`,
  }
}

type FiltroMovimientos = 'todos' | 'ingreso' | 'egreso'

export function PlataView({ userId, activa }: PlataViewProps) {
  const [mesActivo, setMesActivo] = useState<string>(mesLocalActual())
  const [movimientos, setMovimientos] = useState<Movimiento[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [filtro, setFiltro] = useState<FiltroMovimientos>('todos')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement | null>(null)
  const montoInputRef = useRef<HTMLInputElement | null>(null)

  // Estado del formulario de alta
  const [tipo, setTipo] = useState<TipoMovimiento>('ingreso')
  const [montoTexto, setMontoTexto] = useState('')
  const [fecha, setFecha] = useState(fechaLocalISO())
  const [categoriaId, setCategoriaId] = useState<string>('')
  const [nota, setNota] = useState('')
  const [creandoCat, setCreandoCat] = useState(false)
  const [nombreNuevaCat, setNombreNuevaCat] = useState('')

  // Estado de edición / borrado inline
  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [editTipo, setEditTipo] = useState<TipoMovimiento>('egreso')
  const [editMonto, setEditMonto] = useState('')
  const [editFecha, setEditFecha] = useState('')
  const [editCategoriaId, setEditCategoriaId] = useState('')
  const [editNota, setEditNota] = useState('')
  const [confirmarBorrarId, setConfirmarBorrarId] = useState<string | null>(null)

  const cargarCategorias = useCallback(async () => {
    if (!supabase) return
    const { data, error: catErr } = await supabase
      .from('categorias')
      .select('*')
      .eq('user_id', userId)
      .order('nombre', { ascending: true })

    if (catErr) {
      setError('No se pudieron cargar las categorías.')
      return
    }
    setCategorias((data ?? []) as Categoria[])
  }, [userId])

  const cargarMovimientos = useCallback(async () => {
    if (!supabase) return
    setCargando(true)
    setError(null)
    const { desde, hasta } = rangoDelMes(mesActivo)

    const { data, error: movErr } = await supabase
      .from('movimientos')
      .select('*')
      .eq('user_id', userId)
      .gte('fecha', desde)
      .lte('fecha', hasta)
      .order('fecha', { ascending: false })
      .order('creado_en', { ascending: false })

    if (movErr) {
      setError('No se pudieron cargar los movimientos del mes.')
    } else {
      setMovimientos(
        ((data ?? []) as Movimiento[]).map((m) => ({
          ...m,
          monto: Number(m.monto),
        })),
      )
    }
    setCargando(false)
  }, [userId, mesActivo])

  useEffect(() => {
    void cargarCategorias()
  }, [cargarCategorias])

  useEffect(() => {
    void cargarMovimientos()
  }, [cargarMovimientos])

  const categoriasMap = useMemo(() => {
    const mapa = new Map<string, Categoria>()
    for (const c of categorias) mapa.set(c.id, c)
    return mapa
  }, [categorias])

  const categoriasDelTipo = useMemo(
    () => categorias.filter((c) => c.tipo === tipo),
    [categorias, tipo],
  )

  const categoriasEdicion = useMemo(
    () => categorias.filter((c) => c.tipo === editTipo),
    [categorias, editTipo],
  )

  const totales = useMemo(() => {
    let ingresosCentavos = 0
    let egresosCentavos = 0
    for (const m of movimientos) {
      const centavos = Math.round(Number(m.monto) * 100)
      if (m.tipo === 'ingreso') ingresosCentavos += centavos
      else egresosCentavos += centavos
    }
    return {
      ingresos: ingresosCentavos / 100,
      egresos: egresosCentavos / 100,
      saldo: (ingresosCentavos - egresosCentavos) / 100,
    }
  }, [movimientos])

  const handleCambiarTipo = useCallback((nuevoTipo: TipoMovimiento) => {
    setTipo(nuevoTipo)
    setCategoriaId('')
    setCreandoCat(false)
    setNombreNuevaCat('')
  }, [])

  // Atajo de teclado: tecla Z intercambia entre Ingreso y Egreso (solo cuando Plata está visible)
  useEffect(() => {
    if (!activa) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() !== 'z') return

      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return
      }

      e.preventDefault()
      handleCambiarTipo(tipo === 'ingreso' ? 'egreso' : 'ingreso')
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activa, tipo, handleCambiarTipo])

  const conteosFiltro = useMemo(() => {
    let ingresos = 0
    let egresos = 0
    for (const m of movimientos) {
      if (m.tipo === 'ingreso') ingresos += 1
      else egresos += 1
    }
    return {
      todos: movimientos.length,
      ingreso: ingresos,
      egreso: egresos,
    }
  }, [movimientos])

  const movimientosFiltrados = useMemo(() => {
    if (filtro === 'todos') return movimientos
    return movimientos.filter((m) => m.tipo === filtro)
  }, [movimientos, filtro])

  const handleCrearCategoria = async () => {
    if (!supabase) return
    const nombre = nombreNuevaCat.trim()
    if (!nombre) return

    const existente = categorias.find(
      (c) =>
        c.tipo === tipo && c.nombre.trim().toLowerCase() === nombre.toLowerCase(),
    )
    if (existente) {
      setCategoriaId(existente.id)
      setCreandoCat(false)
      setNombreNuevaCat('')
      return
    }

    setError(null)
    const { data, error: insertErr } = await supabase
      .from('categorias')
      .insert({
        user_id: userId,
        tipo,
        nombre,
      })
      .select('*')
      .single()

    if (insertErr) {
      setError('No se pudo crear la categoría.')
      return
    }

    const creada = data as Categoria
    setCategorias((prev) =>
      [...prev, creada].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    )
    setCategoriaId(creada.id)
    setCreandoCat(false)
    setNombreNuevaCat('')
  }

  const handleCrearMovimiento = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return

    const monto = parsearMonto(montoTexto)
    if (monto === null) {
      setError('Ingresá un monto válido mayor a 0.')
      return
    }
    if (!fecha) {
      setError('Elegí una fecha válida.')
      return
    }

    setGuardando(true)
    setError(null)

    const { data, error: insertErr } = await supabase
      .from('movimientos')
      .insert({
        user_id: userId,
        tipo,
        monto,
        fecha,
        categoria_id: categoriaId || null,
        nota: nota.trim() || null,
      })
      .select('*')
      .single()

    setGuardando(false)

    if (insertErr) {
      setError('No se pudo guardar el movimiento. Revisá los datos.')
      return
    }

    const nuevo: Movimiento = {
      ...(data as Movimiento),
      monto: Number((data as Movimiento).monto),
    }

    setMontoTexto('')
    setNota('')
    setAviso(null)

    const mesDelNuevo = nuevo.fecha.slice(0, 7)
    if (mesDelNuevo === mesActivo) {
      setMovimientos((prev) =>
        [nuevo, ...prev].sort(
          (a, b) =>
            b.fecha.localeCompare(a.fecha) ||
            b.creado_en.localeCompare(a.creado_en),
        ),
      )
    } else {
      setMesActivo(mesDelNuevo)
    }
  }

  const handlePrefijar = (mov: Movimiento) => {
    setEditandoId(null)
    setConfirmarBorrarId(null)
    setError(null)
    setCreandoCat(false)
    setNombreNuevaCat('')

    setTipo(mov.tipo)
    setMontoTexto(String(mov.monto).replace('.', ','))
    setFecha(fechaLocalISO())
    const catExiste =
      mov.categoria_id && categoriasMap.has(mov.categoria_id)
        ? mov.categoria_id
        : ''
    setCategoriaId(catExiste)
    setNota(mov.nota ?? '')
    setAviso(
      `Datos prefijados (${mov.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}). Revisá la fecha y tocá Agregar ${mov.tipo}.`,
    )

    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.setTimeout(() => {
      montoInputRef.current?.focus()
    }, 200)
  }

  const iniciarEdicion = (mov: Movimiento) => {
    setEditandoId(mov.id)
    setEditTipo(mov.tipo)
    setEditMonto(String(mov.monto).replace('.', ','))
    setEditFecha(mov.fecha)
    setEditCategoriaId(mov.categoria_id ?? '')
    setEditNota(mov.nota ?? '')
    setConfirmarBorrarId(null)
  }

  const handleGuardarEdicion = async (e: FormEvent, mov: Movimiento) => {
    e.preventDefault()
    if (!supabase) return

    const monto = parsearMonto(editMonto)
    if (monto === null) {
      setError('Ingresá un monto válido mayor a 0.')
      return
    }

    setError(null)
    const { data, error: updateErr } = await supabase
      .from('movimientos')
      .update({
        tipo: editTipo,
        monto,
        fecha: editFecha,
        categoria_id: editCategoriaId || null,
        nota: editNota.trim() || null,
      })
      .eq('id', mov.id)
      .select('*')
      .single()

    if (updateErr) {
      setError('No se pudieron guardar los cambios.')
      return
    }

    const actualizado: Movimiento = {
      ...(data as Movimiento),
      monto: Number((data as Movimiento).monto),
    }

    setEditandoId(null)
    if (actualizado.fecha.slice(0, 7) !== mesActivo) {
      setMovimientos((prev) => prev.filter((item) => item.id !== mov.id))
    } else {
      setMovimientos((prev) =>
        prev
          .map((item) => (item.id === mov.id ? actualizado : item))
          .sort(
            (a, b) =>
              b.fecha.localeCompare(a.fecha) ||
              b.creado_en.localeCompare(a.creado_en),
          ),
      )
    }
  }

  const handleBorrar = async (id: string) => {
    if (!supabase) return
    setError(null)
    const { error: deleteErr } = await supabase
      .from('movimientos')
      .delete()
      .eq('id', id)

    if (deleteErr) {
      setError('No se pudo borrar el movimiento.')
      return
    }

    setMovimientos((prev) => prev.filter((item) => item.id !== id))
    setConfirmarBorrarId(null)
  }

  return (
    <section className="panel-card">
      <div className="panel-header-row">
        <div>
          <h1 className="panel-title">Plata (pesos)</h1>
          <p className="panel-muted">
            Cargá tus ingresos y egresos a mano. Sin conexión con bancos.
          </p>
        </div>

        <div className="month-switcher" aria-label="Selector de mes">
          <button
            type="button"
            className="btn-small"
            onClick={() => setMesActivo((prev) => cambiarMes(prev, -1))}
            aria-label="Mes anterior"
          >
            ‹
          </button>
          <span className="month-label">{etiquetaMes(mesActivo)}</span>
          <button
            type="button"
            className="btn-small"
            onClick={() => setMesActivo((prev) => cambiarMes(prev, 1))}
            aria-label="Mes siguiente"
          >
            ›
          </button>
        </div>
      </div>

      <div className="summary-grid">
        <div className="summary-card income">
          <span className="summary-label">Ingresos del mes</span>
          <strong className="summary-value">
            {formatearARS(totales.ingresos)}
          </strong>
        </div>
        <div className="summary-card expense">
          <span className="summary-label">Egresos del mes</span>
          <strong className="summary-value">
            {formatearARS(totales.egresos)}
          </strong>
        </div>
        <div
          className={`summary-card balance ${totales.saldo < 0 ? 'negative' : ''}`}
        >
          <span className="summary-label">Saldo del mes</span>
          <strong className="summary-value">
            {formatearARS(totales.saldo)}
          </strong>
        </div>
      </div>

      <form
        ref={formRef}
        className="money-form"
        onSubmit={(e) => void handleCrearMovimiento(e)}
      >
        <div className="type-toggle-header">
          <div className="tabs-row" role="group" aria-label="Tipo de movimiento">
            <button
              type="button"
              className={`tab-pill ${tipo === 'ingreso' ? 'active-income' : ''}`}
              onClick={() => handleCambiarTipo('ingreso')}
            >
              Ingreso
            </button>
            <button
              type="button"
              className={`tab-pill ${tipo === 'egreso' ? 'active-expense' : ''}`}
              onClick={() => handleCambiarTipo('egreso')}
            >
              Egreso
            </button>
          </div>
          <span className="shortcut-hint">
            Atajo: <kbd>Z</kbd> para cambiar
          </span>
        </div>

        <div className="money-grid">
          <label className="field">
            <span>Monto ($)</span>
            <input
              ref={montoInputRef}
              type="text"
              inputMode="decimal"
              className="text-input"
              placeholder="Ej.: 15000 o 2500,50"
              value={montoTexto}
              onChange={(e) => setMontoTexto(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Fecha</span>
            <input
              type="date"
              className="text-input"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Categoría (opcional)</span>
            {creandoCat ? (
              <div className="inline-cat-creator">
                <input
                  type="text"
                  className="text-input"
                  placeholder="Nombre de la categoría"
                  value={nombreNuevaCat}
                  onChange={(e) => setNombreNuevaCat(e.target.value)}
                  maxLength={60}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      void handleCrearCategoria()
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn-small btn-small-primary"
                  onClick={() => void handleCrearCategoria()}
                  disabled={!nombreNuevaCat.trim()}
                >
                  Crear
                </button>
                <button
                  type="button"
                  className="btn-small"
                  onClick={() => {
                    setCreandoCat(false)
                    setNombreNuevaCat('')
                  }}
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <select
                className="select-input"
                value={categoriaId}
                onChange={(e) => {
                  if (e.target.value === NUEVA_CAT_VALUE) {
                    setCreandoCat(true)
                  } else {
                    setCategoriaId(e.target.value)
                  }
                }}
              >
                <option value="">Sin categoría</option>
                {categoriasDelTipo.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
                <option value={NUEVA_CAT_VALUE}>
                  + Crear nueva categoría...
                </option>
              </select>
            )}
          </label>

          <label className="field field-wide">
            <span>Nota (opcional)</span>
            <input
              type="text"
              className="text-input"
              placeholder="Ej.: Compra semanal, cobro freelance..."
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              maxLength={300}
            />
          </label>
        </div>

        {aviso && (
          <div className="prefill-notice">
            <span>{aviso}</span>
            <button
              type="button"
              className="btn-small"
              onClick={() => setAviso(null)}
            >
              Cerrar
            </button>
          </div>
        )}

        <div className="money-submit-row">
          <button
            type="submit"
            className="btn-primary"
            disabled={guardando || creandoCat}
          >
            {guardando
              ? 'Guardando...'
              : tipo === 'ingreso'
                ? 'Agregar ingreso'
                : 'Agregar egreso'}
          </button>
        </div>
      </form>

      {error && <p className="error-box">{error}</p>}

      <div className="panel-header-row">
        <h2 className="section-subtitle">
          Movimientos de {etiquetaMes(mesActivo)} ({movimientosFiltrados.length})
        </h2>

        <div
          className="tabs-row filter-tabs"
          role="tablist"
          aria-label="Filtrar movimientos del mes"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filtro === 'todos'}
            className={`tab-pill ${filtro === 'todos' ? 'active' : ''}`}
            onClick={() => setFiltro('todos')}
          >
            <span>Todo</span>
            <span className="tab-count">{conteosFiltro.todos}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filtro === 'ingreso'}
            className={`tab-pill ${filtro === 'ingreso' ? 'active-income' : ''}`}
            onClick={() => setFiltro('ingreso')}
          >
            <span>Ingresos</span>
            <span className="tab-count">{conteosFiltro.ingreso}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filtro === 'egreso'}
            className={`tab-pill ${filtro === 'egreso' ? 'active-expense' : ''}`}
            onClick={() => setFiltro('egreso')}
          >
            <span>Egresos</span>
            <span className="tab-count">{conteosFiltro.egreso}</span>
          </button>
        </div>
      </div>

      {cargando ? (
        <p className="empty-state">Cargando movimientos...</p>
      ) : movimientos.length === 0 ? (
        <p className="empty-state">
          No hay movimientos cargados en {etiquetaMes(mesActivo).toLowerCase()}.
        </p>
      ) : movimientosFiltrados.length === 0 ? (
        <p className="empty-state">
          No hay {filtro === 'ingreso' ? 'ingresos' : 'egresos'} cargados en{' '}
          {etiquetaMes(mesActivo).toLowerCase()}.
        </p>
      ) : (
        <ul className="items-list">
          {movimientosFiltrados.map((mov) => {
            const cat = mov.categoria_id
              ? categoriasMap.get(mov.categoria_id)
              : undefined
            const editando = editandoId === mov.id
            const confirmandoBorrar = confirmarBorrarId === mov.id

            if (editando) {
              return (
                <li key={mov.id} className="item-row item-row-editing">
                  <form
                    className="inline-edit-form"
                    onSubmit={(e) => void handleGuardarEdicion(e, mov)}
                  >
                    <select
                      className="select-input"
                      value={editTipo}
                      onChange={(e) => {
                        setEditTipo(e.target.value as TipoMovimiento)
                        setEditCategoriaId('')
                      }}
                      aria-label="Tipo"
                    >
                      <option value="egreso">Egreso</option>
                      <option value="ingreso">Ingreso</option>
                    </select>
                    <input
                      type="text"
                      inputMode="decimal"
                      className="text-input"
                      value={editMonto}
                      onChange={(e) => setEditMonto(e.target.value)}
                      aria-label="Monto"
                    />
                    <input
                      type="date"
                      className="text-input"
                      value={editFecha}
                      onChange={(e) => setEditFecha(e.target.value)}
                      aria-label="Fecha"
                    />
                    <select
                      className="select-input"
                      value={editCategoriaId}
                      onChange={(e) => setEditCategoriaId(e.target.value)}
                      aria-label="Categoría"
                    >
                      <option value="">Sin categoría</option>
                      {categoriasEdicion.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      className="text-input"
                      placeholder="Nota (opcional)"
                      value={editNota}
                      onChange={(e) => setEditNota(e.target.value)}
                      maxLength={300}
                      aria-label="Nota"
                    />
                    <div className="inline-edit-actions">
                      <button
                        type="submit"
                        className="btn-small btn-small-primary"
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
              <li key={mov.id} className="item-row money-row">
                <div className="item-content">
                  <div className="money-row-top">
                    <span
                      className={`money-amount ${mov.tipo === 'ingreso' ? 'income' : 'expense'}`}
                    >
                      {mov.tipo === 'ingreso' ? '+' : '-'}{' '}
                      {formatearARS(mov.monto)}
                    </span>
                    <span className="cat-chip">
                      {cat ? cat.nombre : 'Sin categoría'}
                    </span>
                  </div>
                  <div className="item-meta">
                    {formatearDiaAR(mov.fecha)}
                    {mov.nota ? ` · ${mov.nota}` : ''}
                  </div>
                </div>

                <div className="item-actions">
                  {confirmandoBorrar ? (
                    <>
                      <span className="confirm-label">¿Borrar?</span>
                      <button
                        type="button"
                        className="btn-small btn-small-danger"
                        onClick={() => void handleBorrar(mov.id)}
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
                        onClick={() => handlePrefijar(mov)}
                        title="Copiar estos datos al formulario de arriba para repetir el movimiento"
                      >
                        Prefijar
                      </button>
                      <button
                        type="button"
                        className="btn-small"
                        onClick={() => iniciarEdicion(mov)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn-small btn-small-danger-outline"
                        onClick={() => {
                          setConfirmarBorrarId(mov.id)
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
          })}
        </ul>
      )}
    </section>
  )
}
