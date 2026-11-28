import { newDb } from 'pg-mem'
import request from 'supertest'
import { beforeEach, describe, expect, it } from 'vitest'
import { construirApp } from '../src/bootstrap.js'
import { BrevoEmailSender } from '../src/infrastructure/email/BrevoEmailSender.js'

let app
let correos
let aleatorio

beforeEach(async () => {
  const { Pool } = newDb().adapters.createPg()
  correos = []
  const emailSender = { enviar: async (para, asunto, cuerpo) => { correos.push({ para, asunto, cuerpo }) } }
  app = await construirApp({ db: new Pool(), emailSender })
})

const pais = (o = {}) => ({ nombre: 'Colombia', codigo: 'CO', idioma: 'Español', moneda: 'COP', ...o })
const uni = (paisId, o = {}) => ({ nombre: 'Universidad Nacional', ciudad: 'Bogotá', numeroCarreras: 90, numSedes: 3, paisId, ...o })
const crearPais = async (o) => (await request(app).post('/api/paises').send(pais(o))).body

describe('salud', () => {
  it('GET / responde OK', async () => {
    const r = await request(app).get('/')
    expect(r.status).toBe(200)
    expect(r.body).toEqual({ status: 'OK', api: 'Universidades API' })
  })
  it('ruta desconocida: 404 con {error}', async () => {
    const r = await request(app).get('/nada')
    expect(r.status).toBe(404)
    expect(r.body.error).toBeTruthy()
  })
  it('CORS permite cualquier origen', async () => {
    const r = await request(app).options('/api/paises').set('Origin', 'https://localhost').set('Access-Control-Request-Method', 'POST')
    expect(r.headers['access-control-allow-origin']).toBe('*')
  })
})

describe('auth', () => {
  it('el administrador inicial puede entrar y no se devuelve la clave', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'ADMIN@demo.com', password: 'admin123' })
    expect(r.status).toBe(200)
    expect(r.body).toMatchObject({ nombre: 'Administrador', email: 'admin@demo.com', rol: 'ADMIN' })
    expect(r.body).not.toHaveProperty('password')
  })
  it('credenciales incorrectas: 401', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'admin@demo.com', password: 'mala' })
    expect(r.status).toBe(401)
    expect(r.body).toEqual({ error: 'Email o contraseña incorrectos' })
  })
  it('validación del login: 400 con campos', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'x' })
    expect(r.status).toBe(400)
    expect(r.body.error).toBe('Datos inválidos')
    expect(Object.keys(r.body.campos).sort()).toEqual(['email', 'password'])
  })
  it('registro vía /api/usuarios y luego login', async () => {
    const c = await request(app).post('/api/usuarios').send({ nombre: 'Ana', email: 'Ana@Mail.com', password: 'secreta', rol: 'USER' })
    expect(c.status).toBe(201)
    expect(c.body).toMatchObject({ nombre: 'Ana', email: 'ana@mail.com', rol: 'USER' })
    expect(c.body).not.toHaveProperty('password')
    const l = await request(app).post('/api/auth/login').send({ email: 'ana@mail.com', password: 'secreta' })
    expect(l.status).toBe(200)
  })
  it('correo repetido: 409', async () => {
    const r = await request(app).post('/api/usuarios').send({ nombre: 'X', email: 'admin@demo.com', password: 'secreta', rol: 'USER' })
    expect(r.status).toBe(409)
    expect(r.body.error).toContain('Ya existe')
  })
  it('clave muy corta o sin clave: 400', async () => {
    const corta = await request(app).post('/api/usuarios').send({ nombre: 'X', email: 'x@m.co', password: '123', rol: 'USER' })
    expect(corta.status).toBe(400)
    expect(corta.body.campos.password).toBeTruthy()
    const sin = await request(app).post('/api/usuarios').send({ nombre: 'X', email: 'x@m.co', rol: 'USER' })
    expect(sin.status).toBe(400)
    expect(sin.body.error).toBe('La contraseña es obligatoria')
  })
  it('recuperar: cambia la clave, envía el correo y la clave nueva funciona', async () => {
    const r = await request(app).post('/api/auth/recuperar').send({ email: 'admin@demo.com' })
    expect(r.status).toBe(200)
    expect(r.body.mensaje).toContain('recibirás')
    expect(correos).toHaveLength(1)
    const temporal = /temporal es: (\S{8})/.exec(correos[0].cuerpo)[1]
    expect((await request(app).post('/api/auth/login').send({ email: 'admin@demo.com', password: 'admin123' })).status).toBe(401)
    expect((await request(app).post('/api/auth/login').send({ email: 'admin@demo.com', password: temporal })).status).toBe(200)
  })
  it('recuperar con correo inexistente responde igual y no envía nada', async () => {
    const r = await request(app).post('/api/auth/recuperar').send({ email: 'nadie@mail.com' })
    expect(r.status).toBe(200)
    expect(correos).toHaveLength(0)
  })
})

