import { useEffect, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

const css = `
*{box-sizing:border-box}
body{margin:0;background:#000;color:#f5f5f5;font-family:system-ui,sans-serif}
.wrap{max-width:980px;margin:0 auto;padding:16px}
.hero{text-align:center;padding:48px 16px;border-radius:18px;margin:12px 0 24px;background:#0d0d0d;border:1px solid #FFD400}
.hero h1{margin:12px 0 10px;font-size:clamp(24px,5vw,34px);color:#fff;line-height:1.15}.hero h1 span{color:#FFD400}.hero p{margin:0;color:#ddd;font-size:16px}
.chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:16px}.chips span{border:1px solid #333;border-radius:99px;padding:6px 12px;font-size:13px;color:#ddd}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;align-items:center}
.t{text-align:center;margin:28px 0 16px;color:#FFD400}
.mut{color:#9a9a9a;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,380px));justify-content:center;gap:16px}
.card{background:#111;border:1px solid #2a2a2a;border-radius:16px;overflow:hidden}
.card:hover{border-color:#FFD400}
.card img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#1a1a1a}
.pad{padding:14px}
.price{color:#FFD400;font-size:24px;font-weight:800}.price small{font-size:13px;color:#9a9a9a;font-weight:400}
.box{background:#111;border:1px solid #2a2a2a;border-radius:16px;padding:18px;margin:12px auto;max-width:480px}
input,textarea{display:block;width:100%;padding:12px;margin:8px 0;border-radius:10px;border:1px solid #333;background:#000;color:#fff;font-size:16px}
input:focus,textarea:focus{outline:none;border-color:#FFD400}
button,.fbtn{padding:11px 18px;border:0;border-radius:10px;background:#FFD400;color:#000;font-weight:700;cursor:pointer;font-size:14px;display:inline-block}
button.sec,.fbtn{background:#1c1c1c;color:#FFD400;border:1px solid #FFD400}
button.on{background:#ff3b30;color:#fff}
.tag{display:inline-block;padding:2px 10px;border-radius:99px;background:#1c1c1c;border:1px solid #FFD400;color:#FFD400;font-size:12px}
.passos{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}
.passo{background:#111;border:1px solid #2a2a2a;border-radius:16px;padding:16px}
.num{display:inline-flex;width:34px;height:34px;border-radius:50%;background:#FFD400;color:#000;font-weight:800;align-items:center;justify-content:center;margin-bottom:8px}
.sel{display:inline-block;background:#FFD400;color:#000;font-weight:700;border-radius:99px;padding:3px 12px;font-size:12px;margin-bottom:8px}
.bar button{min-height:42px}
select{display:block;width:100%;padding:12px;margin:8px 0;border-radius:10px;border:1px solid #333;background:#000;color:#fff;font-size:16px}
a.fbtn{text-decoration:none}
.scrollbox{max-height:60vh;overflow-y:auto;border:1px solid #333;border-radius:12px;padding:12px;background:#0a0a0a;-webkit-overflow-scrolling:touch;margin:10px 0}
.scrollbox h4{color:#FFD400;margin:16px 0 6px}
.thumbs{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px}
.thumbs a,.thumbs div{flex:0 0 96px;text-align:center;text-decoration:none;color:#9a9a9a;font-size:11px}
.card .thumbs img{width:96px;height:96px;aspect-ratio:auto;object-fit:cover;border-radius:10px;display:block}
details{margin:8px 0}summary{cursor:pointer;color:#FFD400}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}
.kpi{background:#111;border:1px solid #2a2a2a;border-radius:14px;padding:14px}
.kpi b{display:block;font-size:24px;color:#FFD400;margin-top:4px}
.kpi.al{border-color:#FFD400}
.foot{margin:36px 0 70px;padding:20px;border-top:1px solid #FFD400;text-align:center}
.foot a{color:#FFD400;text-decoration:none;font-weight:600}
.foot .mut{margin:6px 0}
.wpp{position:fixed;right:14px;bottom:14px;z-index:50;background:#25D366;color:#fff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:99px;box-shadow:0 4px 14px rgba(0,0,0,.5)}
img{max-width:100%}
@media(max-width:600px){
.wrap{padding:10px}
.hero{padding:28px 12px;margin:8px 0 18px}
.chips span{font-size:12px;padding:5px 10px}
.t{font-size:20px;margin:22px 0 12px}
.box{padding:14px}
.bar{gap:6px}
.bar button{flex:1 1 auto;padding:10px 12px}
.price{font-size:22px}
}
`

async function up(bucket: string, path: string, f: File) {
  const { error } = await sb.storage.from(bucket).upload(path, f)
  if (error) throw error
  return path
}
const nomeArq = (uid: string, pasta: string, f: File) => `${uid}/${pasta}-${Date.now()}-${f.name.replace(/\s/g, '_')}`
async function api(rota: string, body?: any) {
  const { data } = await sb.auth.getSession()
  const r = await fetch(`/api/${rota}`, { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined })
  return r.json()
}
const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const dias = (iso: string) => Math.round((+new Date(iso + 'T12:00:00') - +new Date(hojeISO() + 'T12:00:00')) / 864e5)
const dt = (x: any) => new Date(x).toLocaleDateString('pt-BR')
const wa = (cel: string, msg: string) => { const n = (cel || '').replace(/\D/g, ''); return `https://wa.me/${n.startsWith('55') && n.length > 11 ? n : '55' + n}?text=${encodeURIComponent(msg)}` }
const TERMOS = [
  '1. A Localeo oferece uma plataforma para cadastro, aprovação, pagamento e acompanhamento do aluguel de motos.',
  '2. O cadastro exige dados verdadeiros (nome, CPF, celular, CNH categoria A válida e comprovante de endereço). Dados falsos podem levar ao cancelamento.',
  '3. A aprovação é decidida pela equipe da Localeo, que pode recusar um cadastro.',
  '4. Caução e aluguel semanal são pagos pelo Mercado Pago (Pix, crédito ou débito), nos valores informados no app.',
  '5. O envio semanal da foto do odômetro é obrigatório durante a locação.',
  '6. O uso da moto segue o Contrato de Locação, que deve ser aceito no app antes da retirada.',
]
const PRIV = [
  'Quem somos: Localeo – Aluguel de Motos (localeo@outlook.com).',
  'Dados que coletamos: nome, CPF, celular, endereço, foto da CNH, comprovante de endereço, fotos do odômetro e da vistoria, histórico de pagamentos e de uso da moto.',
  'Para que usamos: analisar seu cadastro, executar o contrato, cobrar e acompanhar a locação, cumprir obrigações legais e falar com você.',
  'Análise por IA: os documentos enviados podem ser lidos por um serviço de inteligência artificial de terceiros (Groq) para apoiar a análise. A decisão final é sempre de uma pessoa da equipe.',
  'Com quem compartilhamos: provedores necessários ao serviço (Supabase para armazenamento, Vercel para hospedagem, Mercado Pago para pagamentos e Groq para a análise de documentos).',
  'Por quanto tempo guardamos: pelo tempo da locação e pelos prazos exigidos em lei.',
  'Seus direitos (LGPD): acessar, corrigir, pedir exclusão e informações sobre o uso dos seus dados, pelo e-mail localeo@outlook.com.',
]
function Legal() {
  return (
    <div className="mut" style={{ textAlign: 'left' }}>
      <details><summary>Termos de Uso</summary>{TERMOS.map((t, i) => <p key={i}>{t}</p>)}</details>
      <details><summary>Política de Privacidade (LGPD)</summary>{PRIV.map((t, i) => <p key={i}>{t}</p>)}</details>
    </div>
  )
}
const brl = (n: any) => 'R$ ' + Number(n).toFixed(2).replace('.', ',')
const FileBtn = ({ label, onFile, accept = 'image/*,application/pdf', capture }: any) => (
  <label className="fbtn">📎 {label}
    <input type="file" hidden accept={accept} capture={capture} onChange={e => e.target.files?.[0] && onFile(e.target.files[0])} />
  </label>
)

const pub = (p: string) => sb.storage.from('motos').getPublicUrl(p).data.publicUrl
const CHECK = ['Pneus (desgaste e calibragem)', 'Freios dianteiro e traseiro', 'Farol, lanterna e setas', 'Retrovisores e buzina', 'Painel e odômetro funcionando', 'Banco e lataria (sem avarias novas)', 'Documento da moto e chave entregues']
const norm = (t: string) => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()

function Galeria({ fotos }: any) {
  if (!fotos.length) return null
  return (
    <div style={{ padding: '0 14px 14px' }}>
      <p className="mut">📸 Estado atual da moto (vistoria)</p>
      <div className="thumbs">{fotos.map((x: any) => <a key={x.id} href={pub(x.path)} target="_blank" rel="noreferrer"><img src={pub(x.path)} alt="Vistoria" /><span>{dt(x.tirada_em + 'T12:00:00')}</span></a>)}</div>
    </div>
  )
}

function Vitrine() {
  const [m, setM] = useState<any[]>([]), [fo, setFo] = useState<any[]>([])
  useEffect(() => {
    sb.from('motos').select('*').eq('disponivel', true).order('created_at', { ascending: false }).then(r => setM(r.data || []))
    sb.from('moto_fotos').select('*').order('created_at').then(r => setFo(r.data || []))
  }, [])
  return (
    <section>
      <h2 className="t">Moto disponível para alugar</h2>
      {!m.length && (
        <div className="grid"><div className="card">
          <img src="/pop110i.jpg" alt="Honda POP 110i" />
          <div className="pad"><span className="sel">MOTO DISPONÍVEL</span><br /><b>Honda POP 110i</b>
            <p className="mut">Econômica, prática e ideal para o dia a dia e entregas.</p>
            <div className="price">R$ 220,00<small> /semana</small></div>
            <p className="mut">Caução R$ 400,00</p></div>
        </div></div>
      )}
      <div className="grid">
        {m.map(x => (
          <div className="card" key={x.id}>
            {x.foto_url && <img src={x.foto_url} alt={x.modelo} />}
            <div className="pad">
              <b>{x.modelo}</b>
              <p className="mut">{x.descricao}</p>
              <div className="price">{brl(x.preco_semana)}<small> /semana</small></div><p className="mut">Caução R$ 400,00</p>
            </div>
            <Galeria fotos={fo.filter(y => y.moto_id === x.id)} />
          </div>
        ))}
      </div>
    </section>
  )
}

function Hero() {
  return (
    <div className="hero">
      <img src="/logo.png" alt="Localeo" style={{ width: 240, maxWidth: '70%' }} />
      <h1>Alugue sua moto <span>rápido,</span><br />fácil e sem burocracia</h1>
      <p>Alugue sua <b style={{ color: '#FFD400' }}>Honda Pop 110i</b> e rode com segurança, economia e total liberdade.</p>
      <div className="chips"><span>📅 Planos por diária, semana ou mês</span><span>🛡️ Seguro incluso</span><span>🎧 Suporte quando precisar</span></div>
    </div>
  )
}

function Passos() {
  const p = [['Crie sua conta', 'Cadastro rápido com e-mail e senha.'], ['Envie seus documentos', 'CPF, celular, CNH e comprovante de endereço, 100% online.'], ['Pague a caução e retire', 'Pague a caução (R$ 400), assine o contrato no app e retire sua moto.'], ['Rode com liberdade', 'Envie a foto do odômetro toda semana.']]
  return (
    <section>
      <h2 className="t">Como funciona o aluguel</h2>
      <div className="passos">{p.map((x, i) => <div className="passo" key={i}><div className="num">{i + 1}</div><b>{x[0]}</b><p className="mut">{x[1]}</p></div>)}</div>
    </section>
  )
}

function Login() {
  const [email, setEmail] = useState(''), [senha, setSenha] = useState('')
  const go = async (novo: boolean) => {
    if (!email || !senha) return alert('Digite e-mail e senha')
    const { error } = novo ? await sb.auth.signUp({ email, password: senha }) : await sb.auth.signInWithPassword({ email, password: senha })
    if (error) alert(error.message); else if (novo) alert('Conta criada! Se pedir, confirme no seu e-mail.')
  }
  return (
    <div className="wrap">
      <Hero />
      <div className="box">
        <input placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
        <input type="password" placeholder="Senha" value={senha} onChange={e => setSenha(e.target.value)} />
        <button onClick={() => go(false)}>Entrar</button> <button className="sec" onClick={() => go(true)}>Criar conta</button>
      </div>
      <Vitrine />
      <Passos />
    </div>
  )
}

function Cadastro({ uid, perfil, reload }: any) {
  const [f, setF] = useState({ nome: perfil?.nome || '', cpf: perfil?.cpf || '', celular: perfil?.celular || '', endereco: perfil?.endereco || '' })
  const [cnh, setCnh] = useState<File>(), [comp, setComp] = useState<File>(), [busy, setBusy] = useState(false), [ok, setOk] = useState(!!perfil?.termos_aceitos_em)
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  const salvar = async () => {
    if (!f.nome || !f.cpf || !f.celular || !f.endereco) return alert('Preencha todos os campos')
    if (!ok) return alert('Aceite os Termos de Uso e a Política de Privacidade')
    if (!perfil?.cnh_path && !cnh) return alert('Envie a CNH')
    if (!perfil?.comprovante_path && !comp) return alert('Envie o comprovante de endereço')
    setBusy(true)
    try {
      const cnh_path = cnh ? await up('docs', nomeArq(uid, 'cnh', cnh), cnh) : perfil.cnh_path
      const comprovante_path = comp ? await up('docs', nomeArq(uid, 'comprovante', comp), comp) : perfil.comprovante_path
      const { error } = await sb.from('perfis').upsert({ user_id: uid, ...f, cnh_path, comprovante_path, termos_aceitos_em: perfil?.termos_aceitos_em || new Date().toISOString() })
      if (error) throw error
      await api('analisar'); await reload()
      alert('Cadastro enviado! Aguarde a aprovação.')
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  return (
    <div className="box">
      <h3>Seu cadastro</h3>
      <input placeholder="Nome completo" value={f.nome} onChange={set('nome')} />
      <input placeholder="CPF" inputMode="numeric" value={f.cpf} onChange={set('cpf')} />
      <input placeholder="Celular com DDD" inputMode="tel" value={f.celular} onChange={set('celular')} />
      <p className="mut">CNH (foto ou PDF)</p>
      <FileBtn label={cnh ? cnh.name : perfil?.cnh_path ? 'CNH enviada ✓ (trocar)' : 'Enviar CNH'} onFile={setCnh} />
      <input placeholder="Endereço completo" value={f.endereco} onChange={set('endereco')} />
      <FileBtn label={comp ? comp.name : perfil?.comprovante_path ? 'Comprovante enviado ✓ (trocar)' : 'Foto ou PDF do comprovante'} onFile={setComp} />
      <Legal />
      <label className="mut"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} style={{ display: 'inline', width: 'auto', marginRight: 8 }} />Li e aceito os Termos de Uso e a Política de Privacidade</label>
      <p><button disabled={busy} onClick={salvar}>{busy ? 'Enviando e analisando…' : 'Enviar cadastro'}</button></p>
      {perfil && <p>Status: <span className="tag">{perfil.status}</span></p>}
    </div>
  )
}

function Odometro({ uid }: any) {
  const [lista, setLista] = useState<any[]>([]), [km, setKm] = useState('')
  const load = async () => setLista((await sb.from('odometros').select('*').eq('user_id', uid).order('created_at', { ascending: false })).data || [])
  useEffect(() => { load() }, [])
  const enviar = async (file: File) => {
    if (!km) return alert('Digite a km do odômetro primeiro')
    try {
      const foto_path = await up('docs', nomeArq(uid, 'odometro', file), file)
      const { error } = await sb.from('odometros').insert({ user_id: uid, foto_path, km: Number(km) })
      if (error) throw error
      setKm(''); load()
    } catch (e: any) { alert(e.message) }
  }
  return (
    <div className="box">
      <h3>Foto semanal do odômetro</h3>
      <input placeholder="Km atual" inputMode="numeric" value={km} onChange={e => setKm(e.target.value)} />
      <FileBtn label="Tirar foto do odômetro" accept="image/*" capture="environment" onFile={enviar} />
      {lista.map(o => <p key={o.id} className="mut">{new Date(o.created_at).toLocaleDateString('pt-BR')} — {o.km} km</p>)}
    </div>
  )
}

function Pagamento({ uid, perfil }: any) {
  const [pago, setPago] = useState(false)
  useEffect(() => { sb.from('pagamentos').select('id').eq('user_id', uid).eq('tipo', 'caucao').eq('status', 'approved').then(r => setPago(!!r.data?.length)) }, [])
  if (!perfil) return <div className="box"><p>Finalize o cadastro primeiro.</p></div>
  if (pago) return <div className="box"><p>✅ Caução de R$ 400 paga.</p></div>
  const pagar = async () => { const { url } = await api('pagar?tipo=caucao'); if (url) location.href = url; else alert('Erro ao gerar pagamento') }
  return (
    <div className="box">
      <h3>Caução: R$ 400,00</h3>
      <p className="mut">Pague com Pix, cartão de crédito ou débito.</p>
      <button onClick={pagar}>Pagar caução</button>
    </div>
  )
}

// MODELO de contrato: revisar com um advogado antes de usar. Dados da LOCADORA abaixo (troque pelo CNPJ quando abrir a empresa).
const LOCADORA = { nome: 'Leandro Marcos Pereira, nome fantasia Localeo - Aluguel de Motos', doc: 'CPF 100.850.866-73', endereco: 'Rua Montevideu, 200, bairro Padre Miguel, Santa Luzia - MG', whats: '(31) 98373-3004', email: 'localeo@outlook.com' }
const CONTRATO_VERSAO = '2.0'

function montaContrato(p: any) {
  const partes = [
    `LOCADORA: ${LOCADORA.nome}${LOCADORA.doc ? ', ' + LOCADORA.doc : ''}${LOCADORA.endereco ? ', com endereço em ' + LOCADORA.endereco : ''}, doravante chamada LOCADORA.`,
    `LOCATÁRIO(A): ${p.nome}, CPF ${p.cpf}, celular ${p.celular}, residente em ${p.endereco}, doravante chamado(a) LOCATÁRIO.`,
    'As partes combinam o seguinte contrato de locação de motocicleta:',
  ]
  const clausulas: [string, string][] = [
    ['OBJETO', 'A LOCADORA aluga ao LOCATÁRIO, sem condutor, uma motocicleta Honda POP 110i ou outra moto indicada no Termo de Vistoria e Retirada (modelo, placa, quilometragem e fotos), que faz parte deste contrato. A moto é entregue em bom estado de uso, conforme a vistoria assinada no app.'],
    ['PRAZO', 'A locação é feita por semanas, renovadas a cada pagamento semanal, até a devolução da moto ou a rescisão do contrato. Cada semana tem 7 dias corridos, contados do vencimento anterior.'],
    ['VALOR E PAGAMENTO', 'O aluguel é de R$ 220,00 por semana, pago pelo app (Pix, cartão de crédito ou débito) até a data de vencimento mostrada na aba Pagar semana. A LOCADORA pode reajustar o valor das semanas seguintes, com aviso prévio de 7 dias.'],
    ['ATRASO', 'Valores em atraso podem receber multa de 2% e juros de 1% ao mês. Persistindo o atraso, a LOCADORA pode exigir a devolução imediata da moto e rescindir o contrato, sem prejuízo da cobrança do que for devido.'],
    ['CAUÇÃO', 'O LOCATÁRIO paga caução de R$ 400,00 antes da retirada da moto. A caução garante o cumprimento deste contrato, não é aluguel antecipado e não rende juros.\nApós a devolução e a vistoria, a caução é devolvida em até 7 dias úteis, descontados valores em aberto, multas, danos, peças faltantes e outros débitos, com a justificativa informada ao LOCATÁRIO. Se os débitos forem maiores que a caução, o LOCATÁRIO paga a diferença.'],
    ['VISTORIA E RETIRADA', 'Antes de retirar a moto, o LOCATÁRIO confere as fotos e o checklist do estado da moto no app e assina a vistoria. Avarias que não estejam na vistoria e sejam encontradas na devolução presumem-se ocorridas durante a locação. A moto deve ser devolvida nas mesmas condições, salvo o desgaste normal de uso.'],
    ['USO DA MOTO', 'O LOCATÁRIO deve: (a) conduzir pessoalmente a moto, com CNH categoria A válida; (b) usar capacete e respeitar a legislação de trânsito; (c) arcar com combustível e manter a moto limpa e bem cuidada; (d) guardar a moto em local seguro; (e) enviar toda semana a foto do odômetro pelo app; (f) levar a moto à revisão quando a LOCADORA solicitar.\nRevisões programadas pela LOCADORA ficam por conta dela. Peças e reparos causados por mau uso, queda, falta de cuidado ou descumprimento deste contrato ficam por conta do LOCATÁRIO.'],
    ['PROIBIÇÕES', 'É proibido: emprestar, sublocar ou deixar terceiros conduzirem a moto; conduzir sob efeito de álcool ou drogas; usar a moto em competições, manobras ou atividades ilegais; modificar a moto, trocar peças ou remover placas, lacres, chassi ou rastreador; sair do país com a moto; vender, penhorar ou dar a moto em garantia.'],
    ['MULTAS E INFRAÇÕES', 'Multas, pontos e taxas de infrações cometidas durante a locação são do LOCATÁRIO. A LOCADORA indicará o LOCATÁRIO como condutor infrator e poderá cobrar os valores que pagar por ele. Pedágios, estacionamentos e remoções também são do LOCATÁRIO.'],
    ['ACIDENTE, ROUBO E FURTO', `Em caso de acidente, roubo, furto ou dano, o LOCATÁRIO avisa a LOCADORA na hora pelo WhatsApp ${LOCADORA.whats} e registra boletim de ocorrência em até 24 horas, entregando a cópia. Em roubo ou furto, entrega também as chaves e os documentos.\nA falta de aviso ou de boletim, a perda de chaves ou documentos e o uso em desacordo com este contrato tornam o LOCATÁRIO responsável pelos prejuízos. O LOCATÁRIO responde pelos danos causados a terceiros durante o uso da moto, salvo cobertura de seguro, quando houver.`],
    ['SEGURO E RASTREAMENTO', 'Se a LOCADORA contratar seguro para a moto, valem as condições da apólice (coberturas, franquia e exclusões), que serão informadas ao LOCATÁRIO. Franquia e prejuízos não cobertos, quando causados por culpa, dolo ou descumprimento deste contrato, são do LOCATÁRIO.\nA LOCADORA pode instalar rastreador na moto e usar a localização para segurança, cobrança e recuperação em caso de roubo, furto ou apropriação indevida.'],
    ['DOCUMENTOS DA MOTO', 'A LOCADORA mantém em dia o IPVA e o licenciamento. O LOCATÁRIO deve portar o documento da moto (CRLV) durante o uso e devolvê-lo junto com a moto.'],
    ['SEM VÍNCULO', 'Esta locação é civil e não cria vínculo de emprego, sociedade ou representação. Se o LOCATÁRIO usar a moto para trabalhar (entregas, aplicativos ou outras atividades), responde sozinho por suas obrigações, ganhos, tributos e contratos com terceiros.'],
    ['DEVOLUÇÃO', 'O LOCATÁRIO pode devolver a moto quando quiser, avisando a LOCADORA com pelo menos 24 horas de antecedência e pagando os valores em aberto até a data da devolução. A devolução é feita no local indicado pela LOCADORA, com a moto, as chaves, os documentos e os acessórios, e com nova vistoria por fotos e quilometragem.\nA moto não devolvida na data devida é considerada em posse indevida, e a LOCADORA pode tomar as medidas legais cabíveis, inclusive a busca e apreensão.'],
    ['RESCISÃO', 'A LOCADORA pode rescindir o contrato e retomar a moto, sem aviso prévio, em caso de atraso, uso proibido, dados falsos no cadastro, CNH vencida ou suspensa, ou descumprimento deste contrato. O LOCATÁRIO pode rescindir devolvendo a moto na forma da cláusula anterior.'],
    ['DADOS PESSOAIS', `A LOCADORA trata os dados do LOCATÁRIO (cadastro, documentos, fotos, pagamentos e localização da moto) para executar este contrato, cobrar, cumprir obrigações legais e proteger a moto, conforme a Política de Privacidade do site. Os direitos do titular podem ser exercidos pelo e-mail ${LOCADORA.email}.`],
    ['ASSINATURA ELETRÔNICA', 'As partes aceitam a assinatura eletrônica feita no app, registrada com data e hora, nome, CPF, imagem da assinatura e impressão digital (hash) do texto deste contrato, como prova de que o LOCATÁRIO leu e concorda com ele. Uma cópia em PDF pode ser baixada no app.'],
    ['DISPOSIÇÕES GERAIS E FORO', 'Este contrato, o Termo de Vistoria e a Política de Privacidade formam o acordo completo entre as partes. As comunicações são feitas pelo app, WhatsApp e e-mail informados no cadastro. Fica eleito o foro da comarca do domicílio do LOCATÁRIO para resolver dúvidas deste contrato.'],
  ]
  const texto = [...partes, ...clausulas.map(([t, c], i) => `CLÁUSULA ${i + 1} - ${t}\n${c}`)].join('\n\n')
  return { partes, clausulas, texto }
}
const sha = async (t: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))).map(b => b.toString(16).padStart(2, '0')).join('')

