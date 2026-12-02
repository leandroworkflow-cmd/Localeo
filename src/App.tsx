import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const sb = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
const box: React.CSSProperties = { maxWidth: 480, margin: '0 auto', padding: 16, fontFamily: 'sans-serif' }
const inp: React.CSSProperties = { display: 'block', width: '100%', padding: 10, margin: '8px 0', boxSizing: 'border-box' }
const btn: React.CSSProperties = { padding: '10px 16px', margin: '4px 4px 4px 0', cursor: 'pointer' }

async function up(uid: string, pasta: string, f: File) {
  const path = `${uid}/${pasta}-${Date.now()}-${f.name.replace(/\s/g, '_')}`
  const { error } = await sb.storage.from('docs').upload(path, f)
  if (error) throw error
  return path
}
async function api(rota: string) {
  const { data } = await sb.auth.getSession()
  const r = await fetch(`/api/${rota}`, { method: 'POST', headers: { Authorization: `Bearer ${data.session?.access_token}` } })
  return r.json()
}
const FileBtn = ({ label, onFile, accept = 'image/*,application/pdf', capture }: any) => (
  <label style={{ ...btn, border: '1px solid #888', display: 'inline-block' }}>
    📎 {label}
    <input type="file" hidden accept={accept} capture={capture} onChange={e => e.target.files?.[0] && onFile(e.target.files[0])} />
  </label>
)

function Login() {
  const [email, setEmail] = useState(''), [senha, setSenha] = useState('')
  const go = async (novo: boolean) => {
    const { error } = novo ? await sb.auth.signUp({ email, password: senha }) : await sb.auth.signInWithPassword({ email, password: senha })
    if (error) alert(error.message)
  }
  return (
    <div style={box}>
      <h2>🏍️ Locação de Motos</h2>
      <input style={inp} placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
      <input style={inp} type="password" placeholder="Senha" value={senha} onChange={e => setSenha(e.target.value)} />
      <button style={btn} onClick={() => go(false)}>Entrar</button>
      <button style={btn} onClick={() => go(true)}>Criar conta</button>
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
      const cnh_path = cnh ? await up(uid, 'cnh', cnh) : perfil.cnh_path
      const comprovante_path = comp ? await up(uid, 'comprovante', comp) : perfil.comprovante_path
      const { error } = await sb.from('perfis').upsert({ user_id: uid, ...f, cnh_path, comprovante_path })
      if (error) throw error
      await api('analisar')
      await reload()
      alert('Cadastro enviado! Aguarde a aprovação.')
    } catch (e: any) { alert(e.message) }
    setBusy(false)
  }
  return (
    <div>
      <input style={inp} placeholder="Nome completo" value={f.nome} onChange={set('nome')} />
      <input style={inp} placeholder="CPF" inputMode="numeric" value={f.cpf} onChange={set('cpf')} />
      <input style={inp} placeholder="Celular com DDD" inputMode="tel" value={f.celular} onChange={set('celular')} />
      <p>CNH (foto ou PDF)</p>
      <FileBtn label={cnh ? cnh.name : perfil?.cnh_path ? 'CNH enviada ✓ (trocar)' : 'Enviar CNH'} onFile={setCnh} />
      <input style={inp} placeholder="Endereço completo" value={f.endereco} onChange={set('endereco')} />
      <FileBtn label={comp ? comp.name : perfil?.comprovante_path ? 'Comprovante enviado ✓ (trocar)' : 'Foto ou PDF do comprovante'} onFile={setComp} />
      <br /><button style={btn} disabled={busy} onClick={salvar}>{busy ? 'Enviando e analisando…' : 'Enviar cadastro'}</button>
      {perfil && <p>Status: <b>{perfil.status}</b></p>}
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
      const foto_path = await up(uid, 'odometro', file)
      const { error } = await sb.from('odometros').insert({ user_id: uid, foto_path, km: Number(km) })
      if (error) throw error
      setKm(''); load()
    } catch (e: any) { alert(e.message) }
  }
  return (
    <div>
      <h3>Foto semanal do odômetro</h3>
      <input style={inp} placeholder="Km atual" inputMode="numeric" value={km} onChange={e => setKm(e.target.value)} />
      <FileBtn label="Tirar foto do odômetro" accept="image/*" capture="environment" onFile={enviar} />
      {lista.map(o => <p key={o.id}>{new Date(o.created_at).toLocaleDateString('pt-BR')} — {o.km} km</p>)}
    </div>
  )
}

