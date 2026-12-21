export function waLink(number, message = '') {
  const digits = String(number).replace(/\D/g, '')
  const base = `https://wa.me/${digits}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function telLink(phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, '')}`
}

export function mailLink(email, subject = '', body = '') {
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const query = params.toString()
  return `mailto:${email}${query ? `?${query}` : ''}`
}