function Assinatura({ onChange }: any) {
  const c = useRef<HTMLCanvasElement>(null), d = useRef(false)
  const pos = (e: any) => { const r = c.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) * (600 / r.width), y: (e.clientY - r.top) * (200 / r.height) } }
  const ini = (e: any) => { d.current = true; const x = c.current!.getContext('2d')!, p = pos(e); x.beginPath(); x.moveTo(p.x, p.y); c.current!.setPointerCapture(e.pointerId) }
  const mov = (e: any) => { if (!d.current) return; const x = c.current!.getContext('2d')!, p = pos(e); x.lineWidth = 3; x.lineCap = 'round'; x.strokeStyle = '#000'; x.lineTo(p.x, p.y); x.stroke() }
  const fim = () => { if (!d.current) return; d.current = false; onChange(c.current!.toDataURL('image/png')) }
  const limpar = () => { c.current!.getContext('2d')!.clearRect(0, 0, 600, 200); onChange('') }
  return (
    <div>
      <canvas ref={c} width={600} height={200} style={{ width: '100%', height: 'auto', background: '#fff', borderRadius: 10, touchAction: 'none', display: 'block' }} onPointerDown={ini} onPointerMove={mov} onPointerUp={fim} onPointerLeave={fim} />
      <button className="sec" style={{ marginTop: 6 }} onClick={limpar}>Limpar assinatura</button>
    </div>
  )
}

