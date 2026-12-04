import { admin, userFrom } from './_lib.js'

export default async function handler(req: any, res: any) {
  const u = await userFrom(req)
  const { data: ad } = u ? await admin.from('perfis').select('is_admin').eq('user_id', u.id).maybeSingle() : { data: null }
  if (!u || !(u.email === 'leandro.4marketing@gmail.com' || ad?.is_admin)) return res.status(403).json({ error: 'sem permissão' })
  const { user_id, locacao_id, valor, obs } = req.body || {}
  const { data: pg } = await admin.from('pagamentos').select('*').eq('user_id', user_id).eq('tipo', 'caucao').eq('status', 'approved').order('created_at', { ascending: false }).limit(1).maybeSingle()
  if (!pg) return res.status(404).json({ error: 'Caução paga não encontrada' })
  const v = Number(valor)
  if (v > 0) {
    const r = await fetch(`https://api.mercadopago.com/v1/payments/${pg.mp_id}/refunds`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': `caucao-${locacao_id}` },
      body: v < Number(pg.valor) ? JSON.stringify({ amount: v }) : '{}',
    })
    const j = await r.json()
    if (!r.ok) return res.status(400).json({ error: j.message || 'Erro no reembolso' })
  }
  await admin.from('locacoes').update({ caucao_devolvida: v, caucao_obs: obs || null }).eq('id', locacao_id)
  res.json({ ok: true })
}
