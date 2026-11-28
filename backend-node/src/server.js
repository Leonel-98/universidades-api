import pg from 'pg'
import { construirApp } from './bootstrap.js'
import { BrevoEmailSender } from './infrastructure/email/BrevoEmailSender.js'

const url = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/universidades'
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url)
const pool = new pg.Pool({
  connectionString: url,
  // Neon, Render y Supabase exigen SSL; en local no.
  ssl: process.env.PGSSL === 'disable' || local ? false : { rejectUnauthorized: false },
})

const emailSender = new BrevoEmailSender({
  apiKey: process.env.BREVO_API_KEY,
  from: process.env.MAIL_FROM,
  fromName: process.env.MAIL_FROM_NAME || 'Universidades App',
})

const app = await construirApp({ db: pool, emailSender })
const puerto = Number(process.env.PORT) || 8080
app.listen(puerto, () => console.log(`Universidades API escuchando en el puerto ${puerto}`))
