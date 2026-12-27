export type PlazoObjetivo = 'corto' | 'medio' | 'largo'
export type TipoMovimiento = 'ingreso' | 'egreso'

export interface Perfil {
  id: string
  nombre: string
  correo: string
  mayor_de_18: boolean
  acepto_privacidad_en: string | null
  acepto_transferencia_en: string | null
  version_legal: string
  creado_en: string
  actualizado_en: string
}

export interface Objetivo {
  id: string
  user_id: string
  titulo: string
  plazo: PlazoObjetivo
  cumplido: boolean
  cumplido_en: string | null
  creado_en: string
  actualizado_en: string
}

export interface Tarea {
  id: string
  user_id: string
  titulo: string
  fecha: string
  completada: boolean
  completada_en: string | null
  creado_en: string
  actualizado_en: string
}

export interface Categoria {
  id: string
  user_id: string
  tipo: TipoMovimiento
  nombre: string
  creado_en: string
}

export interface Movimiento {
  id: string
  user_id: string
  tipo: TipoMovimiento
  monto: number
  fecha: string
  categoria_id: string | null
  nota: string | null
  creado_en: string
  actualizado_en: string
}
