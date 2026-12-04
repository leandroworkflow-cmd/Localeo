import { userFrom } from './_lib.js'

export default async function handler(req: any, res: any) {
  const user = await userFrom(req)
  if (!user) return res.status(401).json({ error: 'não autenticado' })
  const tipo = req.query?.tipo === 'semana' ? 'semana' : 'caucao'
  const item = tipo === 'semana'
    ? { title: 'Aluguel semanal - Honda POP 110i', unit_price: 175 }
    : { title: 'Caução - Locação de moto', unit_price: 400 }
  const site = process.env.SITE_URL
  const r = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [{ ...item, quantity: 1, currency_id: 'BRL' }],
      external_reference: `${user.id}|${tipo}`,
      notification_url: `${site}/api/webhook`,
      back_urls: { success: site, failure: site, pending: site },
      auto_return: 'approved',
    }),
  })
  const j = await r.json()
  res.json({ url: j.init_point })
}
