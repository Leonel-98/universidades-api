import bcrypt from 'bcryptjs'

export class BCryptPasswordEncoder {
  encode(plano) { return bcrypt.hash(plano, 10) }
  matches(plano, hash) { return bcrypt.compare(plano, hash) }
}