describe('países', () => {
  it('CRUD completo', async () => {
    const c = await request(app).post('/api/paises').send(pais())
    expect(c.status).toBe(201)
    expect(c.body).toMatchObject({ id: expect.any(Number), nombre: 'Colombia', codigo: 'CO' })
    expect((await request(app).get('/api/paises')).body).toHaveLength(1)
    expect((await request(app).get(`/api/paises/${c.body.id}`)).body.moneda).toBe('COP')
    const u = await request(app).put(`/api/paises/${c.body.id}`).send(pais({ moneda: 'USD' }))
    expect(u.body).toMatchObject({ id: c.body.id, moneda: 'USD' })
    expect((await request(app).delete(`/api/paises/${c.body.id}`)).status).toBe(204)
    expect((await request(app).get(`/api/paises/${c.body.id}`)).status).toBe(404)
  })
  it('validación: nombre y código obligatorios', async () => {
    const r = await request(app).post('/api/paises').send({})
    expect(r.status).toBe(400)
    expect(Object.keys(r.body.campos).sort()).toEqual(['codigo', 'nombre'])
  })
  it('id inexistente: 404 en español; id no numérico: 400', async () => {
    const r = await request(app).get('/api/paises/999')
    expect(r.status).toBe(404)
    expect(r.body.error).toBe('País no encontrado: 999')
    expect((await request(app).get('/api/paises/abc')).status).toBe(400)
  })
  it('JSON malformado: 400', async () => {
    const r = await request(app).post('/api/paises').set('Content-Type', 'application/json').send('{malo')
    expect(r.status).toBe(400)
  })
  it('reportes por nombre (parcial) e idioma (exacto), sin importar mayúsculas', async () => {
    await crearPais()
    await crearPais({ nombre: 'Brasil', codigo: 'BR', idioma: 'Portugués', moneda: 'BRL' })
    expect((await request(app).get('/api/paises/reportes/por-nombre').query({ texto: 'COL' })).body.map((p) => p.nombre)).toEqual(['Colombia'])
    expect((await request(app).get('/api/paises/reportes/por-idioma').query({ idioma: 'portugués' })).body.map((p) => p.nombre)).toEqual(['Brasil'])
    expect((await request(app).get('/api/paises/reportes/por-idioma')).status).toBe(400)
  })
  it('no deja eliminar un país con universidades (409)', async () => {
    const p = await crearPais()
    await request(app).post('/api/universidades').send(uni(p.id))
    const r = await request(app).delete(`/api/paises/${p.id}`)
    expect(r.status).toBe(409)
    expect(r.body.error).toContain('universidades')
  })
})

