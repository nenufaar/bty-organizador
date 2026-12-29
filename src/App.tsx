import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, supabaseConfigurado } from './lib/supabase.ts'
import {
  VERSION_LEGAL,
  guardarConsentimientoPendiente,
  leerConsentimientoPendiente,
  limpiarConsentimientoPendiente,
} from './lib/consent.ts'
import type { Perfil } from './types.ts'
import { LoginScreen } from './components/LoginScreen.tsx'
import { ConsentCheckboxes } from './components/ConsentCheckboxes.tsx'
import type { LegalDoc } from './components/LegalModal.tsx'

const AppShell = lazy(() =>
  import('./components/AppShell.tsx').then((m) => ({ default: m.AppShell })),
)
const LegalModal = lazy(() =>
  import('./components/LegalModal.tsx').then((m) => ({ default: m.LegalModal })),
)

function extraerNombre(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined
  const raw =
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    (typeof meta?.name === 'string' && meta.name) ||
    ''
  return raw.trim()
}

function tieneConsentimientoValido(perfil: Perfil | null): boolean {
  return Boolean(
    perfil &&
      perfil.mayor_de_18 &&
      perfil.acepto_privacidad_en &&
      perfil.acepto_transferencia_en,
  )
}

function traducirErrorAuth(mensaje: string): string {
  const m = mensaje.toLowerCase()
  if (m.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos.'
  }
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'Ese correo ya está registrado. Probá en la pestaña Ingresar.'
  }
  if (m.includes('email not confirmed')) {
    return 'Tu correo todavía no fue confirmado. Si no configuraste SMTP en Supabase, desactivá "Confirm email" en Authentication → Sign In / Providers → Email.'
  }
  if (m.includes('signups not allowed') || m.includes('signup is disabled') || m.includes('email logins are disabled')) {
    return 'Falta activar el ingreso con correo en Supabase (Authentication → Sign In / Providers → Email).'
  }
  if (m.includes('password should be at least')) {
    return 'La contraseña tiene que tener al menos 8 caracteres.'
  }
  if (m.includes('rate limit')) {
    return 'Demasiados intentos seguidos. Esperá un minuto y probá de nuevo.'
  }
  return 'No se pudo completar el acceso. Revisá tus datos e intentá de nuevo.'
}

