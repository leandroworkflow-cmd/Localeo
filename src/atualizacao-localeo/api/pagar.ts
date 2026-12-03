import { userFrom } from './_lib.js'

export default async function handler(req: any, res: any) {
  const user = await userFrom(req)
  if (!user) return res.status(401).json({ error: 'não autenticado' })
  const site = process.env.SITE_URL
  const r = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: [{ title: 'Caução - Locação de moto', quantity: 1, unit_price: 400, currency_id: 'BRL' }],
      external_reference: user.id,
      notification_url: `${site}/api/webhook`,
      back_urls: { success: site, failure: site, pending: site },
      auto_return: 'approved',
      // Pix, crédito e débito já vêm habilitados por padrão no Checkout Pro
    }),
  })
  const j = await r.json()
  res.json({ url: j.init_point })
}
