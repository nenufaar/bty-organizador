export type Tema = 'light' | 'dark'

const THEME_KEY = 'bty_tema'

export function leerTemaGuardado(): Tema {
  try {
    const raw = localStorage.getItem(THEME_KEY)
    if (raw === 'dark' || raw === 'light') return raw
  } catch {
    // Ignorar si localStorage está bloqueado.
  }
  return 'light'
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.setAttribute('data-theme', tema)
  try {
    localStorage.setItem(THEME_KEY, tema)
  } catch {
    // Ignorar si localStorage está bloqueado.
  }
}