function Contrato({ uid, perfil, reload }: any) {
  const [fim, setFim] = useState(false), [ok, setOk] = useState(false), [sig, setSig] = useState(''), [busy, setBusy] = useState(false)
  if (!perfil) return <div className="box"><p>Finalize o cadastro primeiro.</p></div>
  const { partes, clausulas, texto } = montaContrato(perfil)
  const assinado = !!perfil.contrato_assinatura_path
  const quando = (x: any) => new Date(x).toLocaleString('pt-BR')
  const assinar = async () => {
    if (!fim) return alert('Role o contrato até o final para ler tudo.')
    if (!ok) return alert('Marque que leu e concorda com o contrato.')
    if (!sig) return alert('Faça sua assinatura no campo.')
    setBusy(true)
    try {
      const blob = await (await fetch(sig)).blob()
      const path = `${uid}/assinatura-contrato-${Date.now()}.png`
      const up1 = await sb.storage.from('docs').upload(path, blob, { contentType: 'image/png' })
      if (up1.error) throw up1.error
      const { error } = await sb.from('perfis').update({ contrato_aceito_em: new Date().toISOString(), contrato_assinatura_path: path, contrato_hash: await sha(texto), contrato_versao: CONTRATO_VERSAO }).eq('user_id', uid)
      if (error) throw error
      await reload()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  const imagemAssinatura = async () => {
    if (sig) return sig
    if (!perfil.contrato_assinatura_path) return ''
    const { data } = await sb.storage.from('docs').download(perfil.contrato_assinatura_path)
    if (!data) return ''
    return await new Promise<string>(res => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(data) })
  }
  const baixar = async () => {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ unit: 'mm', format: 'a4' })
    const M = 18, MW = 174
    let y = 20
    const txt = (t: string, size = 10, bold = false, gap = 1.5) => {
      doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size)
      const lh = size * 0.5
      for (const ln of doc.splitTextToSize(t, MW)) { if (y + lh > 282) { doc.addPage(); y = 20 } doc.text(ln, M, y); y += lh }
      y += gap
    }
    txt('CONTRATO DE LOCAÇÃO DE MOTOCICLETA', 14, true, 4)
    partes.forEach(p => txt(p))
    clausulas.forEach(([t, c], i) => { y += 2; txt(`CLÁUSULA ${i + 1} - ${t}`, 10, true, 0.5); c.split('\n').forEach(l => txt(l)) })
    y += 6
    if (y > 240) { doc.addPage(); y = 20 }
    if (assinado) {
      const img = await imagemAssinatura()
      if (img) { doc.addImage(img, 'PNG', M, y, 60, 20); y += 22 }
      txt(`Assinado eletronicamente por ${perfil.nome}, CPF ${perfil.cpf}, em ${quando(perfil.contrato_aceito_em)}.`, 9)
      txt(`Versão ${perfil.contrato_versao || CONTRATO_VERSAO}. Impressão digital do texto (SHA-256): ${perfil.contrato_hash}`, 8)
    } else txt('MINUTA SEM ASSINATURA - este documento só vale depois de assinado no app.', 9, true)
    doc.save(assinado ? 'contrato-localeo-assinado.pdf' : 'contrato-localeo-minuta.pdf')
  }
  return (
    <div className="box" style={{ maxWidth: 720 }}>
      <h3>Contrato de locação de motocicleta</h3>
      {!assinado && <p className="mut">Role o contrato até o final para liberar a assinatura.</p>}
      <div className="scrollbox" onScroll={e => { const t = e.currentTarget; if (t.scrollTop + t.clientHeight >= t.scrollHeight - 8) setFim(true) }}>
        {partes.map((p, i) => <p key={i} className="mut">{p}</p>)}
        {clausulas.map(([t, c], i) => (
          <div key={i}><h4>Cláusula {i + 1} - {t}</h4>{c.split('\n').map((l, j) => <p key={j} className="mut">{l}</p>)}</div>
        ))}
        <p className="mut" style={{ textAlign: 'center' }}>Fim do contrato</p>
      </div>
      {assinado ? (
        <>
          <p>✅ Contrato assinado por <b>{perfil.nome}</b> em {quando(perfil.contrato_aceito_em)}.</p>
          <button onClick={baixar}>⬇️ Baixar contrato em PDF</button>
        </>
      ) : (
        <>
          <label className="mut"><input type="checkbox" disabled={!fim} checked={ok} onChange={e => setOk(e.target.checked)} style={{ display: 'inline', width: 'auto', marginRight: 8 }} />Li todo o contrato e concordo com as cláusulas.</label>
          <p className="mut">Assine com o dedo ou o mouse:</p>
          <Assinatura onChange={setSig} />
          <p><button disabled={busy || !fim} onClick={assinar}>{busy ? 'Assinando…' : 'Assinar contrato'}</button> <button className="sec" onClick={baixar}>Baixar minuta em PDF</button></p>
        </>
      )}
    </div>
  )
}

