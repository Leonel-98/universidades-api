import { DomainError } from './errors'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function esEmailValido(valor: string): boolean {
  return EMAIL_RE.test(valor.trim())
}

/** Objeto de valor: correo electrónico válido, normalizado en minúsculas. */
export class Email {
  private constructor(readonly valor: string) {}

  static crear(texto: string): Email {
    const limpio = (texto ?? '').trim().toLowerCase()
    if (!limpio) throw new DomainError('El correo es obligatorio')
    if (!esEmailValido(limpio)) throw new DomainError('El correo no es válido')
    return new Email(limpio)
  }
}

/** Objeto de valor: clave con mínimo 6 caracteres (regla del API). */
export class Clave {
  private constructor(readonly valor: string) {}

  static crear(texto: string): Clave {
    if (!texto) throw new DomainError('La clave es obligatoria')
    if (texto.length < 6) throw new DomainError('La clave debe tener al menos 6 caracteres')
    return new Clave(texto)
  }
}
