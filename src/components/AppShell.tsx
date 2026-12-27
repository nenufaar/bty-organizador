import { useState } from 'react'
import type { Perfil } from '../types.ts'
import type { LegalDoc } from './LegalModal.tsx'

export type Seccion = 'tareas' | 'objetivos' | 'plata' | 'cuenta'

interface AppShellProps {
  perfil: Perfil
  onSignOut: () => Promise<void>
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

export function AppShell({ perfil, onSignOut, onOpenLegal }: AppShellProps) {
  const [seccion, setSeccion] = useState<Seccion>('tareas')
  const [saliendo, setSaliendo] = useState(false)

  const handleSignOut = async () => {
    setSaliendo(true)
    try {
      await onSignOut()
    } finally {
      setSaliendo(false)
    }
  }

  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <img
              src="/bty-logo.png"
              alt="BTY"
              className="brand-logo"
            />
            <span className="brand-name">BTY</span>
          </div>

          <nav className="nav-links" aria-label="Navegación principal">
            <button
              type="button"
              className={`nav-btn ${seccion === 'tareas' ? 'active' : ''}`}
              onClick={() => setSeccion('tareas')}
            >
              Tareas
            </button>
            <button
              type="button"
              className={`nav-btn ${seccion === 'objetivos' ? 'active' : ''}`}
              onClick={() => setSeccion('objetivos')}
            >
              Objetivos
            </button>
            <button
              type="button"
              className={`nav-btn ${seccion === 'plata' ? 'active' : ''}`}
              onClick={() => setSeccion('plata')}
            >
              Plata
            </button>
            <button
              type="button"
              className={`nav-btn ${seccion === 'cuenta' ? 'active' : ''}`}
              onClick={() => setSeccion('cuenta')}
            >
              Mi cuenta
            </button>
          </nav>
        </div>
      </header>

      <main className="app-main">
        {seccion === 'tareas' && (
          <section className="panel-card">
            <h1 className="panel-title">Tareas diarias</h1>
            <p className="panel-muted">
              Hola{perfil.nombre ? `, ${perfil.nombre}` : ''}. Ya ingresaste
              con tu cuenta privada.
            </p>
            <div className="placeholder-box">
              Esta sección la construimos en el <strong>Día 4</strong>: crear,
              editar, borrar, completar tareas diarias y ver el historial por
              día.
            </div>
          </section>
        )}

        {seccion === 'objetivos' && (
          <section className="panel-card">
            <h1 className="panel-title">Objetivos</h1>
            <div className="placeholder-box">
              Esta sección la construimos en el <strong>Día 3</strong>:
              objetivos de corto, medio y largo plazo (crear, editar, borrar y
              marcar como cumplidos).
            </div>
          </section>
        )}

        {seccion === 'plata' && (
          <section className="panel-card">
            <h1 className="panel-title">Plata (pesos)</h1>
            <div className="placeholder-box">
              Esta sección la construimos en el <strong>Día 5</strong>: cargar
              ingresos y egresos a mano, categorías propias opcionales, totales
              y saldo por mes.
            </div>
          </section>
        )}

        {seccion === 'cuenta' && (
          <section className="panel-card">
            <h1 className="panel-title">Mi cuenta y privacidad</h1>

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

            <div className="account-note">
              En el <strong>Día 6</strong> agregamos los botones{' '}
              <em>Descargar mis datos (JSON)</em> y <em>Borrar mi cuenta</em>,
              más la versión completa de la Política de privacidad y Términos.
            </div>

            <div className="account-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => void handleSignOut()}
                disabled={saliendo}
              >
                {saliendo ? 'Cerrando sesión...' : 'Cerrar sesión'}
              </button>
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
        )}
      </main>
    </div>
  )
}