function Vistoria({ perfil, loc, reload }: any) {
  const [fo, setFo] = useState<any[]>([]), [marc, setMarc] = useState<boolean[]>(CHECK.map(() => true)), [obs, setObs] = useState(''), [nome, setNome] = useState(''), [ok, setOk] = useState(false)
  useEffect(() => {
    if (!loc) return
    if (loc.vistoria_snapshot) setFo(loc.vistoria_snapshot.map((x: any, i: number) => ({ id: i, ...x })))
    else sb.from('moto_fotos').select('*').eq('moto_id', loc.moto_id).order('created_at').then(r => setFo(r.data || []))
  }, [loc])
  if (!loc) return <div className="box"><p>A vistoria é assinada depois que a moto for entregue. Enquanto isso, veja as fotos atuais da moto na página Início.</p></div>
  const assinado = !!loc.aceite_vistoria_em
  const lista = assinado ? loc.checklist : CHECK.map((t, i) => ({ item: t, ok: marc[i] }))
  const assinar = async () => {
    if (marc.some(v => !v) && !obs.trim()) return alert('Você desmarcou itens. Descreva o problema nas observações.')
    if (norm(nome) !== norm(perfil.nome)) return alert('Digite seu nome completo exatamente como está no cadastro.')
    if (!ok) return alert('Marque que está de acordo com o estado atual da moto.')
    const { error } = await sb.rpc('assinar_vistoria', { p_loc: loc.id, p_check: lista, p_obs: obs, p_nome: nome })
    if (error) alert(error.message); else reload()
  }
  return (
    <div className="box">
      <h3>Vistoria da moto</h3>
      <Galeria fotos={fo} />
      {lista.map((c: any, i: number) => (
        <label key={i} className="mut" style={{ display: 'block' }}>
          <input type="checkbox" checked={c.ok} disabled={assinado} onChange={e => setMarc(marc.map((v, j) => j === i ? e.target.checked : v))} style={{ display: 'inline', width: 'auto', marginRight: 8 }} />{c.item}
        </label>
      ))}
      {assinado ? (
        <>
          {loc.aceite_obs && <p className="mut">Observações: {loc.aceite_obs}</p>}
          <p>✅ Vistoria assinada por <b>{loc.assinatura_nome}</b> em {dt(loc.aceite_vistoria_em)}.</p>
        </>
      ) : (
        <>
          <textarea placeholder="Observações (obrigatório se desmarcar algum item)" value={obs} onChange={e => setObs(e.target.value)} />
          <input placeholder="Digite seu nome completo para assinar" value={nome} onChange={e => setNome(e.target.value)} />
          <label className="mut"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} style={{ display: 'inline', width: 'auto', marginRight: 8 }} />Estou de acordo com o estado atual da moto, conforme as fotos e o checklist acima.</label>
          <p><button onClick={assinar}>Assinar vistoria</button></p>
        </>
      )}
    </div>
  )
}

