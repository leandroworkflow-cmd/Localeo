import { admin } from './_lib.js'

export default async function handler(req: any, res: any) {
  const id = req.body?.data?.id || req.query?.['data.id']
  if (!id) return res.status(200).end()
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
  })
  const p = await r.json()
  if (p.external_reference) {
    const [uid, tipo] = String(p.external_reference).split('|')
    await admin.from('pagamentos').upsert(
      { user_id: uid, valor: p.transaction_amount, status: p.status, mp_id: String(p.id), tipo: tipo || 'caucao' },
      { onConflict: 'mp_id' })
  }
  res.status(200).end()
}
