import { useState } from 'react'
import { supabase } from '../lib/supabase.ts'
import { fechaLocalISO } from '../lib/dates.ts'
import type { Perfil } from '../types.ts'
import type { LegalDoc } from './LegalModal.tsx'

interface CuentaViewProps {
  perfil: Perfil
  onSignOut: () => Promise<void>
  onAccountDeleted: () => Promise<void>
  onOpenLegal: (doc: LegalDoc) => void
}

function formatearFecha(iso: string | null): string {
  if (!iso) return '—'
  const fecha = new Date(iso)
  if (Number.isNaN(fecha.getTime())) return '—'
  return fecha.toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function CuentaView({
  perfil,
  onSignOut,
  onAccountDeleted,
  onOpenLegal,
}: CuentaViewProps) {
  const [descargando, setDescargando] = useState(false)
  const [mensajeDescarga, setMensajeDescarga] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [mostrarBorrar, setMostrarBorrar] = useState(false)
  const [textoConfirmacion, setTextoConfirmacion] = useState('')
  const [borrando, setBorrando] = useState(false)
  const [saliendo, setSaliendo] = useState(false)

  const handleDescargarDatos = async () => {
    if (!supabase) return
    setDescargando(true)
    setError(null)
    setMensajeDescarga(null)

    try {
      const [perfilesRes, objetivosRes, tareasRes, categoriasRes, movimientosRes] =
        await Promise.all([
          supabase.from('perfiles').select('*').eq('id', perfil.id),
          supabase.from('objetivos').select('*').eq('user_id', perfil.id),
          supabase.from('tareas').select('*').eq('user_id', perfil.id),
          supabase.from('categorias').select('*').eq('user_id', perfil.id),
          supabase.from('movimientos').select('*').eq('user_id', perfil.id),
        ])

      const primerError =
        perfilesRes.error ||
        objetivosRes.error ||
        tareasRes.error ||
        categoriasRes.error ||
        movimientosRes.error

      if (primerError) {
        setError('No se pudieron reunir todos tus datos. Probá de nuevo.')
        return
      }

      const exportacion = {
        app: 'Better Than Yesterday (BTY)',
        version_exportacion: '1.0',
        exportado_en: new Date().toISOString(),
        perfil: perfilesRes.data?.[0] ?? null,
        objetivos: objetivosRes.data ?? [],
        tareas: tareasRes.data ?? [],
        categorias: categoriasRes.data ?? [],
        movimientos: movimientosRes.data ?? [],
      }

      const blob = new Blob([JSON.stringify(exportacion, null, 2)], {
        type: 'application/json;charset=utf-8',
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `bty-mis-datos-${fechaLocalISO()}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      setMensajeDescarga(
        `Descarga lista: ${exportacion.objetivos.length} objetivos, ${exportacion.tareas.length} tareas, ${exportacion.categorias.length} categorías y ${exportacion.movimientos.length} movimientos.`,
      )
    } finally {
      setDescargando(false)
    }
  }

  const handleBorrarCuenta = async () => {
    if (!supabase) return
    if (textoConfirmacion.trim().toUpperCase() !== 'BORRAR') return

    setBorrando(true)
    setError(null)

    const { error: rpcErr } = await supabase.rpc('eliminar_mi_cuenta')

    if (rpcErr) {
      setBorrando(false)
      setError(
        'No se pudo borrar la cuenta. Revisá que el archivo supabase/delete_account.sql se haya ejecutado en el SQL Editor de Supabase.',
      )
      return
    }

    await onAccountDeleted()
  }

  const handleSignOut = async () => {
    setSaliendo(true)
    try {
      await onSignOut()
    } finally {
      setSaliendo(false)
    }
  }

  const confirmacionValida = textoConfirmacion.trim().toUpperCase() === 'BORRAR'

  return (
    <section className="panel-card">
      <h1 className="panel-title">Mi cuenta y privacidad</h1>
      <p className="panel-muted">
        Todo lo que cargás en BTY es privado y se almacena en la Unión Europea
        (Frankfurt).
      </p>

      <dl className="account-info">
        <div>
          <dt>Nombre</dt>
          <dd>{perfil.nombre || 'Sin nombre'}</dd>
        </div>
        <div>
          <dt>Correo (de tu ingreso con Google)</dt>
          <dd>{perfil.correo || '—'}</dd>
        </div>
        <div>
          <dt>Mayoría de edad confirmada</dt>
          <dd>{perfil.mayor_de_18 ? 'Sí (18+)' : 'No'}</dd>
        </div>
        <div>
          <dt>Aceptación de privacidad y términos</dt>
          <dd>
            {formatearFecha(perfil.acepto_privacidad_en)} (versión{' '}
            {perfil.version_legal})
          </dd>
        </div>
        <div>
          <dt>Aceptación de datos en la UE (Frankfurt)</dt>
          <dd>{formatearFecha(perfil.acepto_transferencia_en)}</dd>
        </div>
      </dl>

      {error && <p className="error-box">{error}</p>}
      {mensajeDescarga && <p className="success-box">{mensajeDescarga}</p>}

      <div className="account-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={() => void handleDescargarDatos()}
          disabled={descargando || borrando}
        >
          {descargando ? 'Preparando archivo...' : 'Descargar mis datos (JSON)'}
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => void handleSignOut()}
          disabled={saliendo || borrando}
        >
          {saliendo ? 'Cerrando sesión...' : 'Cerrar sesión'}
        </button>
      </div>

      <div className="danger-zone">
        <h2 className="danger-title">Borrar mi cuenta</h2>
        <p className="danger-text">
          Elimina de forma definitiva tu perfil, objetivos, tareas, categorías,
          movimientos y tu acceso con Google. Esta acción no se puede deshacer.
        </p>

        {!mostrarBorrar ? (
          <button
            type="button"
            className="btn-small btn-small-danger-outline"
            onClick={() => {
              setMostrarBorrar(true)
              setTextoConfirmacion('')
              setError(null)
            }}
          >
            Borrar mi cuenta...
          </button>
        ) : (
          <div className="delete-confirm-box">
            <label className="field">
              <span>
                Para confirmar, escribí <strong>BORRAR</strong> en el recuadro:
              </span>
              <input
                type="text"
                className="text-input"
                value={textoConfirmacion}
                onChange={(e) => setTextoConfirmacion(e.target.value)}
                placeholder="BORRAR"
                autoComplete="off"
              />
            </label>
            <div className="delete-confirm-actions">
              <button
                type="button"
                className="btn-small btn-small-danger"
                disabled={!confirmacionValida || borrando}
                onClick={() => void handleBorrarCuenta()}
              >
                {borrando
                  ? 'Borrando cuenta...'
                  : 'Sí, borrar mi cuenta definitivamente'}
              </button>
              <button
                type="button"
                className="btn-small"
                disabled={borrando}
                onClick={() => {
                  setMostrarBorrar(false)
                  setTextoConfirmacion('')
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      <footer className="panel-footer-links">
        <button
          type="button"
          className="link-inline muted"
          onClick={() => onOpenLegal('privacidad')}
        >
          Política de privacidad
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          className="link-inline muted"
          onClick={() => onOpenLegal('terminos')}
        >
          Términos de uso
        </button>
      </footer>
    </section>
  )
}
