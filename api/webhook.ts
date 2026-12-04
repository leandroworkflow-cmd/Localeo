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
    const { data: antes } = await admin.from('pagamentos').select('status').eq('mp_id', String(p.id)).maybeSingle()
    await admin.from('pagamentos').upsert(
      { user_id: uid, valor: p.transaction_amount, status: p.status, mp_id: String(p.id), tipo: tipo || 'caucao' },
      { onConflict: 'mp_id' })
    // Pagou a semana pela primeira vez: empurra o vencimento 7 dias
    if (tipo === 'semana' && p.status === 'approved' && antes?.status !== 'approved') {
      const { data: l } = await admin.from('locacoes').select('id,vence_em').eq('user_id', uid).eq('status', 'ativa').maybeSingle()
      if (l?.vence_em) {
        const d = new Date(l.vence_em + 'T12:00:00')
        d.setDate(d.getDate() + 7)
        await admin.from('locacoes').update({ vence_em: d.toISOString().slice(0, 10) }).eq('id', l.id)
      }
    }
  }
  res.status(200).end()
}
