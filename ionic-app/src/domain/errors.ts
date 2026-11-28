/** Error de regla de negocio o validación (el mensaje se muestra al usuario). */
export class DomainError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DomainError'
  }
}

/** Error al comunicarse con el API (red, tiempo agotado o respuesta con error). */
export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}
