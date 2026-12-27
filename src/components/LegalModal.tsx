export type LegalDoc = 'privacidad' | 'terminos'

interface LegalModalProps {
  doc: LegalDoc
  onClose: () => void
}

export function LegalModal({ doc, onClose }: LegalModalProps) {
  const esPrivacidad = doc === 'privacidad'

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="legal-modal-title">
            {esPrivacidad ? 'Política de privacidad' : 'Términos de uso'}
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        <div className="modal-body">
          <p className="legal-badge">
            Resumen preliminar · Versión completa (Ley 25.326) en Día 6
          </p>
          {esPrivacidad ? (
            <>
              <p>
                <strong>Responsable de los datos:</strong> [nombre y apellido],
                [domicilio], [correo].
              </p>
              <p>
                <strong>Qué datos guardamos:</strong> tu nombre y tu correo
                electrónico provenientes del ingreso con Google, la fecha en que
                aceptás estas condiciones, y los objetivos, tareas, categorías y
                movimientos que vos cargues.
              </p>
              <p>
                <strong>Privacidad:</strong> todo lo que cargues es privado y
                solo tu cuenta puede verlo o modificarlo mediante reglas de
                seguridad por filas (RLS).
              </p>
              <p>
                <strong>Dónde se guardan:</strong> en servidores de Supabase
                ubicados en la Unión Europea (Frankfurt), fuera de Argentina.
              </p>
              <p>
                <strong>Tus derechos:</strong> vas a poder descargar tus datos y
                borrar tu cuenta y todo su contenido desde la sección{' '}
                <em>Mi cuenta</em>.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Edad mínima:</strong> Better Than Yesterday (BTY) es una
                herramienta gratuita destinada únicamente a personas de{' '}
                <strong>18 años o más</strong>.
              </p>
              <p>
                <strong>Uso del servicio:</strong> BTY sirve para organizar
                objetivos, tareas diarias y registros manuales de ingresos y
                egresos en pesos. No se conecta con bancos ni reemplaza
                asesoramiento financiero o legal.
              </p>
              <p>
                <strong>Datos sensibles:</strong> no cargues información
                sensible (salud, contraseñas bancarias, documentos de identidad,
                religión o política).
              </p>
              <p>
                <strong>Disponibilidad:</strong> BTY se ofrece en su versión
                inicial de forma gratuita, tal como está.
              </p>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  )
}
