import { useEffect, useState } from 'react'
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
async function api(rota: string) {
  const { data } = await sb.auth.getSession()
  const r = await fetch(`/api/${rota}`, { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token}` } })
  return r.json()
}
const brl = (n: any) => 'R$ ' + Number(n).toFixed(2).replace('.', ',')
const FileBtn = ({ label, onFile, accept = 'image/*,application/pdf', capture }: any) => (
  <label className="fbtn">📎 {label}
    <input type="file" hidden accept={accept} capture={capture} onChange={e => e.target.files?.[0] && onFile(e.target.files[0])} />
  </label>
)

function Vitrine() {
  const [m, setM] = useState<any[]>([])
  useEffect(() => { sb.from('motos').select('*').eq('disponivel', true).order('created_at', { ascending: false }).then(r => setM(r.data || [])) }, [])
  return (
    <section>
      <h2 className="t">Moto disponível para alugar</h2>
      {!m.length && (
        <div className="grid"><div className="card">
          <img src="/pop110i.jpg" alt="Honda POP 110i" />
          <div className="pad"><span className="sel">MOTO DISPONÍVEL</span><br /><b>Honda POP 110i</b>
            <p className="mut">Econômica, prática e ideal para o dia a dia e entregas.</p>
            <div className="price">R$ 25,00<small> /dia</small></div>
            <p className="mut">R$ 175,00 por semana · Caução R$ 400,00</p></div>
        </div></div>
      )}
      <div className="grid">
        {m.map(x => (
          <div className="card" key={x.id}>
            {x.foto_url && <img src={x.foto_url} alt={x.modelo} />}
            <div className="pad">
              <b>{x.modelo}</b>
              <p className="mut">{x.descricao}</p>
              <div className="price">{brl(x.preco_semana / 7)}<small> /dia</small></div><p className="mut">{brl(x.preco_semana)} por semana · Caução R$ 400,00</p>
            </div>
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
  const p = [['Crie sua conta', 'Cadastro rápido com e-mail e senha.'], ['Envie seus documentos', 'CPF, celular, CNH e comprovante de endereço, 100% online.'], ['Pague a caução e retire', 'Caução de R$ 400 no Pix, crédito ou débito, e retire sua moto.'], ['Rode com liberdade', 'Envie a foto do odômetro toda semana.']]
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
  const [cnh, setCnh] = useState<File>(), [comp, setComp] = useState<File>(), [busy, setBusy] = useState(false)
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value })
  const salvar = async () => {
    if (!f.nome || !f.cpf || !f.celular || !f.endereco) return alert('Preencha todos os campos')
    if (!perfil?.cnh_path && !cnh) return alert('Envie a CNH')
    if (!perfil?.comprovante_path && !comp) return alert('Envie o comprovante de endereço')
    setBusy(true)
    try {
      const cnh_path = cnh ? await up('docs', nomeArq(uid, 'cnh', cnh), cnh) : perfil.cnh_path
      const comprovante_path = comp ? await up('docs', nomeArq(uid, 'comprovante', comp), comp) : perfil.comprovante_path
      const { error } = await sb.from('perfis').upsert({ user_id: uid, ...f, cnh_path, comprovante_path })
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

function PagarSemana({ uid, perfil }: any) {
  const [lista, setLista] = useState<any[]>([])
  useEffect(() => { sb.from('pagamentos').select('*').eq('user_id', uid).eq('tipo', 'semana').order('created_at', { ascending: false }).then(r => setLista(r.data || [])) }, [])
  if (perfil?.status !== 'aprovado') return <div className="box"><p>O pagamento semanal libera depois da aprovação do seu cadastro.</p></div>
  const pagar = async () => { const { url } = await api('pagar?tipo=semana'); if (url) location.href = url; else alert('Erro ao gerar pagamento') }
  const rot: any = { approved: 'Pago ✓', pending: 'Pendente', in_process: 'Em análise', rejected: 'Recusado' }
  return (
    <div className="box">
      <h3>Pagar semana</h3>
      <div className="price">R$ 175,00<small> /semana</small></div>
      <p className="mut">Pague com Pix, cartão de crédito ou débito.</p>
      <button onClick={pagar}>Pagar semana</button>
      {lista.length > 0 && <h4>Histórico</h4>}
      {lista.map(p => <p key={p.id} className="mut">{new Date(p.created_at).toLocaleDateString('pt-BR')} — {brl(p.valor)} — {rot[p.status] || p.status}</p>)}
    </div>
  )
}

function Frota() {
  const [lista, setLista] = useState<any[]>([])
  const [f, setF] = useState({ modelo: '', descricao: '', preco_semana: '' }), [foto, setFoto] = useState<File>(), [busy, setBusy] = useState(false)
  const load = async () => setLista((await sb.from('motos').select('*').order('created_at', { ascending: false })).data || [])
  useEffect(() => { load() }, [])
  const add = async () => {
    if (!f.modelo || !f.preco_semana || !foto) return alert('Informe modelo, preço e foto')
    setBusy(true)
    try {
      const p = await up('motos', `${Date.now()}-${foto.name.replace(/\s/g, '_')}`, foto)
      const foto_url = sb.storage.from('motos').getPublicUrl(p).data.publicUrl
      const { error } = await sb.from('motos').insert({ ...f, preco_semana: Number(f.preco_semana), foto_url })
      if (error) throw error
      setF({ modelo: '', descricao: '', preco_semana: '' }); setFoto(undefined); load()
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  const toggle = async (m: any) => { await sb.from('motos').update({ disponivel: !m.disponivel }).eq('id', m.id); load() }
  const del = async (m: any) => { if (confirm('Excluir esta moto?')) { await sb.from('motos').delete().eq('id', m.id); load() } }
  return (
    <div>
      <div className="box">
        <h3>Adicionar moto</h3>
        <input placeholder="Modelo (ex: Honda POP 110i)" value={f.modelo} onChange={e => setF({ ...f, modelo: e.target.value })} />
        <textarea placeholder="Descrição" value={f.descricao} onChange={e => setF({ ...f, descricao: e.target.value })} />
        <input placeholder="Preço por semana (ex: 175)" inputMode="decimal" value={f.preco_semana} onChange={e => setF({ ...f, preco_semana: e.target.value })} />
        <FileBtn label={foto ? foto.name : 'Foto da moto'} accept="image/*" onFile={setFoto} />
        <p><button disabled={busy} onClick={add}>{busy ? 'Salvando…' : 'Adicionar'}</button></p>
      </div>
      <div className="grid">
        {lista.map(m => (
          <div className="card" key={m.id}>
            {m.foto_url && <img src={m.foto_url} />}
            <div className="pad">
              <b>{m.modelo}</b> <span className="tag">{m.disponivel ? 'disponível' : 'indisponível'}</span>
              <div className="price">{brl(m.preco_semana)}</div>
              <button className="sec" onClick={() => toggle(m)}>{m.disponivel ? 'Marcar alugada' : 'Marcar disponível'}</button> <button className="on" onClick={() => del(m)}>Excluir</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Painel({ go }: any) {
  const [d, setD] = useState<any>(null)
  useEffect(() => {
    (async () => {
      const [p, pg, m, o] = await Promise.all([
        sb.from('perfis').select('user_id,nome,status,created_at'),
        sb.from('pagamentos').select('*').order('created_at', { ascending: false }),
        sb.from('motos').select('id,disponivel'),
        sb.from('odometros').select('*').order('created_at', { ascending: false }).limit(8),
      ])
      setD({ p: p.data || [], pg: pg.data || [], m: m.data || [], o: o.data || [] })
    })()
  }, [])
  if (!d) return <p className="mut" style={{ textAlign: 'center' }}>Carregando painel…</p>
  const nome = (id: string) => d.p.find((x: any) => x.user_id === id)?.nome || 'Sem nome'
  const pagos = d.pg.filter((x: any) => x.status === 'approved')
  const soma = (t?: string) => pagos.filter((x: any) => !t || x.tipo === t).reduce((a: number, x: any) => a + Number(x.valor), 0)
  const conta = (st: string) => d.p.filter((x: any) => x.status === st).length
  const ultima = (id: string) => pagos.filter((x: any) => x.user_id === id && x.tipo === 'semana').map((x: any) => +new Date(x.created_at)).sort((a: number, b: number) => b - a)[0]
  const limite = Date.now() - 7 * 864e5
  const atrasados = d.p.filter((x: any) => x.status === 'aprovado' && (ultima(x.user_id) ?? 0) < limite)
  const rot: any = { approved: 'Pago ✓', pending: 'Pendente', in_process: 'Em análise', rejected: 'Recusado' }
  const ver = async (path: string) => { const { data } = await sb.storage.from('docs').createSignedUrl(path, 120); if (data) window.open(data.signedUrl) }
  const K = ({ t, v, al, onClick }: any) => <div className={'kpi' + (al ? ' al' : '')} style={onClick ? { cursor: 'pointer' } : {}} onClick={onClick}><span className="mut">{t}</span><b>{v}</b></div>
  return (
    <div>
      <h3 className="t">Painel</h3>
      <div className="kpis">
        <K t="Cadastros pendentes" v={conta('pendente')} al={conta('pendente') > 0} onClick={() => go('admin')} />
        <K t="Locatários aprovados" v={conta('aprovado')} />
        <K t="Rejeitados" v={conta('rejeitado')} />
        <K t="Motos disponíveis" v={`${d.m.filter((x: any) => x.disponivel).length}/${d.m.length}`} onClick={() => go('frota')} />
        <K t="Caução recebida" v={brl(soma('caucao'))} />
        <K t="Semanas recebidas" v={brl(soma('semana'))} />
        <K t="Total recebido" v={brl(soma())} />
        <K t="Semana sem pagar" v={atrasados.length} al={atrasados.length > 0} />
      </div>
      {atrasados.length > 0 && (
        <div className="box" style={{ maxWidth: 'none' }}>
          <h4>⚠️ Sem pagamento da semana nos últimos 7 dias</h4>
          {atrasados.map((x: any) => <p key={x.user_id} className="mut">{x.nome || 'Sem nome'}</p>)}
        </div>
      )}
      <div className="box" style={{ maxWidth: 'none' }}>
        <h4>Últimos pagamentos</h4>
        {!d.pg.length && <p className="mut">Nenhum pagamento ainda.</p>}
        {d.pg.slice(0, 8).map((x: any) => <p key={x.id} className="mut">{new Date(x.created_at).toLocaleDateString('pt-BR')} — {nome(x.user_id)} — {x.tipo === 'semana' ? 'Semana' : 'Caução'} {brl(x.valor)} — {rot[x.status] || x.status}</p>)}
      </div>
      <div className="box" style={{ maxWidth: 'none' }}>
        <h4>Últimas fotos de odômetro</h4>
        {!d.o.length && <p className="mut">Nenhuma foto enviada ainda.</p>}
        {d.o.map((x: any) => <p key={x.id} className="mut">{new Date(x.created_at).toLocaleDateString('pt-BR')} — {nome(x.user_id)} — {x.km} km <button className="sec" onClick={() => ver(x.foto_path)}>Ver foto</button></p>)}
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
            <button className="sec" onClick={() => ver(p.cnh_path)}>Ver CNH</button> <button className="sec" onClick={() => ver(p.comprovante_path)}>Ver comprovante</button></p>
          <p>🤖 IA: <b>{p.ia_parecer?.recomendacao || '—'}</b> (score {p.ia_parecer?.score ?? '?'})<br />
            {(p.ia_parecer?.alertas || []).map((a: string, i: number) => <span key={i} className="mut">⚠️ {a}<br /></span>)}</p>
          <p>Status: <span className="tag">{p.status}</span></p>
          <button onClick={() => decidir(p.user_id, 'aprovado')}>✅ Aprovar</button> <button className="on" onClick={() => decidir(p.user_id, 'rejeitado')}>❌ Rejeitar</button>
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
          <p className="mut">© Localeo · Aluguel de Motos</p>
        </footer>
      </div>
      <a className="wpp" href="https://wa.me/5531983733004?text=Ol%C3%A1!%20Quero%20alugar%20a%20Honda%20POP%20110i" target="_blank" rel="noreferrer">💬 WhatsApp</a>
    </>
  )
}

export default function App() {
  const [uid, setUid] = useState<string | null>(null), [perfil, setPerfil] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false), [aba, setAba] = useState(location.pathname === '/admin' ? 'painel' : 'inicio')
  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setUid(data.session?.user.id || null))
    sb.auth.onAuthStateChange((_e, s) => setUid(s?.user.id || null))
  }, [])
  const reload = async () => {
    if (!uid) return
    setPerfil((await sb.from('perfis').select('*').eq('user_id', uid).maybeSingle()).data)
    setIsAdmin(!!(await sb.rpc('is_admin')).data)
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
          {!isAdmin && <Tab id="semana">Pagar semana</Tab>}
          {aprovado && <Tab id="odometro">Odômetro</Tab>}
          {isAdmin && <Tab id="painel">Painel</Tab>}
          {isAdmin && <Tab id="frota">Frota</Tab>}
          {isAdmin && <Tab id="admin">Cadastros</Tab>}
          <button className="sec" onClick={() => sb.auth.signOut()}>Sair</button>
        </div>
        {aba === 'inicio' && <><Vitrine /><Passos /></>}
        {aba === 'cadastro' && <Cadastro uid={uid} perfil={perfil} reload={reload} />}
        {aba === 'caucao' && <Pagamento uid={uid} perfil={perfil} />}
        {aba === 'semana' && <PagarSemana uid={uid} perfil={perfil} />}
        {aba === 'odometro' && aprovado && <Odometro uid={uid} />}
        {aba === 'painel' && (isAdmin ? <Painel go={setAba} /> : <div className="box"><p>Área restrita ao administrador.</p></div>)}
        {aba === 'frota' && isAdmin && <Frota />}
        {aba === 'admin' && isAdmin && <Admin />}
      </div>
    )
  })()
  return <><style>{css}</style>{tela}<Rodape /></>
}
