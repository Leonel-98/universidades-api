import { describe, expect, it } from 'vitest'
import { ApiError, DomainError } from '../../src/domain/errors'
import { crearServicio } from './fakes'

describe('sesión', () => {
  it('login correcto guarda la sesión', async () => {
    const { servicio, sesion } = crearServicio()
    const u = await servicio.login(' ADMIN@demo.com', 'admin123')
    expect(u.rol).toBe('ADMIN')
    expect(sesion.actual?.email).toBe('admin@demo.com')
    expect(await servicio.sesionActual()).not.toBeNull()
  })
  it('login incorrecto no guarda sesión', async () => {
    const { servicio, sesion } = crearServicio()
    await expect(servicio.login('admin@demo.com', 'mala')).rejects.toBeInstanceOf(ApiError)
    expect(sesion.actual).toBeNull()
  })
  it('login valida correo y clave antes de llamar al API', async () => {
    const { servicio } = crearServicio()
    await expect(servicio.login('x', 'y')).rejects.toBeInstanceOf(DomainError)
    await expect(servicio.login('a@b.co', '')).rejects.toThrow('clave')
  })
  it('registrar crea el usuario con rol USER y luego permite login', async () => {
    const { servicio } = crearServicio()
    const nuevo = await servicio.registrar({ nombre: 'Ana', email: 'ana@mail.com', password: 'secreta' })
    expect(nuevo.rol).toBe('USER')
    expect((await servicio.login('ana@mail.com', 'secreta')).nombre).toBe('Ana')
  })
  it('registrar con email repetido propaga el error del API', async () => {
    const { servicio } = crearServicio()
    await expect(
      servicio.registrar({ nombre: 'Otro', email: 'admin@demo.com', password: 'secreta' }),
    ).rejects.toThrow('Ya existe')
  })
  it('recuperar clave envía el correo normalizado', async () => {
    const { servicio, auth } = crearServicio()
    await servicio.recuperarClave('Admin@Demo.com')
    expect(auth.correosRecuperacion).toEqual(['admin@demo.com'])
    await expect(servicio.recuperarClave('malo')).rejects.toBeInstanceOf(DomainError)
  })
  it('cerrar sesión la borra', async () => {
    const { servicio } = crearServicio()
    await servicio.login('admin@demo.com', 'admin123')
    await servicio.cerrarSesion()
    expect(await servicio.sesionActual()).toBeNull()
  })
})

describe('CRUD de países', () => {
  it('crea, lista ordenado, actualiza y elimina', async () => {
    const { servicio } = crearServicio()
    await servicio.guardarPais({ nombre: 'Perú', codigo: 'pe', idioma: 'Español', moneda: 'PEN' })
    const co = await servicio.guardarPais({ nombre: 'Colombia', codigo: 'co', idioma: 'Español', moneda: 'COP' })
    expect((await servicio.listarPaises()).map((p) => p.nombre)).toEqual(['Colombia', 'Perú'])
    await servicio.guardarPais({ ...co, moneda: 'USD' })
    expect((await servicio.obtenerPais(co.id!)).moneda).toBe('USD')
    await servicio.eliminarPais(co.id!)
    expect(await servicio.listarPaises()).toHaveLength(1)
  })
  it('no llama al API si la validación falla', async () => {
    const { servicio, paises } = crearServicio()
    await expect(servicio.guardarPais({ nombre: '' })).rejects.toBeInstanceOf(DomainError)
    expect(paises.items).toHaveLength(0)
  })
})

