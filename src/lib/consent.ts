export const VERSION_LEGAL = 'v1'

const STORAGE_KEY = 'bty_consentimiento_pendiente'

export interface ConsentimientoPendiente {
  mayorDe18: boolean
  aceptoPrivacidad: boolean
  aceptoTransferencia: boolean
  versionLegal: string
  fechaIso: string
}

export function guardarConsentimientoPendiente(): void {
  const dato: ConsentimientoPendiente = {
    mayorDe18: true,
    aceptoPrivacidad: true,
    aceptoTransferencia: true,
    versionLegal: VERSION_LEGAL,
    fechaIso: new Date().toISOString(),
  }
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(dato))
  } catch {
    // Si el navegador bloquea sessionStorage, se volverá a pedir al volver de Google.
  }
}

export function leerConsentimientoPendiente(): ConsentimientoPendiente | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ConsentimientoPendiente>
    if (
      parsed.mayorDe18 === true &&
      parsed.aceptoPrivacidad === true &&
      parsed.aceptoTransferencia === true &&
      typeof parsed.fechaIso === 'string'
    ) {
      return {
        mayorDe18: true,
        aceptoPrivacidad: true,
        aceptoTransferencia: true,
        versionLegal: parsed.versionLegal || VERSION_LEGAL,
        fechaIso: parsed.fechaIso,
      }
    }
    return null
  } catch {
    return null
  }
}

export function limpiarConsentimientoPendiente(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignorar errores de almacenamiento.
  }
}
