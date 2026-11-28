/**
 * Puertos de salida (contratos). La capa application solo conoce estas formas;
 * las implementaciones viven en infrastructure/.
 *
 * PaisRepository:        findAll, findById, existsById, save(pais), deleteById, findByNombreContiene(texto), findByIdioma(idioma)
 * UniversidadRepository: findAll, findById, existsById, save(u), deleteById, existsByPaisId(paisId), findByCiudad(ciudad), findByNumeroCarrerasEntre(min, max)
 * UsuarioRepository:     findAll, findById, existsById, existsByEmail, findByEmail, save(u), deleteById, findByRol(rol), findByNombreContiene(texto)
 * PasswordEncoder:       encode(plano) -> hash, matches(plano, hash) -> boolean
 * EmailSender:           enviar(destinatario, asunto, cuerpo) -> Promise<void>
 *
 * save(x): si x.id es null inserta; si no, actualiza. Devuelve la entidad guardada con su id.
 */
export {}
