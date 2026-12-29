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
      <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="legal-modal-title">
            {esPrivacidad
              ? 'Política de privacidad (Borrador v1)'
              : 'Términos de uso (Borrador v1)'}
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

        <div className="modal-body legal-prose">
          <p className="legal-badge">
            Borrador basado en Ley 25.326 (Argentina) · No reemplaza asesoramiento legal
          </p>

          {esPrivacidad ? (
            <>
              <p className="legal-updated">Última actualización: diciembre de 2026</p>

              <h3>1. Responsable de la base de datos</h3>
              <p>
                Los datos personales tratados en Better Than Yesterday (BTY) son
                responsabilidad de:{' '}
                <strong className="legal-placeholder">[nombre y apellido]</strong>, con
                domicilio en <strong className="legal-placeholder">[domicilio]</strong> y
                correo de contacto <strong className="legal-placeholder">[correo]</strong>.
              </p>

              <h3>2. Qué datos recolectamos y carácter obligatorio/opcional</h3>
              <ul>
                <li>
                  <strong>Obligatorios para crear y mantener la cuenta:</strong> al
                  ingresar con Google se obtiene y guarda tu <strong>nombre</strong> y tu{' '}
                  <strong>correo electrónico</strong>, además de la constancia de que
                  declaraste tener 18 años o más y aceptaste esta política y la
                  transferencia internacional de datos.
                </li>
                <li>
                  <strong>Opcionales (cargados por vos):</strong> objetivos de corto,
                  medio y largo plazo; tareas diarias y su historial; categorías propias;
                  y registros manuales de ingresos/egresos en pesos (monto, fecha,
                  categoría y nota opcional).
                </li>
              </ul>

              <h3>3. Finalidad del tratamiento</h3>
              <p>
                Los datos se usan únicamente para ofrecerte las funciones de BTY y
                permitirte organizar tu información personal. No vendemos, alquilamos ni
                compartimos tus datos con fines publicitarios ni realizamos perfiles
                comerciales.
              </p>

              <h3>4. Qué pasa si no das los datos o los das mal</h3>
              <p>
                Si te negás a otorgar los datos mínimos del ingreso con Google o a aceptar
                las condiciones obligatorias, no podrás usar BTY. Los datos que cargues
                dentro de la app son opcionales y podés editarlos o borrarlos cuando
                quieras; si cargás información inexacta, los resúmenes y saldos que te
                muestra la app reflejarán esos datos.
              </p>

              <h3>5. Privacidad y seguridad</h3>
              <p>
                Todo lo que cargues es privado. Todas las tablas utilizan{' '}
                <strong>seguridad por filas (RLS)</strong> en Supabase para que cada
                usuario solo pueda leer, crear, editar y borrar sus propios datos. No se
                almacenan claves secretas de administración en el navegador.
              </p>

              <h3>6. Transferencia internacional y proveedores técnicos</h3>
              <p>
                Los datos se almacenan <strong>fuera de Argentina</strong>, en
                servidores de <strong>Supabase</strong> ubicados en la{' '}
                <strong>Unión Europea (Frankfurt, Alemania)</strong>, una jurisdicción
                con estándares adecuados de protección de datos. Para funcionar, BTY
                utiliza los siguientes servicios:
              </p>
              <ul>
                <li><strong>Google (OAuth):</strong> inicio de sesión seguro.</li>
                <li><strong>Supabase (UE - Frankfurt):</strong> base de datos y cuentas.</li>
                <li><strong>Cloudflare Pages:</strong> publicación de la página web.</li>
              </ul>

              <h3>7. Datos sensibles</h3>
              <p>
                BTY no solicita ni requiere datos sensibles (salud, religión, política,
                orientación sexual, antecedentes, documentos de identidad ni contraseñas
                bancarias). Te pedimos <strong>no cargar</strong> este tipo de
                información en tareas, objetivos ni notas.
              </p>

              <h3>8. Tus derechos (acceso, rectificación y supresión)</h3>
              <p>
                Podés ejercer tus derechos en cualquier momento:
              </p>
              <ul>
                <li>
                  <strong>Acceso / portabilidad:</strong> botón{' '}
                  <em>Descargar mis datos (JSON)</em> en la sección <em>Mi cuenta</em>.
                </li>
                <li>
                  <strong>Rectificación / actualización:</strong> editando tus objetivos,
                  tareas y movimientos desde cada sección.
                </li>
                <li>
                  <strong>Supresión:</strong> botón <em>Borrar mi cuenta</em> en{' '}
                  <em>Mi cuenta</em> (elimina definitivamente tu cuenta y todos tus datos
                  de la base activa).
                </li>
                <li>
                  También podés escribir a{' '}
                  <strong className="legal-placeholder">[correo]</strong>.
                </li>
              </ul>

              <h3>9. Copias de seguridad y conservación</h3>
              <p>
                Los datos se conservan mientras mantengas tu cuenta activa. En caso de
                borrado, se eliminan de la base principal de forma inmediata; las copias
                de seguridad técnicas realizadas para prevenir pérdidas accidentales se
                sobrescriben periódicamente según la política de resguardo del
                responsable <strong className="legal-placeholder">[REVISAR: definir plazo]</strong>.
              </p>

              <h3>10. Autoridad de control (Argentina - Ley 25.326)</h3>
              <p>
                La <strong>Agencia de Acceso a la Información Pública (AAIP)</strong>, en
                su carácter de órgano de control de la Ley N.º 25.326, tiene la atribución
                de atender las denuncias y reclamos que interpongan quienes resulten
                afectados en sus derechos por incumplimiento de las normas vigentes en
                materia de protección de datos personales.
              </p>

              <div className="legal-review-box">
                <strong>Qué tenés que revisar con un abogado / profesional antes de abrir BTY al público:</strong>
                <ul>
                  <li>Reemplazar los marcadores <code>[nombre y apellido]</code>, <code>[domicilio]</code> y <code>[correo]</code> con datos reales.</li>
                  <li>Consultar/confirmar inscripción de la base de datos ante la <strong>AAIP (vía TAD)</strong> por tratar datos de terceros.</li>
                  <li>Validar el texto de transferencia internacional a la UE (Frankfurt) y la lista de encargados (Google, Supabase, Cloudflare).</li>
                  <li>Confirmar los plazos legales de respuesta a pedidos ARCO (10 días corridos para acceso y 5 días hábiles para rectificación/supresión según Ley 25.326).</li>
                  <li>Definir por escrito cuánto tiempo se guardan las copias semanales y cómo se manejan si alguien borra su cuenta.</li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <p className="legal-updated">Última actualización: diciembre de 2026</p>

              <h3>1. Aceptación y edad mínima</h3>
              <p>
                Al ingresar y usar Better Than Yesterday (BTY), aceptás estos Términos de
                uso y confirmás que tenés <strong>18 años o más</strong>. BTY no está
                dirigido ni habilitado para menores de edad.
              </p>

              <h3>2. Qué es y qué no es BTY</h3>
              <p>
                BTY es una aplicación web gratuita para organizar objetivos, tareas
                diarias y registros manuales de ingresos y egresos en pesos argentinos.
                BTY <strong>no se conecta con bancos</strong> ni billeteras virtuales, no
                maneja dinero real y no reemplaza asesoramiento financiero, contable,
                médico ni legal.
              </p>

              <h3>3. Cuenta y uso responsable</h3>
              <p>
                El acceso se realiza exclusivamente con tu cuenta de Google. Sos
                responsable de mantener segura tu cuenta de Google y de no cargar datos
                sensibles, ilegales ni de terceros sin su autorización.
              </p>

              <h3>4. Tus datos</h3>
              <p>
                Todo lo que cargues en BTY te pertenece. Podés exportarlo en formato JSON
                o borrar tu cuenta en cualquier momento desde <em>Mi cuenta</em>.
              </p>

              <h3>5. Disponibilidad gratuita y copias</h3>
              <p>
                BTY se ofrece en su primera versión de forma gratuita y &ldquo;tal como
                está&rdquo;. Al operar sobre planes gratuitos de terceros, el servicio
                puede presentar interrupciones temporales o pausas por inactividad. Te
                recomendamos descargar una copia de tus datos si guardás información
                importante.
              </p>

              <h3>6. Cambios en el servicio o en estos términos</h3>
              <p>
                Estos términos pueden actualizarse si BTY suma funciones o cambios
                legales. Cuando cambien de forma relevante, se informará la nueva versión
                en la web.
              </p>

              <h3>7. Contacto</h3>
              <p>
                Para consultas sobre estos términos:{' '}
                <strong className="legal-placeholder">[nombre y apellido]</strong> ·{' '}
                <strong className="legal-placeholder">[correo]</strong>.
              </p>

              <h3>8. Ley aplicable</h3>
              <p>
                Estos términos se rigen por las leyes de la República Argentina{' '}
                <strong className="legal-placeholder">[REVISAR: jurisdicción / tribunales competentes]</strong>.
              </p>

              <div className="legal-review-box">
                <strong>Qué tenés que revisar con un abogado / profesional antes de abrir BTY al público:</strong>
                <ul>
                  <li>Definir la jurisdicción / tribunales competentes en Argentina.</li>
                  <li>Revisar la cláusula de limitación de responsabilidad (especialmente frente a la Ley de Defensa del Consumidor si aplica).</li>
                  <li>Completar <code>[nombre y apellido]</code> y <code>[correo]</code> reales.</li>
                  <li>Revisar si hace falta un mecanismo de aviso por correo ante cambios de versión legal.</li>
                </ul>
              </div>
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
