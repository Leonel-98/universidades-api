/**
 * Envía correos por la API HTTP de Brevo (gratis). Se usa HTTP y no SMTP porque los
 * servicios gratuitos de hosting suelen bloquear SMTP.
 */
export class BrevoEmailSender {
  constructor({ apiKey = '', from = '', fromName = 'Universidades App', fetchFn = fetch, log = console } = {}) {
    Object.assign(this, { apiKey, from, fromName, fetchFn, log })
  }

  async enviar(destinatario, asunto, cuerpo) {
    if (!this.apiKey || !this.from) {
      this.log.warn(`BREVO_API_KEY/MAIL_FROM no configurados. Correo NO enviado a ${destinatario}: ${cuerpo}`)
      return
    }
    try {
      const r = await this.fetchFn('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': this.apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          sender: { name: this.fromName, email: this.from },
          to: [{ email: destinatario }],
          subject: asunto,
          textContent: cuerpo,
        }),
      })
      if (!r.ok) throw new Error(`Brevo respondió ${r.status}`)
      this.log.info(`Correo enviado a ${destinatario}`)
    } catch (e) {
      // Igual que el backend Java: un fallo de correo no rompe la petición.
      this.log.error(`Error enviando correo a ${destinatario}: ${e.message}`)
    }
  }
}