function Pagamento({ uid, perfil }: any) {
  const [pago, setPago] = useState(false)
  useEffect(() => { sb.from('pagamentos').select('id').eq('user_id', uid).eq('status', 'approved').then(r => setPago(!!r.data?.length)) }, [])
  if (!perfil) return <p>Finalize o cadastro primeiro.</p>
  if (pago) return <p>✅ Caução de R$ 500 paga.</p>
  const pagar = async () => { const { url } = await api('pagar'); if (url) location.href = url; else alert('Erro ao gerar pagamento') }
  return (
    <div>
      <h3>Caução: R$ 500,00</h3>
      <p>Pix, cartão de crédito ou débito.</p>
      <button style={btn} onClick={pagar}>Pagar caução</button>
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
      <h3>Cadastros</h3>
      {lista.map(p => (
        <div key={p.user_id} style={{ border: '1px solid #ccc', padding: 10, margin: '8px 0' }}>
          <b>{p.nome}</b> — {p.cpf} — {p.celular}<br />{p.endereco}<br />
          <button style={btn} onClick={() => ver(p.cnh_path)}>Ver CNH</button>
          <button style={btn} onClick={() => ver(p.comprovante_path)}>Ver comprovante</button>
          <p>🤖 IA: <b>{p.ia_parecer?.recomendacao || '—'}</b> (score {p.ia_parecer?.score ?? '?'})<br />
            {(p.ia_parecer?.alertas || []).map((a: string, i: number) => <span key={i}>⚠️ {a}<br /></span>)}</p>
          <p>Status: <b>{p.status}</b></p>
          <button style={btn} onClick={() => decidir(p.user_id, 'aprovado')}>✅ Aprovar</button>
          <button style={btn} onClick={() => decidir(p.user_id, 'rejeitado')}>❌ Rejeitar</button>
        </div>
      ))}
    </div>
  )
}

export default function App() {
  const [uid, setUid] = useState<string | null>(null), [perfil, setPerfil] = useState<any>(null), [aba, setAba] = useState('cadastro')
  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setUid(data.session?.user.id || null))
    sb.auth.onAuthStateChange((_e, s) => setUid(s?.user.id || null))
  }, [])
  const reload = async () => { if (uid) setPerfil((await sb.from('perfis').select('*').eq('user_id', uid).maybeSingle()).data) }
  useEffect(() => { reload() }, [uid])
  if (!uid) return <Login />
  const aprovado = perfil?.status === 'aprovado'
  return (
    <div style={box}>
      <h2>🏍️ Locação de Motos</h2>
      <button style={btn} onClick={() => setAba('cadastro')}>Cadastro</button>
      <button style={btn} onClick={() => setAba('pagamento')}>Caução</button>
      {aprovado && <button style={btn} onClick={() => setAba('odometro')}>Odômetro</button>}
      {perfil?.is_admin && <button style={btn} onClick={() => setAba('admin')}>Admin</button>}
      <button style={btn} onClick={() => sb.auth.signOut()}>Sair</button>
      {aba === 'cadastro' && <Cadastro uid={uid} perfil={perfil} reload={reload} />}
      {aba === 'pagamento' && <Pagamento uid={uid} perfil={perfil} />}
      {aba === 'odometro' && aprovado && <Odometro uid={uid} />}
      {aba === 'admin' && perfil?.is_admin && <Admin />}
    </div>
  )
}