export default function App() {
  const [cargandoInicial, setCargandoInicial] = useState(supabaseConfigurado)
  const [cargandoAccion, setCargandoAccion] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null)

  // Estado para la pantalla de confirmación en caso de entrar sin consentimiento previo guardado
  const [gateMayor18, setGateMayor18] = useState(false)
  const [gatePrivacidad, setGatePrivacidad] = useState(false)
  const [gateTransferencia, setGateTransferencia] = useState(false)

  const cargarOGuardarPerfil = useCallback(async (user: User) => {
    if (!supabase) return
    setError(null)

    const { data, error: selectErr } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    if (selectErr) {
      setError(
        'No se pudo leer tu perfil en la base de datos. Revisá que el archivo schema.sql se haya ejecutado en Supabase.',
      )
      setPerfil(null)
      return
    }

    const perfilActual = data as Perfil | null
    const nombreGoogle = extraerNombre(user)
    const correoGoogle = user.email ?? ''

    if (tieneConsentimientoValido(perfilActual)) {
      limpiarConsentimientoPendiente()
      setPerfil(perfilActual)
      return
    }

    // Si el usuario marcó las 3 casillas antes de ir a Google, guardamos el consentimiento ahora.
    const pendiente = leerConsentimientoPendiente()
    if (pendiente) {
      const payload = {
        id: user.id,
        nombre: perfilActual?.nombre || nombreGoogle,
        correo: correoGoogle,
        mayor_de_18: true,
        acepto_privacidad_en: pendiente.fechaIso,
        acepto_transferencia_en: pendiente.fechaIso,
        version_legal: pendiente.versionLegal || VERSION_LEGAL,
      }

      const { data: saved, error: upsertErr } = await supabase
        .from('perfiles')
        .upsert(payload, { onConflict: 'id' })
        .select('*')
        .single()

      if (upsertErr) {
        setError('No se pudo guardar tu consentimiento. Intentá nuevamente.')
        setPerfil(null)
        return
      }

      limpiarConsentimientoPendiente()
      setPerfil(saved as Perfil)
      return
    }

    // Si no tiene consentimiento guardado ni pendiente, se le pedirá antes de entrar.
    setPerfil(perfilActual)
  }, [])

  useEffect(() => {
    if (!supabase) return

    let activo = true

    void supabase.auth.getSession().then(async ({ data, error: sessErr }) => {
      if (!activo) return
      if (sessErr) {
        setError('No se pudo verificar tu sesión.')
        setCargandoInicial(false)
        return
      }
      setSession(data.session)
      if (data.session?.user) {
        await cargarOGuardarPerfil(data.session.user)
      }
      if (activo) setCargandoInicial(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession)
        if (!nextSession?.user) {
          setPerfil(null)
          setCargandoInicial(false)
          return
        }
        // Evitamos llamadas concurrentes dentro del callback sincronizado.
        window.setTimeout(() => {
          void cargarOGuardarPerfil(nextSession.user).finally(() => {
            if (activo) setCargandoInicial(false)
          })
        }, 0)
      },
    )

    return () => {
      activo = false
      listener.subscription.unsubscribe()
    }
  }, [cargarOGuardarPerfil])

  const handleLoginWithGoogle = async () => {
    if (!supabase) return
    setError(null)
    setCargandoAccion(true)
    guardarConsentimientoPendiente()

    const { error: authErr } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    })

    if (authErr) {
      limpiarConsentimientoPendiente()
      setError(traducirErrorAuth(authErr.message))
      setCargandoAccion(false)
    }
  }

  const handleLoginWithEmail = async (email: string, password: string) => {
    if (!supabase) return
    setError(null)
    setCargandoAccion(true)

    const { error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setCargandoAccion(false)
    if (authErr) {
      setError(traducirErrorAuth(authErr.message))
    }
  }

  const handleSignUpWithEmail = async (
    nombre: string,
    email: string,
    password: string,
  ): Promise<string | null> => {
    if (!supabase) return null
    setError(null)
    setCargandoAccion(true)
    guardarConsentimientoPendiente()

    const { data, error: authErr } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: nombre,
        },
        emailRedirectTo: window.location.origin,
      },
    })

    setCargandoAccion(false)
    if (authErr) {
      limpiarConsentimientoPendiente()
      setError(traducirErrorAuth(authErr.message))
      return null
    }

    if (!data.session) {
      limpiarConsentimientoPendiente()
      return 'Cuenta creada. Si tu proyecto tiene confirmación por correo activa, revisá tu casilla antes de ingresar.'
    }

    return null
  }

  const handleConfirmarConsentimiento = async () => {
    if (!supabase || !session?.user) return
    setError(null)
    setCargandoAccion(true)

    const ahora = new Date().toISOString()
    const payload = {
      id: session.user.id,
      nombre: perfil?.nombre || extraerNombre(session.user),
      correo: session.user.email ?? '',
      mayor_de_18: true,
      acepto_privacidad_en: ahora,
      acepto_transferencia_en: ahora,
      version_legal: VERSION_LEGAL,
    }

    const { data, error: upsertErr } = await supabase
      .from('perfiles')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single()

    setCargandoAccion(false)

    if (upsertErr) {
      setError('No se pudo guardar tu confirmación. Probá de nuevo.')
      return
    }

    limpiarConsentimientoPendiente()
    setPerfil(data as Perfil)
  }

  const handleSignOut = async () => {
    if (!supabase) return
    limpiarConsentimientoPendiente()
    setError(null)
    await supabase.auth.signOut()
    setSession(null)
    setPerfil(null)
    setGateMayor18(false)
    setGatePrivacidad(false)
    setGateTransferencia(false)
  }

  if (cargandoInicial) {
    return (
      <main className="welcome-page">
        <section className="welcome-card">
          <img
            src="/bty-logo.png"
            alt="Logo de Better Than Yesterday"
            width={270}
            height={200}
            className="welcome-logo"
          />
          <p className="welcome-subtitle">Cargando tu cuenta...</p>
        </section>
      </main>
    )
  }

  if (!session) {
    return (
      <>
        <LoginScreen
          onLoginWithGoogle={handleLoginWithGoogle}
          onLoginWithEmail={handleLoginWithEmail}
          onSignUpWithEmail={handleSignUpWithEmail}
          onOpenLegal={setLegalDoc}
          configurado={supabaseConfigurado}
          error={error}
          cargando={cargandoAccion}
        />
        {legalDoc && (
          <Suspense fallback={null}>
            <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
          </Suspense>
        )}
      </>
    )
  }

  if (!tieneConsentimientoValido(perfil)) {
    const todoListo = gateMayor18 && gatePrivacidad && gateTransferencia
    return (
      <>
        <main className="welcome-page">
          <section className="welcome-card">
            <img
              src="/bty-logo.png"
              alt="Logo de Better Than Yesterday"
              className="welcome-logo"
            />
            <h1 className="welcome-title">Último paso antes de entrar</h1>
            <p className="welcome-subtitle">
              Para proteger tu privacidad, confirmá estos 3 puntos antes de usar
              BTY.
            </p>

            <ConsentCheckboxes
              mayorDe18={gateMayor18}
              aceptoPrivacidad={gatePrivacidad}
              aceptoTransferencia={gateTransferencia}
              onToggleMayorDe18={setGateMayor18}
              onTogglePrivacidad={setGatePrivacidad}
              onToggleTransferencia={setGateTransferencia}
              onOpenLegal={setLegalDoc}
            />

            {error && <p className="error-box">{error}</p>}

            <div className="gate-actions">
              <button
                type="button"
                className="btn-primary full-width"
                disabled={!todoListo || cargandoAccion}
                onClick={() => void handleConfirmarConsentimiento()}
              >
                {cargandoAccion ? 'Guardando...' : 'Aceptar y entrar'}
              </button>
              <button
                type="button"
                className="btn-secondary full-width"
                onClick={() => void handleSignOut()}
                disabled={cargandoAccion}
              >
                Cancelar y salir
              </button>
            </div>
          </section>
        </main>
        {legalDoc && (
          <Suspense fallback={null}>
            <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
          </Suspense>
        )}
      </>
    )
  }

  return (
    <>
      <Suspense
        fallback={
          <main className="welcome-page">
            <section className="welcome-card">
              <img
                src="/bty-logo.png"
                alt="Logo de Better Than Yesterday"
                width={270}
                height={200}
                className="welcome-logo"
              />
              <p className="welcome-subtitle">Abriendo tu panel...</p>
            </section>
          </main>
        }
      >
        <AppShell
          perfil={perfil!}
          onSignOut={handleSignOut}
          onAccountDeleted={handleSignOut}
          onOpenLegal={setLegalDoc}
        />
      </Suspense>
      {legalDoc && (
        <Suspense fallback={null}>
          <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
        </Suspense>
      )}
    </>
  )
}