function PagarSemana({ uid, perfil, loc }: any) {
  const [lista, setLista] = useState<any[]>([]), [oc, setOc] = useState<any[]>([]), [info, setInfo] = useState<any>(null)
  useEffect(() => {
    sb.from('pagamentos').select('*').eq('user_id', uid).eq('tipo', 'semana').order('created_at', { ascending: false }).then(r => setLista(r.data || []))
    sb.from('ocorrencias').select('*').eq('user_id', uid).order('created_at', { ascending: false }).then(r => setOc(r.data || []))
    if (loc) Promise.all([sb.from('motos').select('modelo').eq('id', loc.moto_id).maybeSingle(), sb.from('motos_info').select('placa').eq('moto_id', loc.moto_id).maybeSingle()]).then(([a, b]) => setInfo({ modelo: a.data?.modelo, placa: b.data?.placa }))
  }, [loc])
  if (perfil?.status !== 'aprovado') return <div className="box"><p>O pagamento semanal libera depois da aprovação do seu cadastro.</p></div>
  if (!loc) return <div className="box"><p>Você ainda não retirou a moto. Depois da retirada, o vencimento e o pagamento semanal aparecem aqui.</p></div>
  const n = dias(loc.vence_em)
  const sit = n < 0 ? `Em atraso há ${-n} dia(s)` : n === 0 ? 'Vence hoje' : `Vence em ${n} dia(s)`
  const pagar = async () => { const { url } = await api('pagar?tipo=semana'); if (url) location.href = url; else alert('Erro ao gerar pagamento') }
  const rot: any = { approved: 'Pago ✓', pending: 'Pendente', in_process: 'Em análise', rejected: 'Recusado' }
  return (
    <div className="box">
      <h3>Pagar semana</h3>
      <p className="mut">🏍️ {info?.modelo} {info?.placa && `· ${info.placa}`}</p>
      <p>Próximo vencimento: <b>{dt(loc.vence_em + 'T12:00:00')}</b> <span className="tag" style={n < 0 ? { borderColor: '#ff3b30', color: '#ff3b30' } : {}}>{sit}</span></p>
      <div className="price">R$ 220,00<small> /semana</small></div>
      <p className="mut">Pague com Pix, cartão de crédito ou débito.</p>
      <button onClick={pagar}>Pagar semana</button>
      {lista.length > 0 && <h4>Histórico</h4>}
      {lista.map(p => <p key={p.id} className="mut">{dt(p.created_at)} — {brl(p.valor)} — {rot[p.status] || p.status}</p>)}
      {oc.length > 0 && <h4>Multas, sinistros e manutenção</h4>}
      {oc.map(o => <p key={o.id} className="mut">{dt(o.created_at)} — {o.tipo}: {o.descricao} {Number(o.valor) > 0 && `(${brl(o.valor)})`}</p>)}
    </div>
  )
}

