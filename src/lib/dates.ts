/**
 * Devuelve la fecha local en formato YYYY-MM-DD (evita el desfasaje horario de UTC en Argentina).
 */
export function fechaLocalISO(fecha: Date = new Date()): string {
  const y = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * Convierte un timestamp ISO a la fecha local YYYY-MM-DD.
 */
export function timestampAFechaLocal(iso: string | null, fallback: string): string {
  if (!iso) return fallback
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return fallback
  return fechaLocalISO(d)
}

/**
 * Formatea YYYY-MM-DD como DD/MM/YYYY.
 */
export function formatearDiaAR(ymd: string): string {
  const [y, m, d] = ymd.split('-')
  if (!y || !m || !d) return ymd
  return `${d}/${m}/${y}`
}

/**
 * Formatea YYYY-MM-DD como "Hoy · DD/MM/YYYY", "Ayer · DD/MM/YYYY" o la fecha legible.
 */
export function etiquetaDia(ymd: string): string {
  const hoy = fechaLocalISO()
  if (ymd === hoy) return `Hoy · ${formatearDiaAR(ymd)}`

  const ayerDate = new Date()
  ayerDate.setDate(ayerDate.getDate() - 1)
  if (ymd === fechaLocalISO(ayerDate)) return `Ayer · ${formatearDiaAR(ymd)}`

  const [y, m, d] = ymd.split('-').map(Number)
  if (!y || !m || !d) return formatearDiaAR(ymd)
  const fecha = new Date(y, m - 1, d)
  const nombreDia = fecha.toLocaleDateString('es-AR', { weekday: 'long' })
  const capitalizado = nombreDia.charAt(0).toUpperCase() + nombreDia.slice(1)
  return `${capitalizado} · ${formatearDiaAR(ymd)}`
}

/**
 * Devuelve el mes local actual en formato YYYY-MM.
 */
export function mesLocalActual(): string {
  const hoy = new Date()
  const y = hoy.getFullYear()
  const m = String(hoy.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}
