import { AuthService, PaisService, UniversidadService, UsuarioService } from './application/services.js'
import { BrevoEmailSender } from './infrastructure/email/BrevoEmailSender.js'
import { crearRepositorios } from './infrastructure/persistence/repositories.js'
import { crearEsquema } from './infrastructure/persistence/schema.js'
import { BCryptPasswordEncoder } from './infrastructure/security/BCryptPasswordEncoder.js'
import { crearApp } from './infrastructure/web/app.js'

/** Único lugar donde se "cablean" casos de uso con adaptadores. */
export async function construirApp({ db, emailSender = new BrevoEmailSender(), encoder = new BCryptPasswordEncoder() }) {
  await crearEsquema(db)
  const { paises, universidades, usuarios } = crearRepositorios(db)

  // Usuario administrador inicial
  if (!(await usuarios.existsByEmail('admin@demo.com'))) {
    await usuarios.save({ id: null, nombre: 'Administrador', email: 'admin@demo.com', password: await encoder.encode('admin123'), rol: 'ADMIN' })
  }

  return crearApp({
    paisService: new PaisService(paises, universidades),
    universidadService: new UniversidadService(universidades, paises),
    usuarioService: new UsuarioService(usuarios, encoder),
    authService: new AuthService(usuarios, encoder, emailSender),
  })
}
