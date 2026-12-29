import { useState } from 'react'
import { ConsentCheckboxes } from './ConsentCheckboxes.tsx'
import type { LegalDoc } from './LegalModal.tsx'

interface LoginScreenProps {
  onLoginWithGoogle: () => Promise<void>
  onOpenLegal: (doc: LegalDoc) => void
  configurado: boolean
  error: string | null
  cargando: boolean
}

const SALUDO_FILAS = [
  'Bienvenido · Welcome · Bienvenue · Willkommen · Benvenuto',
  'Bem-vindo · Welkom · Välkommen · Velkommen · Tervetuloa',
  'Witamy · Vítejte · Üdvözöljük · Καλώς ήρθατε · Selamat datang · Chào mừng',
]

export function LoginScreen({
  onLoginWithGoogle,
  onOpenLegal,
  configurado,
  error,
  cargando,
}: LoginScreenProps) {
  const [mayorDe18, setMayorDe18] = useState(false)
  const [aceptoPrivacidad, setAceptoPrivacidad] = useState(false)
  const [aceptoTransferencia, setAceptoTransferencia] = useState(false)

  const todoAceptado = mayorDe18 && aceptoPrivacidad && aceptoTransferencia

  return (
    <main className="login-canvas">
      <div className="login-greetings" aria-hidden="true">
        {SALUDO_FILAS.map((fila, idx) => (
          <p key={fila} className={`login-greeting-row row-${idx}`}>
            {fila}
          </p>
        ))}
      </div>

      <section className="login-center">
        <h1 className="login-heading">Iniciar sesión</h1>
        <p className="login-tagline">
          Better Than Yesterday · Tu organizador personal
        </p>

        <div className="login-form-area">
          <div className="login-disclosure">
            Solo pedimos tu nombre. Al entrar con Google también se guarda tu
            correo electrónico. Todo lo que cargues es privado.
          </div>

          <ConsentCheckboxes
            mayorDe18={mayorDe18}
            aceptoPrivacidad={aceptoPrivacidad}
            aceptoTransferencia={aceptoTransferencia}
            onToggleMayorDe18={setMayorDe18}
            onTogglePrivacidad={setAceptoPrivacidad}
            onToggleTransferencia={setAceptoTransferencia}
            onOpenLegal={onOpenLegal}
            variant="dark"
          />

          {!configurado && (
            <p className="login-error">
              Falta conectar Supabase (variables <code>VITE_SUPABASE_URL</code> y{' '}
              <code>VITE_SUPABASE_ANON_KEY</code>).
            </p>
          )}

          {error && <p className="login-error">{error}</p>}

          <button
            type="button"
            className="login-google-btn"
            disabled={!todoAceptado || cargando || !configurado}
            onClick={() => void onLoginWithGoogle()}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1C6.23 6.86 8.88 4.75 12 4.75z"
              />
            </svg>
            <span>{cargando ? 'Conectando...' : 'Continuar con Google'}</span>
          </button>

          {!todoAceptado && (
            <p className="login-hint">
              Marcá las 3 casillas para habilitar el ingreso.
            </p>
          )}
        </div>
      </section>

      <footer className="login-bottom-bar">
        <img
          src="/bty-logo.png"
          alt="Logo de Better Than Yesterday"
          width={270}
          height={200}
          className="login-logo-white"
        />

        <div className="login-legal-center">
          <button
            type="button"
            className="login-footer-link"
            onClick={() => onOpenLegal('privacidad')}
          >
            Política de privacidad
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className="login-footer-link"
            onClick={() => onOpenLegal('terminos')}
          >
            Términos de uso
          </button>
        </div>

        <div className="login-corner-icons">
          <button
            type="button"
            className="corner-circle"
            onClick={() => onOpenLegal('privacidad')}
            title="Información y privacidad"
            aria-label="Información y privacidad"
          >
            !
          </button>
          <a
            href="mailto:maximovalentinogerosa@gmail.com"
            className="corner-circle"
            title="CV y contacto: maximovalentinogerosa@gmail.com"
            aria-label="CV y contacto por correo"
          >
            CV
          </a>
        </div>
      </footer>
    </main>
  )
}
