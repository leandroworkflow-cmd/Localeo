import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)

const css = `
*{box-sizing:border-box}
body{margin:0;background:#0b0b0f;color:#f2f2f2;font-family:system-ui,sans-serif}
.wrap{max-width:980px;margin:0 auto;padding:16px}
.hero{text-align:center;padding:40px 16px;border-radius:18px;margin:12px 0 24px;background:linear-gradient(135deg,#ff6a00,#c1121f 70%,#1a1a22)}
.hero h1{margin:0 0 8px;font-size:34px}.hero p{margin:0;opacity:.9}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;align-items:center}
.t{text-align:center;margin:24px 0 16px}
.mut{color:#9a9aa6;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
.card{background:#16161d;border:1px solid #26262f;border-radius:16px;overflow:hidden}
.card img{width:100%;height:190px;object-fit:cover;display:block;background:#222}
.pad{padding:14px}
.price{color:#ff8a2b;font-size:22px;font-weight:700}.price small{font-size:13px;color:#9a9aa6;font-weight:400}
.box{background:#16161d;border:1px solid #26262f;border-radius:16px;padding:18px;margin:12px auto;max-width:480px}
input,textarea{display:block;width:100%;padding:12px;margin:8px 0;border-radius:10px;border:1px solid #33333f;background:#0f0f14;color:#fff;font-size:15px}
button,.fbtn{padding:11px 18px;border:0;border-radius:10px;background:#ff6a00;color:#fff;font-weight:600;cursor:pointer;font-size:14px;display:inline-block}
button.sec,.fbtn{background:#262631;border:1px solid #33333f}
button.on{background:#c1121f}
.tag{display:inline-block;padding:2px 10px;border-radius:99px;background:#262631;font-size:12px}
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
      <h2 className="t">🏍️ Motos disponíveis para alugar</h2>
      {!m.length && <p className="mut" style={{ textAlign: 'center' }}>Novos modelos em breve.</p>}
      <div className="grid">
        {m.map(x => (
          <div className="card" key={x.id}>
            {x.foto_url && <img src={x.foto_url} alt={x.modelo} />}
            <div className="pad">
              <b>{x.modelo}</b>
              <p className="mut">{x.descricao}</p>
              <div className="price">{brl(x.preco_semana)}<small> /semana</small></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Hero() {
  return <div className="hero"><h1>🏍️ Aluguel de Motos</h1><p>Cadastre-se, pague a caução e retire sua moto.</p></div>
}

function Login() {
  const [email, setEmail] = useState(''), [senha, setSenha] = useState('')
  const go = async (novo: boolean) => {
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
  useEffect(() => { sb.from('pagamentos').select('id').eq('user_id', uid).eq('status', 'approved').then(r => setPago(!!r.data?.length)) }, [])
  if (!perfil) return <div className="box"><p>Finalize o cadastro primeiro.</p></div>
  if (pago) return <div className="box"><p>✅ Caução de R$ 500 paga.</p></div>
  const pagar = async () => { const { url } = await api('pagar'); if (url) location.href = url; else alert('Erro ao gerar pagamento') }
  return (
    <div className="box">
      <h3>Caução: R$ 500,00</h3>
      <p className="mut">Pague com Pix, cartão de crédito ou débito.</p>
      <button onClick={pagar}>Pagar caução</button>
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
        <input placeholder="Modelo (ex: Honda CG 160)" value={f.modelo} onChange={e => setF({ ...f, modelo: e.target.value })} />
        <textarea placeholder="Descrição" value={f.descricao} onChange={e => setF({ ...f, descricao: e.target.value })} />
        <input placeholder="Preço por semana (ex: 250)" inputMode="decimal" value={f.preco_semana} onChange={e => setF({ ...f, preco_semana: e.target.value })} />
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

export default function App() {
  const [uid, setUid] = useState<string | null>(null), [perfil, setPerfil] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false), [aba, setAba] = useState('inicio')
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
          {aprovado && <Tab id="odometro">Odômetro</Tab>}
          {isAdmin && <Tab id="frota">Frota</Tab>}
          {isAdmin && <Tab id="admin">Cadastros</Tab>}
          <button className="sec" onClick={() => sb.auth.signOut()}>Sair</button>
        </div>
        {aba === 'inicio' && <Vitrine />}
        {aba === 'cadastro' && <Cadastro uid={uid} perfil={perfil} reload={reload} />}
        {aba === 'caucao' && <Pagamento uid={uid} perfil={perfil} />}
        {aba === 'odometro' && aprovado && <Odometro uid={uid} />}
        {aba === 'frota' && isAdmin && <Frota />}
        {aba === 'admin' && isAdmin && <Admin />}
      </div>
    )
  })()
  return <><style>{css}</style>{tela}</>
}