function FotosMoto({ moto }: any) {
  const [fo, setFo] = useState<any[]>([]), [busy, setBusy] = useState(false)
  const load = async () => setFo((await sb.from('moto_fotos').select('*').eq('moto_id', moto.id).order('created_at')).data || [])
  useEffect(() => { load() }, [])
  const add = async (f: File) => {
    setBusy(true)
    try {
      const path = await up('motos', `vistoria/${moto.id}-${Date.now()}-${f.name.replace(/\s/g, '_')}`, f)
      const { error } = await sb.from('moto_fotos').insert({ moto_id: moto.id, path, tirada_em: hojeISO() })
      if (error) throw error
      await load()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  const del = async (x: any) => { if (!confirm('Excluir esta foto da vistoria?')) return; await sb.from('moto_fotos').delete().eq('id', x.id); load() }
  return (
    <div className="pad" style={{ paddingTop: 0 }}>
      <p className="mut">📸 Fotos da vistoria ({fo.length}/5): aparecem no site com a data</p>
      <div className="thumbs">{fo.map(x => <div key={x.id}><img src={pub(x.path)} /><span>{dt(x.tirada_em + 'T12:00:00')}</span><br /><button className="on" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => del(x)}>Excluir</button></div>)}</div>
      {fo.length < 5 && !busy && <FileBtn label="Adicionar foto" accept="image/*" onFile={add} />}
      {busy && <span className="mut">Enviando…</span>}
    </div>
  )
}

function Frota() {
  const [lista, setLista] = useState<any[]>([]), [inf, setInf] = useState<any[]>([])
  const [f, setF] = useState({ modelo: '', descricao: '', preco_semana: '220', placa: '', chassi: '', rev: '' }), [foto, setFoto] = useState<File>(), [busy, setBusy] = useState(false)
  const load = async () => {
    setLista((await sb.from('motos').select('*').order('created_at', { ascending: false })).data || [])
    setInf((await sb.from('motos_info').select('*')).data || [])
  }
  useEffect(() => { load() }, [])
  const add = async () => {
    if (!f.modelo || !f.preco_semana || !foto || !f.placa) return alert('Informe modelo, placa, preço e foto')
    setBusy(true)
    try {
      const p = await up('motos', `${Date.now()}-${foto.name.replace(/\s/g, '_')}`, foto)
      const foto_url = sb.storage.from('motos').getPublicUrl(p).data.publicUrl
      const { data, error } = await sb.from('motos').insert({ modelo: f.modelo, descricao: f.descricao, preco_semana: Number(f.preco_semana), foto_url }).select('id').single()
      if (error) throw error
      const r = await sb.from('motos_info').insert({ moto_id: data.id, placa: f.placa.toUpperCase(), chassi: f.chassi, proxima_revisao_km: f.rev ? Number(f.rev) : null })
      if (r.error) throw r.error
      setF({ modelo: '', descricao: '', preco_semana: '220', placa: '', chassi: '', rev: '' }); setFoto(undefined); load()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  const toggle = async (m: any) => { await sb.from('motos').update({ disponivel: !m.disponivel }).eq('id', m.id); load() }
  const del = async (m: any) => { if (confirm('Excluir esta moto?')) { await sb.from('motos').delete().eq('id', m.id); load() } }
  const rev = async (m: any) => { const v = prompt('Próxima revisão em quantos km?'); if (!v) return; await sb.from('motos_info').upsert({ moto_id: m.id, proxima_revisao_km: Number(v) }); load() }
  return (
    <div>
      <div className="box">
        <h3>Adicionar moto</h3>
        <input placeholder="Modelo (ex: Honda POP 110i)" value={f.modelo} onChange={e => setF({ ...f, modelo: e.target.value })} />
        <input placeholder="Placa" value={f.placa} onChange={e => setF({ ...f, placa: e.target.value })} />
        <input placeholder="Chassi (opcional)" value={f.chassi} onChange={e => setF({ ...f, chassi: e.target.value })} />
        <textarea placeholder="Descrição" value={f.descricao} onChange={e => setF({ ...f, descricao: e.target.value })} />
        <input placeholder="Preço por semana (ex: 220)" inputMode="decimal" value={f.preco_semana} onChange={e => setF({ ...f, preco_semana: e.target.value })} />
        <input placeholder="Próxima revisão em km (opcional)" inputMode="numeric" value={f.rev} onChange={e => setF({ ...f, rev: e.target.value })} />
        <FileBtn label={foto ? foto.name : 'Foto da moto'} accept="image/*" onFile={setFoto} />
        <p><button disabled={busy} onClick={add}>{busy ? 'Salvando…' : 'Adicionar'}</button></p>
      </div>
      <div className="grid">
        {lista.map(m => { const i = inf.find(x => x.moto_id === m.id); return (
          <div className="card" key={m.id}>
            {m.foto_url && <img src={m.foto_url} />}
            <div className="pad">
              <b>{m.modelo}</b> <span className="tag">{m.disponivel ? 'disponível' : 'indisponível'}</span>
              {i?.placa && <p className="mut">Placa {i.placa}{i.proxima_revisao_km ? ` · revisão em ${i.proxima_revisao_km} km` : ''}</p>}
              <div className="price">{brl(m.preco_semana)}</div>
              <button className="sec" onClick={() => toggle(m)}>{m.disponivel ? 'Marcar alugada' : 'Marcar disponível'}</button> <button className="sec" onClick={() => rev(m)}>Revisão</button> <button className="on" onClick={() => del(m)}>Excluir</button>
            </div>
            <FotosMoto moto={m} />
          </div>
        ) })}
      </div>
    </div>
  )
}

function Locacoes({ uid }: any) {
  const [d, setD] = useState<any>(null), [f, setF] = useState({ user_id: '', moto_id: '', km: '', venc: hojeISO() })
  const [busy, setBusy] = useState(false)
  const load = async () => {
    const [l, p, m, i, pg] = await Promise.all([
      sb.from('locacoes').select('*').order('inicio', { ascending: false }),
      sb.from('perfis').select('user_id,nome,celular,status,contrato_aceito_em'),
      sb.from('motos').select('id,modelo,disponivel'),
      sb.from('motos_info').select('moto_id,placa'),
      sb.from('pagamentos').select('user_id,tipo,status'),
    ])
    setD({ l: l.data || [], p: p.data || [], m: m.data || [], i: i.data || [], pg: pg.data || [] })
  }
  useEffect(() => { load() }, [])
  if (!d) return <p className="mut" style={{ textAlign: 'center' }}>Carregando…</p>
  const pessoa = (id: string) => d.p.find((x: any) => x.user_id === id)
  const moto = (id: number) => { const m = d.m.find((x: any) => x.id === id); const i = d.i.find((x: any) => x.moto_id === id); return m ? `${m.modelo}${i?.placa ? ' · ' + i.placa : ''}` : '—' }
  const ativas = d.l.filter((x: any) => x.status === 'ativa'), enc = d.l.filter((x: any) => x.status !== 'ativa')
  const prontos = d.p.filter((x: any) => x.status === 'aprovado' && x.contrato_aceito_em && d.pg.some((g: any) => g.user_id === x.user_id && g.tipo === 'caucao' && g.status === 'approved') && !ativas.some((a: any) => a.user_id === x.user_id))
  const livres = d.m.filter((x: any) => x.disponivel)
  const subir = async (arq: FileList) => { const out: string[] = []; for (const a of Array.from(arq)) out.push(await up('docs', nomeArq(uid, 'vistoria', a), a)); return out }
  const entregar = async () => {
    if (!f.user_id || !f.moto_id || !f.km) return alert('Escolha o locatário, a moto e informe a km')
    setBusy(true)
    try {
      const { count } = await sb.from('moto_fotos').select('id', { count: 'exact', head: true }).eq('moto_id', Number(f.moto_id))
      if (!count) throw new Error('Cadastre as fotos da vistoria dessa moto na aba Frota antes de entregar.')
      const { error } = await sb.from('locacoes').insert({ user_id: f.user_id, moto_id: Number(f.moto_id), km_retirada: Number(f.km), vence_em: f.venc })
      if (error) throw error
      await sb.from('motos').update({ disponivel: false }).eq('id', Number(f.moto_id))
      setF({ user_id: '', moto_id: '', km: '', venc: hojeISO() }); await load()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  const devolver = async (l: any, arq: FileList | null) => {
    const km = prompt('Km do odômetro na devolução:'); if (!km || !arq?.length) return
    try {
      const fotos_devolucao = await subir(arq)
      await sb.from('locacoes').update({ status: 'encerrada', fim: new Date().toISOString(), km_devolucao: Number(km), fotos_devolucao }).eq('id', l.id)
      await sb.from('motos').update({ disponivel: true }).eq('id', l.moto_id); await load()
    } catch (e: any) { alert(e.message) }
  }
  const ocorrencia = async (l: any) => {
    const tipo = prompt('Tipo (multa, sinistro, manutencao ou outro):'); if (!tipo) return
    const descricao = prompt('Descrição:') || ''
    const valor = Number((prompt('Valor em R$ (0 se não houver):') || '0').replace(',', '.'))
    const { error } = await sb.from('ocorrencias').insert({ user_id: l.user_id, moto_id: l.moto_id, tipo, descricao, valor })
    alert(error ? error.message : 'Ocorrência registrada')
  }
  const devolverCaucao = async (l: any) => {
    const v = prompt('Valor da caução a devolver (400 = total; use menos para descontar multas/danos):', '400'); if (v === null) return
    const obs = prompt('Motivo do desconto (opcional):') || ''
    const r = await api('reembolsar', { user_id: l.user_id, locacao_id: l.id, valor: Number(v.replace(',', '.')), obs })
    alert(r.ok ? 'Caução devolvida' : r.error || 'Erro ao devolver'); load()
  }
  return (
    <div>
      <h3 className="t">Locações</h3>
      <div className="box">
        <h4>Entregar moto</h4>
        <select value={f.user_id} onChange={e => setF({ ...f, user_id: e.target.value })}>
          <option value="">Locatário (aprovado, caução paga e contrato aceito)</option>
          {prontos.map((x: any) => <option key={x.user_id} value={x.user_id}>{x.nome}</option>)}
        </select>
        <select value={f.moto_id} onChange={e => setF({ ...f, moto_id: e.target.value })}>
          <option value="">Moto disponível</option>
          {livres.map((x: any) => <option key={x.id} value={x.id}>{moto(x.id)}</option>)}
        </select>
        <input placeholder="Km do odômetro na retirada" inputMode="numeric" value={f.km} onChange={e => setF({ ...f, km: e.target.value })} />
        <p className="mut">Primeiro vencimento da semana</p>
        <input type="date" value={f.venc} onChange={e => setF({ ...f, venc: e.target.value })} />
        <p><button disabled={busy} onClick={entregar}>{busy ? 'Salvando…' : 'Entregar moto'}</button></p>
      </div>
      <h4>Ativas ({ativas.length})</h4>
      {ativas.map((l: any) => { const p = pessoa(l.user_id); const n = l.vence_em ? dias(l.vence_em) : 0; return (
        <div className="box" key={l.id} style={{ maxWidth: 'none' }}>
          <b>{p?.nome}</b> — {moto(l.moto_id)}<br />
          <span className="mut">Retirada {dt(l.inicio)} · {l.km_retirada} km · vence {l.vence_em && dt(l.vence_em + 'T12:00:00')}</span> <span className="tag">{n < 0 ? `atraso ${-n}d` : n === 0 ? 'vence hoje' : `em ${n}d`}</span><br />
          {l.aceite_vistoria_em ? <span className="tag">✅ Vistoria assinada em {dt(l.aceite_vistoria_em)}</span> : <span className="tag">⏳ Vistoria ainda não assinada</span>}
          {l.aceite_vistoria_em && <details><summary>Ver checklist assinado</summary>{(l.checklist || []).map((c: any, i: number) => <p key={i} className="mut">{c.ok ? '✅' : '❌'} {c.item}</p>)}{l.aceite_obs && <p className="mut">Obs: {l.aceite_obs}</p>}<p className="mut">Assinado por {l.assinatura_nome}</p></details>}
          <p>
            <button className="sec" onClick={() => ocorrencia(l)}>Registrar multa/sinistro</button>{' '}
            <label className="fbtn">📷 Receber moto<input type="file" multiple accept="image/*" hidden onChange={e => devolver(l, e.target.files)} /></label>{' '}
            {p?.celular && <a className="fbtn" target="_blank" rel="noreferrer" href={wa(p.celular, `Olá ${p.nome}! Aqui é da Localeo. Sua semana vence em ${dt(l.vence_em + 'T12:00:00')}. Pague pelo app: ${location.origin}`)}>Lembrar no WhatsApp</a>}
          </p>
        </div>
      ) })}
      <h4>Encerradas ({enc.length})</h4>
      {enc.map((l: any) => (
        <div className="box" key={l.id} style={{ maxWidth: 'none' }}>
          <b>{pessoa(l.user_id)?.nome}</b> — {moto(l.moto_id)}<br />
          <span className="mut">{dt(l.inicio)} a {l.fim && dt(l.fim)} · {l.km_retirada} → {l.km_devolucao} km</span>
          <p>{l.caucao_devolvida != null ? <span className="tag">Caução devolvida: {brl(l.caucao_devolvida)}</span> : <button onClick={() => devolverCaucao(l)}>Devolver caução</button>}</p>
        </div>
      ))}
    </div>
  )
}

function Painel({ go }: any) {
  const [d, setD] = useState<any>(null)
  useEffect(() => {
    (async () => {
      const [p, pg, m, o, l, i] = await Promise.all([
        sb.from('perfis').select('user_id,nome,celular,status'),
        sb.from('pagamentos').select('*').order('created_at', { ascending: false }),
        sb.from('motos').select('id,modelo,disponivel'),
        sb.from('odometros').select('*').order('created_at', { ascending: false }).limit(300),
        sb.from('locacoes').select('*').eq('status', 'ativa'),
        sb.from('motos_info').select('*'),
      ])
      setD({ p: p.data || [], pg: pg.data || [], m: m.data || [], o: o.data || [], l: l.data || [], i: i.data || [] })
    })()
  }, [])
  if (!d) return <p className="mut" style={{ textAlign: 'center' }}>Carregando painel…</p>
  const pes = (id: string) => d.p.find((x: any) => x.user_id === id)
  const nome = (id: string) => pes(id)?.nome || 'Sem nome'
  const pagos = d.pg.filter((x: any) => x.status === 'approved')
  const soma = (t?: string) => pagos.filter((x: any) => !t || x.tipo === t).reduce((a: number, x: any) => a + Number(x.valor), 0)
  const conta = (st: string) => d.p.filter((x: any) => x.status === st).length
  const atrasados = d.l.filter((x: any) => x.vence_em && x.vence_em < hojeISO())
  const kmAtual = (id: string) => d.o.find((x: any) => x.user_id === id)?.km
  const revisao = d.l.map((x: any) => ({ x, inf: d.i.find((y: any) => y.moto_id === x.moto_id), km: kmAtual(x.user_id) })).filter((r: any) => r.inf?.proxima_revisao_km && r.km >= r.inf.proxima_revisao_km - 150)
  const rot: any = { approved: 'Pago ✓', pending: 'Pendente', in_process: 'Em análise', rejected: 'Recusado' }
  const ver = async (path: string) => { const { data } = await sb.storage.from('docs').createSignedUrl(path, 120); if (data) window.open(data.signedUrl) }
  const K = ({ t, v, al, onClick }: any) => <div className={'kpi' + (al ? ' al' : '')} style={onClick ? { cursor: 'pointer' } : {}} onClick={onClick}><span className="mut">{t}</span><b>{v}</b></div>
  return (
    <div>
      <h3 className="t">Painel</h3>
      <div className="kpis">
        <K t="Cadastros pendentes" v={conta('pendente')} al={conta('pendente') > 0} onClick={() => go('admin')} />
        <K t="Locatários aprovados" v={conta('aprovado')} />
        <K t="Locações ativas" v={d.l.length} onClick={() => go('locacoes')} />
        <K t="Motos disponíveis" v={`${d.m.filter((x: any) => x.disponivel).length}/${d.m.length}`} onClick={() => go('frota')} />
        <K t="Caução recebida" v={brl(soma('caucao'))} />
        <K t="Semanas recebidas" v={brl(soma('semana'))} />
        <K t="Total recebido" v={brl(soma())} />
        <K t="Semana em atraso" v={atrasados.length} al={atrasados.length > 0} />
      </div>
      {atrasados.length > 0 && (
        <div className="box" style={{ maxWidth: 'none' }}>
          <h4>⚠️ Semana em atraso</h4>
          {atrasados.map((x: any) => <p key={x.id} className="mut">{nome(x.user_id)} — venceu em {dt(x.vence_em + 'T12:00:00')}{' '}
            {pes(x.user_id)?.celular && <a className="fbtn" target="_blank" rel="noreferrer" href={wa(pes(x.user_id).celular, `Olá ${nome(x.user_id)}! Aqui é da Localeo. Sua semana venceu em ${dt(x.vence_em + 'T12:00:00')}. Pague pelo app: ${location.origin}`)}>Cobrar no WhatsApp</a>}</p>)}
        </div>
      )}
      {revisao.length > 0 && (
        <div className="box" style={{ maxWidth: 'none' }}>
          <h4>🔧 Revisão chegando</h4>
          {revisao.map((r: any) => <p key={r.x.id} className="mut">{nome(r.x.user_id)} — {r.inf.placa}: {r.km} km (revisão em {r.inf.proxima_revisao_km} km)</p>)}
        </div>
      )}
      <div className="box" style={{ maxWidth: 'none' }}>
        <h4>Últimos pagamentos</h4>
        {!d.pg.length && <p className="mut">Nenhum pagamento ainda.</p>}
        {d.pg.slice(0, 8).map((x: any) => <p key={x.id} className="mut">{dt(x.created_at)} — {nome(x.user_id)} — {x.tipo === 'semana' ? 'Semana' : 'Caução'} {brl(x.valor)} — {rot[x.status] || x.status}</p>)}
      </div>
      <div className="box" style={{ maxWidth: 'none' }}>
        <h4>Últimas fotos de odômetro</h4>
        {!d.o.length && <p className="mut">Nenhuma foto enviada ainda.</p>}
        {d.o.slice(0, 8).map((x: any) => <p key={x.id} className="mut">{dt(x.created_at)} — {nome(x.user_id)} — {x.km} km <button className="sec" onClick={() => ver(x.foto_path)}>Ver foto</button></p>)}
      </div>
    </div>
  )
}

function Admin() {
  const [lista, setLista] = useState<any[]>([])
  const load = async () => setLista((await sb.from('perfis').select('*').order('created_at', { ascending: false })).data || [])
  useEffect(() => { load() }, [])
  const ver = async (path: string) => { const { data } = await sb.storage.from('docs').createSignedUrl(path, 120); if (data) window.open(data.signedUrl) }
  const decidir = async (uid: string, novo: string) => { await sb.rpc('decidir', { uid, novo }); load() }
  return (
    <div>
      <h3 className="t">Cadastros</h3>
      {lista.map(p => (
        <div key={p.user_id} className="box">
          <b>{p.nome}</b> — {p.cpf} — {p.celular}<br /><span className="mut">{p.endereco}</span><p>
            <button className="sec" onClick={() => ver(p.cnh_path)}>Ver CNH</button> <button className="sec" onClick={() => ver(p.comprovante_path)}>Ver comprovante</button>{p.contrato_assinatura_path && <> <button className="sec" onClick={() => ver(p.contrato_assinatura_path)}>Ver assinatura do contrato</button></>}</p>
          <p>🤖 IA: <b>{p.ia_parecer?.recomendacao || '—'}</b> (score {p.ia_parecer?.score ?? '?'})<br />
            {(p.ia_parecer?.alertas || []).map((a: string, i: number) => <span key={i} className="mut">⚠️ {a}<br /></span>)}</p>
          <p>Status: <span className="tag">{p.status}</span></p>
          <button onClick={() => decidir(p.user_id, 'aprovado')}>✅ Aprovar</button> <button className="on" onClick={() => decidir(p.user_id, 'rejeitado')}>❌ Rejeitar</button>
          {p.status !== 'pendente' && p.celular && <> <a className="fbtn" target="_blank" rel="noreferrer" href={wa(p.celular, p.status === 'aprovado' ? `Olá ${p.nome}! Seu cadastro na Localeo foi APROVADO ✅. Próximos passos: pagar a caução e assinar o contrato no app: ${location.origin}` : `Olá ${p.nome}! Seu cadastro na Localeo não foi aprovado desta vez. Fale com a gente por aqui para ajustar.`)}>Avisar no WhatsApp</a></>}
        </div>
      ))}
    </div>
  )
}

function Rodape() {
  return (
    <>
      <div className="wrap">
        <footer className="foot">
          <b style={{ color: '#FFD400' }}>Fale com a gente</b>
          <p className="mut">WhatsApp: <a href="https://wa.me/5531983733004" target="_blank" rel="noreferrer">(31) 98373-3004</a></p>
          <p className="mut">E-mail: <a href="mailto:localeo@outlook.com">localeo@outlook.com</a></p>
          <Legal />
          <p className="mut">© Localeo · Aluguel de Motos</p>
        </footer>
      </div>
      <a className="wpp" href="https://wa.me/5531983733004?text=Ol%C3%A1!%20Quero%20alugar%20a%20Honda%20POP%20110i" target="_blank" rel="noreferrer">💬 WhatsApp</a>
    </>
  )
}

export default function App() {
  const [uid, setUid] = useState<string | null>(null), [perfil, setPerfil] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false), [loc, setLoc] = useState<any>(null), [aba, setAba] = useState(location.pathname === '/admin' ? 'painel' : 'inicio')
  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setUid(data.session?.user.id || null))
    sb.auth.onAuthStateChange((_e, s) => setUid(s?.user.id || null))
  }, [])
  const reload = async () => {
    if (!uid) return
    setPerfil((await sb.from('perfis').select('*').eq('user_id', uid).maybeSingle()).data)
    setIsAdmin(!!(await sb.rpc('is_admin')).data)
    setLoc((await sb.from('locacoes').select('*').eq('user_id', uid).eq('status', 'ativa').maybeSingle()).data)
  }
  useEffect(() => { reload() }, [uid])
  useEffect(() => { if (isAdmin) setAba(a => a === 'inicio' ? 'painel' : a) }, [isAdmin])
  const tela = !uid ? <Login /> : (() => {
    const aprovado = perfil?.status === 'aprovado'
    const Tab = ({ id, children }: any) => <button className={aba === id ? '' : 'sec'} onClick={() => setAba(id)}>{children}</button>
    return (
      <div className="wrap">
        <Hero />
        <div className="bar">
          <Tab id="inicio">Início</Tab>
          {!isAdmin && <Tab id="cadastro">Cadastro</Tab>}
          {!isAdmin && <Tab id="caucao">Caução</Tab>}
          {!isAdmin && <Tab id="contrato">Contrato</Tab>}
          {!isAdmin && <Tab id="vistoria">Vistoria</Tab>}
          {!isAdmin && <Tab id="semana">Pagar semana</Tab>}
          {aprovado && <Tab id="odometro">Odômetro</Tab>}
          {isAdmin && <Tab id="painel">Painel</Tab>}
          {isAdmin && <Tab id="locacoes">Locações</Tab>}
          {isAdmin && <Tab id="frota">Frota</Tab>}
          {isAdmin && <Tab id="admin">Cadastros</Tab>}
          <button className="sec" onClick={() => sb.auth.signOut()}>Sair</button>
        </div>
        {loc && dias(loc.vence_em) < 0 && <div className="box" style={{ borderColor: '#ff3b30', maxWidth: 'none' }}>⚠️ Sua semana está em atraso há {-dias(loc.vence_em)} dia(s). Pague na aba Pagar semana.</div>}
        {loc && !loc.aceite_vistoria_em && <div className="box" style={{ borderColor: '#FFD400', maxWidth: 'none' }}>📝 Assine a vistoria da moto na aba Vistoria.</div>}
        {aba === 'inicio' && <><Vitrine /><Passos /></>}
        {aba === 'cadastro' && <Cadastro uid={uid} perfil={perfil} reload={reload} />}
        {aba === 'caucao' && <Pagamento uid={uid} perfil={perfil} />}
        {aba === 'contrato' && <Contrato uid={uid} perfil={perfil} reload={reload} />}
        {aba === 'vistoria' && <Vistoria perfil={perfil} loc={loc} reload={reload} />}
        {aba === 'semana' && <PagarSemana uid={uid} perfil={perfil} loc={loc} />}
        {aba === 'locacoes' && isAdmin && <Locacoes uid={uid} />}
        {aba === 'odometro' && aprovado && <Odometro uid={uid} />}
        {aba === 'painel' && (isAdmin ? <Painel go={setAba} /> : <div className="box"><p>Área restrita ao administrador.</p></div>)}
        {aba === 'frota' && isAdmin && <Frota />}
        {aba === 'admin' && isAdmin && <Admin />}
      </div>
    )
  })()
  return <><style>{css}</style>{tela}<Rodape /></>
}
