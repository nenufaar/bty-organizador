import { Suspense, lazy, useState } from 'react'
import type { Perfil } from '../types.ts'
import type { LegalDoc } from './LegalModal.tsx'
import { aplicarTema, leerTemaGuardado, type Tema } from '../lib/theme.ts'

const TareasView = lazy(() =>
  import('./TareasView.tsx').then((m) => ({ default: m.TareasView })),
)
const ObjetivosView = lazy(() =>
  import('./ObjetivosView.tsx').then((m) => ({ default: m.ObjetivosView })),
)
const PlataView = lazy(() =>
  import('./PlataView.tsx').then((m) => ({ default: m.PlataView })),
)
const CuentaView = lazy(() =>
  import('./CuentaView.tsx').then((m) => ({ default: m.CuentaView })),
)

export type Seccion = 'tareas' | 'objetivos' | 'plata' | 'cuenta'

interface AppShellProps {
  perfil: Perfil
  onSignOut: () => Promise<void>
  onAccountDeleted: () => Promise<void>
  onOpenLegal: (doc: LegalDoc) => void
}

export function AppShell({
  perfil,
  onSignOut,
  onAccountDeleted,
  onOpenLegal,
}: AppShellProps) {
  const [seccion, setSeccion] = useState<Seccion>('tareas')
  const [visitadas, setVisitadas] = useState<Record<Seccion, boolean>>({
    tareas: true,
    objetivos: false,
    plata: false,
    cuenta: false,
  })
  const [tema, setTema] = useState<Tema>(() => leerTemaGuardado())

  const irASeccion = (next: Seccion) => {
    setSeccion(next)
    setVisitadas((prev) => (prev[next] ? prev : { ...prev, [next]: true }))
  }

  const handleToggleTema = () => {
    const siguiente: Tema = tema === 'dark' ? 'light' : 'dark'
    setTema(siguiente)
    aplicarTema(siguiente)
  }

  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <img
              src="/bty-logo.png"
              alt="BTY"
              width={270}
              height={200}
              className="brand-logo"
            />
            <span className="brand-name">BTY</span>
          </div>

          <div className="topbar-right">
            <nav className="nav-links" aria-label="Navegación principal">
              <button
                type="button"
                className={`nav-btn ${seccion === 'tareas' ? 'active' : ''}`}
                onClick={() => irASeccion('tareas')}
              >
                <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                <span>Tareas</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${seccion === 'objetivos' ? 'active' : ''}`}
                onClick={() => irASeccion('objetivos')}
              >
                <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="6" />
                  <circle cx="12" cy="12" r="2" />
                </svg>
                <span>Objetivos</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${seccion === 'plata' ? 'active' : ''}`}
                onClick={() => irASeccion('plata')}
              >
                <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                <span>Plata</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${seccion === 'cuenta' ? 'active' : ''}`}
                onClick={() => irASeccion('cuenta')}
              >
                <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <span>Cuenta</span>
              </button>
            </nav>

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={handleToggleTema}
              aria-label={
                tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
              }
              title={tema === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            >
              {tema === 'dark' ? (
                <svg
                  key="sun"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="theme-icon"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l1.41-1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  key="moon"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="theme-icon"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <Suspense
          fallback={
            <section className="panel-card">
              <p className="empty-state">Cargando sección...</p>
            </section>
          }
        >
          {visitadas.tareas && (
            <div hidden={seccion !== 'tareas'} className={seccion === 'tareas' ? 'view-enter' : ''}>
              <TareasView userId={perfil.id} />
            </div>
          )}
          {visitadas.objetivos && (
            <div hidden={seccion !== 'objetivos'} className={seccion === 'objetivos' ? 'view-enter' : ''}>
              <ObjetivosView userId={perfil.id} />
            </div>
          )}
          {visitadas.plata && (
            <div hidden={seccion !== 'plata'} className={seccion === 'plata' ? 'view-enter' : ''}>
              <PlataView userId={perfil.id} activa={seccion === 'plata'} />
            </div>
          )}
          {visitadas.cuenta && (
            <div hidden={seccion !== 'cuenta'} className={seccion === 'cuenta' ? 'view-enter' : ''}>
              <CuentaView
                perfil={perfil}
                onSignOut={onSignOut}
                onAccountDeleted={onAccountDeleted}
                onOpenLegal={onOpenLegal}
              />
            </div>
          )}
        </Suspense>
      </main>
    </div>
  )
}