describe('CRUD de universidades', () => {
  it('crea, actualiza y elimina', async () => {
    const { servicio } = crearServicio()
    const u = await servicio.guardarUniversidad({ nombre: 'UN', ciudad: 'Bogotá', paisId: 1, numeroCarreras: 90 })
    expect(u.id).toBeDefined()
    await servicio.guardarUniversidad({ ...u, rector: 'Leopoldo' })
    expect((await servicio.obtenerUniversidad(u.id!)).rector).toBe('Leopoldo')
    await servicio.eliminarUniversidad(u.id!)
    await expect(servicio.obtenerUniversidad(u.id!)).rejects.toThrow('No encontrado')
  })
  it('lista ordenada por nombre sin importar tildes ni mayúsculas', async () => {
    const { servicio } = crearServicio()
    for (const nombre of ['Zulia', 'álamo', 'Bolívar']) {
      await servicio.guardarUniversidad({ nombre, paisId: 1 })
    }
    expect((await servicio.listarUniversidades()).map((u) => u.nombre)).toEqual(['álamo', 'Bolívar', 'Zulia'])
  })
})

describe('reportes', () => {
  async function conDatos() {
    const ctx = crearServicio()
    await ctx.servicio.guardarPais({ nombre: 'Colombia', codigo: 'CO', idioma: 'Español', moneda: 'COP' })
    await ctx.servicio.guardarPais({ nombre: 'Brasil', codigo: 'BR', idioma: 'Portugués', moneda: 'BRL' })
    await ctx.servicio.guardarUniversidad({ nombre: 'UN', ciudad: 'Bogotá', paisId: 1, numeroCarreras: 90 })
    await ctx.servicio.guardarUniversidad({ nombre: 'Andes', ciudad: 'Bogotá', paisId: 1, numeroCarreras: 40 })
    await ctx.servicio.guardarUniversidad({ nombre: 'UdeA', ciudad: 'Medellín', paisId: 1, numeroCarreras: 70 })
    return ctx.servicio
  }
  it('universidades por ciudad', async () => {
    const s = await conDatos()
    expect((await s.reporteUniversidadesPorCiudad(' bogotá ')).map((u) => u.nombre)).toEqual(['Andes', 'UN'])
  })
  it('universidades por rango de carreras, de mayor a menor', async () => {
    const s = await conDatos()
    expect((await s.reporteUniversidadesPorCarreras(50, 100)).map((u) => u.nombre)).toEqual(['UN', 'UdeA'])
  })
  it('rango inválido', async () => {
    const s = await conDatos()
    await expect(s.reporteUniversidadesPorCarreras(10, 5)).rejects.toThrow('mínimo')
    await expect(s.reporteUniversidadesPorCarreras(-1, 5)).rejects.toBeInstanceOf(DomainError)
  })
  it('países por nombre e idioma', async () => {
    const s = await conDatos()
    expect((await s.reportePaisesPorNombre('bra')).map((p) => p.nombre)).toEqual(['Brasil'])
    expect((await s.reportePaisesPorIdioma('Español')).map((p) => p.nombre)).toEqual(['Colombia'])
  })
  it('exigen parámetro', async () => {
    const s = await conDatos()
    await expect(s.reporteUniversidadesPorCiudad('  ')).rejects.toThrow('ciudad')
    await expect(s.reportePaisesPorNombre('')).rejects.toThrow('nombre')
    await expect(s.reportePaisesPorIdioma('')).rejects.toThrow('idioma')
  })
})

describe('sensores y utilidades', () => {
  it('ubicación actual', async () => {
    const { servicio } = crearServicio()
    expect((await servicio.ubicacionActual()).ciudad).toBe('Bogotá')
  })
  it('agitar dispara el callback y se puede cancelar', async () => {
    const { servicio, disparaAgitar } = crearServicio()
    let veces = 0
    const parar = await servicio.alAgitar(() => { veces++ })
    disparaAgitar()
    expect(veces).toBe(1)
    parar()
    disparaAgitar()
    expect(veces).toBe(1)
  })
  it('abrirWeb agrega https si falta y rechaza vacío', async () => {
    const { servicio, abiertos } = crearServicio()
    await servicio.abrirWeb('unal.edu.co')
    await servicio.abrirWeb('http://uniandes.edu.co')
    expect(abiertos).toEqual(['https://unal.edu.co', 'http://uniandes.edu.co'])
    await expect(servicio.abrirWeb('')).rejects.toBeInstanceOf(DomainError)
  })
})
