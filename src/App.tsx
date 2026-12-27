export default function App() {
  return (
    <main className="welcome-page">
      <section className="welcome-card">
        <img
          src="/bty-logo.png"
          alt="Logo de Better Than Yesterday"
          className="welcome-logo"
        />
        <h1 className="welcome-title">Better Than Yesterday</h1>
        <p className="welcome-subtitle">
          Tu organizador personal para objetivos, tareas diarias y plata en
          pesos. Simple, privado y en pocos clics.
        </p>
        <span className="status-badge">
          Base lista · Día 1 de 7
        </span>
        <p className="welcome-note">
          Próximo paso: conectar el ingreso con Google, el aviso de privacidad
          (+18) y tu base de datos privada en Supabase.
        </p>
      </section>
    </main>
  )
}
