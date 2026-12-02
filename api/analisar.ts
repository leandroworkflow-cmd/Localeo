import { admin, userFrom } from './_lib.js'

export default async function handler(req: any, res: any) {
  const user = await userFrom(req)
  if (!user) return res.status(401).json({ error: 'não autenticado' })
  const { data: p } = await admin.from('perfis').select('*').eq('user_id', user.id).single()
  if (!p) return res.status(404).json({ error: 'perfil não encontrado' })

  const content: any[] = [{
    type: 'text',
    text: `Você é analista de cadastro de uma locadora de motos no Brasil. Dados informados: nome=${p.nome}, cpf=${p.cpf}, celular=${p.celular}, endereco=${p.endereco}. Analise as imagens anexas (CNH e comprovante de endereço). Responda SOMENTE JSON: {"score":0-100,"cnh_legivel":bool,"categoria_a":bool,"cnh_vencida":bool,"nome_confere":bool,"cpf_confere":bool,"endereco_confere":bool,"alertas":[string],"recomendacao":"aprovar|revisar|rejeitar"}`,
  }]
  const manual: string[] = []
  for (const [k, path] of [['CNH', p.cnh_path], ['Comprovante', p.comprovante_path]] as const) {
    if (!path) { manual.push(`${k} não enviado`); continue }
    if (path.toLowerCase().endsWith('.pdf')) { manual.push(`${k} em PDF — conferir manualmente`); continue }
    const { data } = await admin.storage.from('docs').createSignedUrl(path, 300)
    if (data) content.push({ type: 'image_url', image_url: { url: data.signedUrl } })
  }

  let parecer: any = { recomendacao: 'revisar', alertas: manual }
  if (content.length > 1) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content }],
      }),
    })
    const j = await r.json()
    try {
      parecer = JSON.parse(j.choices[0].message.content)
      parecer.alertas = [...(parecer.alertas || []), ...manual]
    } catch { parecer.alertas.push('IA não conseguiu analisar') }
  }
  await admin.from('perfis').update({ ia_parecer: parecer }).eq('user_id', user.id)
  res.json(parecer)
}
