export function waLink(number: string | number, message = ''): string {
  const digits = String(number).replace(/\D/g, '')
  const base = `https://wa.me/${digits}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function telLink(phone: string | number): string {
  return `tel:${String(phone).replace(/[^\d+]/g, '')}`
}

export function mailLink(email: string, subject = '', body = ''): string {
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const query = params.toString()
  return `mailto:${email}${query ? `?${query}` : ''}`
}