describe('universidades', () => {
  it('CRUD completo con todos los campos', async () => {
    const p = await crearPais()
    const completa = uni(p.id, { categoria: 'Pública', web: 'unal.edu.co', rector: 'X', email: 'a@unal.edu.co', acceso: 'Abierto', telefono: '123' })
    const c = await request(app).post('/api/universidades').send(completa)
    expect(c.status).toBe(201)
    expect(c.body).toMatchObject({ ...completa, id: expect.any(Number) })
    const u = await request(app).put(`/api/universidades/${c.body.id}`).send({ ...completa, rector: 'Y' })
    expect(u.body.rector).toBe('Y')
    expect((await request(app).get('/api/universidades')).body).toHaveLength(1)
    expect((await request(app).delete(`/api/universidades/${c.body.id}`)).status).toBe(204)
    expect((await request(app).get(`/api/universidades/${c.body.id}`)).body.error).toBe(`Universidad no encontrada: ${c.body.id}`)
  })
  it('país inexistente: 404', async () => {
    const r = await request(app).post('/api/universidades').send(uni(999))
    expect(r.status).toBe(404)
    expect(r.body.error).toBe('País no encontrado: 999')
  })
  it('validación: nombre, país, correo y números', async () => {
    const r = await request(app).post('/api/universidades').send({ email: 'malo', numSedes: -1 })
    expect(r.status).toBe(400)
    expect(Object.keys(r.body.campos).sort()).toEqual(['email', 'nombre', 'numSedes', 'paisId'])
  })
  it('reporte por ciudad (sin importar mayúsculas)', async () => {
    const p = await crearPais()
    await request(app).post('/api/universidades').send(uni(p.id))
    await request(app).post('/api/universidades').send(uni(p.id, { nombre: 'UdeA', ciudad: 'Medellín' }))
    const r = await request(app).get('/api/universidades/reportes/por-ciudad').query({ ciudad: 'bogotá' })
    expect(r.body.map((u) => u.nombre)).toEqual(['Universidad Nacional'])
  })
  it('reporte por rango de carreras (inclusivo) y validación de parámetros', async () => {
    const p = await crearPais()
    for (const [nombre, n] of [['A', 10], ['B', 50], ['C', 90]]) {
      await request(app).post('/api/universidades').send(uni(p.id, { nombre, numeroCarreras: n }))
    }
    const r = await request(app).get('/api/universidades/reportes/por-carreras').query({ min: 10, max: 50 })
    expect(r.body.map((u) => u.nombre)).toEqual(['A', 'B'])
    expect((await request(app).get('/api/universidades/reportes/por-carreras').query({ min: 'x', max: 5 })).status).toBe(400)
    expect((await request(app).get('/api/universidades/reportes/por-carreras').query({ min: 1 })).status).toBe(400)
  })
})

describe('usuarios', () => {
  it('reportes por rol y por nombre; actualizar sin clave conserva la anterior', async () => {
    const c = await request(app).post('/api/usuarios').send({ nombre: 'Ana Gómez', email: 'ana@m.co', password: 'secreta', rol: 'USER' })
    expect((await request(app).get('/api/usuarios/reportes/por-rol').query({ rol: 'admin' })).body).toHaveLength(1)
    expect((await request(app).get('/api/usuarios/reportes/por-nombre').query({ texto: 'gómez' })).body[0].email).toBe('ana@m.co')
    const u = await request(app).put(`/api/usuarios/${c.body.id}`).send({ nombre: 'Ana G', email: 'ana@m.co', rol: 'USER' })
    expect(u.status).toBe(200)
    expect((await request(app).post('/api/auth/login').send({ email: 'ana@m.co', password: 'secreta' })).status).toBe(200)
  })
  it('actualizar con el correo de otro usuario: 409', async () => {
    const c = await request(app).post('/api/usuarios').send({ nombre: 'Ana', email: 'ana@m.co', password: 'secreta', rol: 'USER' })
    const r = await request(app).put(`/api/usuarios/${c.body.id}`).send({ nombre: 'Ana', email: 'admin@demo.com', rol: 'USER' })
    expect(r.status).toBe(409)
  })
})

describe('BrevoEmailSender', () => {
  const silencio = { warn: () => {}, info: () => {}, error: () => {} }
  it('sin configuración no llama a la red', async () => {
    let llamadas = 0
    await new BrevoEmailSender({ fetchFn: async () => { llamadas++ }, log: silencio }).enviar('a@b.co', 'x', 'y')
    expect(llamadas).toBe(0)
  })
  it('con configuración envía a la API de Brevo con la api-key', async () => {
    let captura
    const s = new BrevoEmailSender({ apiKey: 'k', from: 'yo@m.co', log: silencio, fetchFn: async (url, init) => { captura = { url, init }; return { ok: true } } })
    await s.enviar('a@b.co', 'Asunto', 'Cuerpo')
    expect(captura.url).toBe('https://api.brevo.com/v3/smtp/email')
    expect(captura.init.headers['api-key']).toBe('k')
    expect(JSON.parse(captura.init.body)).toMatchObject({ to: [{ email: 'a@b.co' }], subject: 'Asunto', textContent: 'Cuerpo' })
  })
  it('un fallo de Brevo no lanza error', async () => {
    const s = new BrevoEmailSender({ apiKey: 'k', from: 'yo@m.co', log: silencio, fetchFn: async () => ({ ok: false, status: 401 }) })
    await expect(s.enviar('a@b.co', 'x', 'y')).resolves.toBeUndefined()
  })
})
