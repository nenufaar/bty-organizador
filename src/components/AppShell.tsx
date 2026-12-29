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
                tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
              }
            >
              <span aria-hidden="true">{tema === 'dark' ? '☀️' : '🌙'}</span>
              <span className="theme-toggle-label">
                {tema === 'dark' ? 'Claro' : 'Oscuro'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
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
      </main>
    </div>
  )
}
