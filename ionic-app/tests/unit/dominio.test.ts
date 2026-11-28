import { describe, expect, it } from 'vitest'
import { DomainError } from '../../src/domain/errors'
import { crearNuevoUsuario, crearPais, crearUniversidad } from '../../src/domain/models'
import { Clave, Email } from '../../src/domain/values'

describe('objetos de valor', () => {
  it('Email normaliza a minúsculas y recorta espacios', () => {
    expect(Email.crear('  Admin@Demo.COM ').valor).toBe('admin@demo.com')
  })
  it('Email rechaza vacío o inválido', () => {
    expect(() => Email.crear('')).toThrow(DomainError)
    expect(() => Email.crear('sin-arroba')).toThrow('no es válido')
  })
  it('Clave exige mínimo 6 caracteres', () => {
    expect(Clave.crear('123456').valor).toBe('123456')
    expect(() => Clave.crear('123')).toThrow('al menos 6')
  })
})

describe('crearPais', () => {
  it('normaliza código en mayúsculas', () => {
    const p = crearPais({ nombre: ' Colombia ', codigo: 'co', idioma: 'Español', moneda: 'COP' })
    expect(p).toMatchObject({ nombre: 'Colombia', codigo: 'CO' })
  })
  it('exige nombre y código', () => {
    expect(() => crearPais({ codigo: 'CO' })).toThrow('nombre')
    expect(() => crearPais({ nombre: 'Colombia' })).toThrow('código')
  })
})

describe('crearUniversidad', () => {
  const base = { nombre: 'Universidad Nacional', paisId: 1 }
  it('crea con valores por defecto numéricos en 0', () => {
    const u = crearUniversidad(base)
    expect(u.numeroCarreras).toBe(0)
    expect(u.numSedes).toBe(0)
    expect(u.ciudad).toBe('')
  })
  it('convierte números escritos como texto', () => {
    const u = crearUniversidad({ ...base, numeroCarreras: '45' as unknown as number })
    expect(u.numeroCarreras).toBe(45)
  })
  it('rechaza nombre vacío, país faltante, correo inválido y números negativos', () => {
    expect(() => crearUniversidad({ paisId: 1 })).toThrow('nombre')
    expect(() => crearUniversidad({ nombre: 'X' })).toThrow('país')
    expect(() => crearUniversidad({ ...base, email: 'malo' })).toThrow('correo')
    expect(() => crearUniversidad({ ...base, numSedes: -1 })).toThrow('sedes')
    expect(() => crearUniversidad({ ...base, numeroCarreras: 2.5 })).toThrow('carreras')
  })
})

describe('crearNuevoUsuario', () => {
  it('asigna rol USER y valida datos', () => {
    const u = crearNuevoUsuario({ nombre: 'Ana', email: 'ANA@mail.com', password: 'secreta' })
    expect(u).toEqual({ nombre: 'Ana', email: 'ana@mail.com', password: 'secreta', rol: 'USER' })
    expect(() => crearNuevoUsuario({ nombre: '', email: 'a@b.co', password: 'secreta' })).toThrow('nombre')
    expect(() => crearNuevoUsuario({ nombre: 'Ana', email: 'a@b.co', password: '123' })).toThrow('6')
  })
})
