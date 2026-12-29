import { useState } from 'react'
import type { Perfil } from '../types.ts'
import type { LegalDoc } from './LegalModal.tsx'
import { ObjetivosView } from './ObjetivosView.tsx'
import { TareasView } from './TareasView.tsx'
import { PlataView } from './PlataView.tsx'
import { CuentaView } from './CuentaView.tsx'
import { aplicarTema, leerTemaGuardado, type Tema } from '../lib/theme.ts'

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
  const [tema, setTema] = useState<Tema>(() => leerTemaGuardado())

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
              className="brand-logo"
            />
            <span className="brand-name">BTY</span>
          </div>

          <div className="topbar-right">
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

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={handleToggleTema}
              aria-label={
                tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
              }
              title={
                tema === 'dark' ? 'Modo claro' : 'Modo oscuro'
              }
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
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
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
        <div key={seccion} className="view-enter">
          {seccion === 'tareas' && <TareasView userId={perfil.id} />}
          {seccion === 'objetivos' && <ObjetivosView userId={perfil.id} />}
          {seccion === 'plata' && <PlataView userId={perfil.id} />}
          {seccion === 'cuenta' && (
            <CuentaView
              perfil={perfil}
              onSignOut={onSignOut}
              onAccountDeleted={onAccountDeleted}
              onOpenLegal={onOpenLegal}
            />
          )}
        </div>
      </main>
    </div>
  )
}
