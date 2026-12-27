import type { LegalDoc } from './LegalModal.tsx'

interface ConsentCheckboxesProps {
  mayorDe18: boolean
  aceptoPrivacidad: boolean
  aceptoTransferencia: boolean
  onToggleMayorDe18: (value: boolean) => void
  onTogglePrivacidad: (value: boolean) => void
  onToggleTransferencia: (value: boolean) => void
  onOpenLegal: (doc: LegalDoc) => void
}

export function ConsentCheckboxes({
  mayorDe18,
  aceptoPrivacidad,
  aceptoTransferencia,
  onToggleMayorDe18,
  onTogglePrivacidad,
  onToggleTransferencia,
  onOpenLegal,
}: ConsentCheckboxesProps) {
  return (
    <div className="consent-list">
      <label className="consent-item">
        <input
          type="checkbox"
          checked={mayorDe18}
          onChange={(e) => onToggleMayorDe18(e.target.checked)}
        />
        <span>
          Confirmo que tengo <strong>18 años o más</strong>.
        </span>
      </label>

      <label className="consent-item">
        <input
          type="checkbox"
          checked={aceptoPrivacidad}
          onChange={(e) => onTogglePrivacidad(e.target.checked)}
        />
        <span>
          Acepto la{' '}
          <button
            type="button"
            className="link-inline"
            onClick={(e) => {
              e.preventDefault()
              onOpenLegal('privacidad')
            }}
          >
            Política de privacidad
          </button>{' '}
          y los{' '}
          <button
            type="button"
            className="link-inline"
            onClick={(e) => {
              e.preventDefault()
              onOpenLegal('terminos')
            }}
          >
            Términos de uso
          </button>
          .
        </span>
      </label>

      <label className="consent-item">
        <input
          type="checkbox"
          checked={aceptoTransferencia}
          onChange={(e) => onToggleTransferencia(e.target.checked)}
        />
        <span>
          Acepto que mis datos se guarden <strong>fuera de Argentina</strong>{' '}
          (Unión Europea, Frankfurt).
        </span>
      </label>
    </div>
  )
}
