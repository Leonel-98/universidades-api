export class RecursoNoEncontradoError extends Error {}
export class RecursoDuplicadoError extends Error {}
export class CredencialesInvalidasError extends Error {}
export class ArgumentoInvalidoError extends Error {}

/** Datos inválidos: `campos` = { nombreCampo: mensaje } (mismo formato que el backend Java). */
export class ValidacionError extends Error {
  constructor(campos) {
    super('Datos inválidos')
    this.campos = campos
  }
}
