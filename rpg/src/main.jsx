import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  BookOpen,
  Crown,
  DoorOpen,
  Plus,
  KeyRound,
  Menu,
  X,
  UserRound,
  Map,
  ScrollText,
  LogOut,
  Users,
  ArrowLeft,
} from 'lucide-react'
import './tema.css'
import './estilos.css'
import Inicio from './Inicio.jsx'
import Legal from './Legal.jsx'
import Jogador, { Selecionar } from './Jogador.jsx'
import { Escolher } from './Papel.jsx'
import { Marca, Ornamento } from './UI.jsx'
import Mesa from './mesa/Mesa.jsx'
import { local } from './mesa/exemplo.js'

async function api(url, corpo, method = corpo ? 'POST' : 'GET') {
  const r = await fetch('/api' + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: corpo && JSON.stringify(corpo),
  })
  const d = await r.json()
  if (!r.ok) throw new Error(d.erro)
  return d
}
const ir = (h) => {
  location.hash = h
}
function Formulario({ enviar, botao, children }) {
  const [erro, setErro] = useState(''),
    [espera, aguarde] = useState(false)
  return (
    <form
      className="pilha"
      onSubmit={async (e) => {
        e.preventDefault()
        const f = e.currentTarget
        setErro('')
        aguarde(true)
        try {
          await enviar(Object.fromEntries(new FormData(f)))
          f.reset()
        } catch (x) {
          setErro(x.message)
        } finally {
          aguarde(false)
        }
      }}
    >
      {children}
      <button className="ouro" disabled={espera}>
        {espera ? 'Aguarde…' : botao}
        <ArrowRight />
      </button>
      <p className="erro" role="alert">
        {erro}
      </p>
    </form>
  )
}
const Campo = ({ nome, rotulo, ...p }) => (
  <label>
    {rotulo}
    <input name={nome} required {...p} />
  </label>
)
const AVISOS = {
  'sem-config': 'Essa conexão ainda não foi configurada pelo dono do site.',
  falhou: 'Não foi possível conectar. Tente de novo.',
  'sem-email': 'A conta escolhida não tem e-mail verificado.',
  'use-senha': 'Esse e-mail já tem senha. Entre com e-mail e senha.',
}
function Login({ aoEntrar }) {
  const [novo, setNovo] = useState(false)
  return (
    <section className="login pilha">
      <Ornamento />
      <h1>{novo ? 'Criar conta' : 'Entrar'}</h1>
      <Formulario
        botao={novo ? 'Criar conta' : 'Entrar'}
        enviar={async (d) => aoEntrar(await api(novo ? '/cadastro' : '/login', d), novo)}
      >
        <Campo nome="email" rotulo="E-mail" type="email" autoComplete="email" />
        <Campo
          nome="senha"
          rotulo="Senha (mínimo 8 caracteres)"
          type="password"
          minLength="8"
          autoComplete={novo ? 'new-password' : 'current-password'}
        />
      </Formulario>
      <button className="alternar" onClick={() => setNovo(!novo)}>
        {novo ? 'Já tenho conta' : 'Quero me cadastrar'}
      </button>
      <p className="fraco">Ou conecte com</p>
      <div className="social dupla">
        <a href="/auth/google">Google</a>
        <a href="/auth/discord">Discord</a>
      </div>
      <p role="alert">{AVISOS[location.hash.split('/')[2]]}</p>
    </section>
  )
}
function ComCodigo() {
  return (
    <Formulario
      botao="Entrar na sala"
      enviar={async (d) => ir('#/sala/' + (await api('/salas/entrar', d)).id)}
    >
      <Campo nome="codigo" rotulo="Código de convite" placeholder="XXXXXXXX" maxLength="8" />
    </Formulario>
  )
}
function Salas({ mestre }) {
  const [salas, setSalas] = useState(),
    [sistemas, setSistemas] = useState([]),
    [erro, setErro] = useState('')
  useEffect(() => {
    Promise.all([api('/salas'), api('/sistemas')])
      .then(([a, b]) => {
        setSalas(a)
        setSistemas(b)
      })
      .catch((e) => setErro(e.message))
  }, [])
  return (
    <>
      <div className="chapeu">
        <Crown />
        {mestre ? 'Mestre' : 'Sessões'}
      </div>
      <div className="lado titulo-pagina">
        <h1>{mestre ? 'Painel do Mestre' : 'Minhas salas'}</h1>
        <a className="botao borda" href="#/oficina">
          <Map />
          Oficina de mapas
        </a>
      </div>
      <p className="erro" role="alert">
        {erro}
      </p>
      <div className="salas">
        <section className="minhas">
          <h2>
            <Users />
            {mestre ? 'Minhas salas' : 'Suas mesas'}
          </h2>
          {!salas && !erro && <p>Carregando…</p>}
          {salas?.map((s) => (
            <a className="sala-link" key={s.id} href={'#/sala/' + s.id}>
              <DoorOpen />
              <div>
                {s.nome}
                <small>{s.sistema}</small>
              </div>
              <ArrowRight />
            </a>
          ))}
          {salas?.length === 0 && (
            <div className="sem-sala">
              <img src="/grupo.jpg" alt="" />
              <p>Nenhuma sala ainda. Crie uma ou entre com um código.</p>
            </div>
          )}
        </section>
        <div className="pilha">
          <section>
            <h2>
              <Plus />
              Criar sala como Mestre
            </h2>
            <Formulario
              botao="Criar sala"
              enviar={async (d) => {
                const sistema = d.sistema || (await api('/sistemas', { nome: d.regra })).id
                ir('#/sala/' + (await api('/salas', { nome: d.nome, sistema })).id)
              }}
            >
              <Campo nome="nome" rotulo="Nome da sala" maxLength="60" />
              {sistemas.length ? (
                <label>
                  Sistema
                  <select name="sistema">
                    {sistemas.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nome}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <Campo nome="regra" rotulo="Nome do primeiro sistema" maxLength="60" />
              )}
              <a className="auxiliar" href="#/sistemas">
                Gerenciar sistemas
              </a>
            </Formulario>
          </section>
          <section>
            <h2>
              <KeyRound />
              Entrar com código
            </h2>
            <ComCodigo />
          </section>
        </div>
      </div>
      {mestre && (
        <a className="voltar-papel" href="#/escolher">
          <ArrowLeft />
          Voltar à escolha
        </a>
      )}
    </>
  )
}
const ABAS = ['Codex', 'Regras', 'Arquétipos', 'Campanha', 'Arquivo visual']
function Biblioteca() {
  const [lista, setLista] = useState([]),
    [aberto, setAberto] = useState(),
    [aba, setAba] = useState(ABAS[0]),
    [erro, setErro] = useState('')
  const carregar = () =>
    api('/sistemas')
      .then(setLista)
      .catch((e) => setErro(e.message))
  useEffect(() => {
    carregar()
  }, [])
  return (
    <>
      <div className="chapeu">
        <BookOpen />
        Acervo
      </div>
      <h1>Biblioteca de Sistemas</h1>
      <p className="erro" role="alert">
        {erro}
      </p>
      <div className="salas">
        <section>
          <h2>Seus sistemas</h2>
          {lista.length === 0 && <p>Cadastre um sistema para usá-lo nas suas salas.</p>}
          {lista.map((s) => (
            <button key={s.id} className="sala-link" onClick={() => setAberto(s)}>
              <ScrollText />
              {s.nome}
              <ArrowRight />
            </button>
          ))}
          {aberto && (
            <div className="abas">
              <h2>{aberto.nome}</h2>
              {ABAS.map((a) => (
                <button key={a} aria-pressed={a === aba} onClick={() => setAba(a)}>
                  {a}
                </button>
              ))}
              <p>{aba} está vazio. O editor desta aba está em desenvolvimento.</p>
            </div>
          )}
        </section>
        <section>
          <h2>Novo sistema</h2>
          <Formulario
            botao="Cadastrar sistema"
            enviar={async (d) => {
              await api('/sistemas', d)
              await carregar()
            }}
          >
            <Campo nome="nome" rotulo="Nome do sistema" maxLength="60" />
          </Formulario>
          <a className="voltar-papel" href="#/salas">
            Minhas salas <ArrowRight />
          </a>
        </section>
      </div>
    </>
  )
}
function Convite({ codigo }) {
  const [erro, setErro] = useState('')
  useEffect(() => {
    api('/salas/entrar', { codigo })
      .then((s) => ir('#/sala/' + s.id))
      .catch((e) => setErro(e.message))
  }, [codigo])
  return <p role="status">{erro || 'Entrando na sala…'}</p>
}
function Cabecalho({ eu, pagina }) {
  const [aberto, set] = useState(false)
  return (
    <header className="principal">
      <a href="#/" aria-label="Mesa RPG, início">
        <Marca />
      </a>
      <nav className={aberto ? 'visivel' : ''} aria-label="Principal">
        {[
          ['', 'Início'],
          ['salas', 'Minhas salas'],
          ['oficina', 'Mapas'],
          ['sistemas', 'Sistemas de jogo'],
          ['novidades', 'Novidades'],
        ].map(([k, t]) => (
          <a
            key={k}
            href={'#/' + k}
            aria-current={pagina === k ? 'page' : undefined}
            onClick={() => set(false)}
          >
            {t}
          </a>
        ))}
      </nav>
      <a className="botao borda" href={eu ? '#/perfil' : '#/login'}>
        <UserRound />
        {eu ? 'Perfil' : 'Entrar'}
      </a>
      <button
        className="icone menu"
        aria-label="Menu"
        aria-expanded={aberto}
        onClick={() => set(!aberto)}
      >
        {aberto ? <X /> : <Menu />}
      </button>
    </header>
  )
}
function App() {
  const [eu, setEu] = useState(),
    [rota, setRota] = useState(location.hash)
  useEffect(() => {
    const f = () => {
      setRota(location.hash)
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', f)
    api('/eu').then(setEu, () => setEu(null))
    return () => removeEventListener('hashchange', f)
  }, [])
  const [, pagina = '', arg] = rota.split('/')
  if (pagina === 'oficina') return <Oficina />
  if (eu === undefined)
    return (
      <div className="espera">
        <Marca />
        Carregando…
      </div>
    )
  let tela,
    p = pagina
  if (
    !eu &&
    [
      'login',
      'escolher',
      'mestre',
      'jogador',
      'selecionar',
      'perfil',
      'salas',
      'sala',
      'sistemas',
      'convite',
    ].includes(pagina)
  ) {
    p = 'login'
    tela = (
      <Login
        aoEntrar={(u) => {
          setEu(u)
          if (pagina === 'login') ir('#/escolher')
        }}
      />
    )
  } else if (pagina === 'privacidade' || pagina === 'termos') tela = <Legal key={pagina} tipo={pagina} />
  else if (pagina === 'escolher')
    tela = (
      <Escolher>
        <ComCodigo />
      </Escolher>
    )
  else if (pagina === 'selecionar') tela = <Selecionar api={api} id={arg} />
  else if (pagina === 'jogador') tela = <Jogador api={api} />
  else if (pagina === 'novidades')
    tela = (
      <>
        <h1>Novidades</h1>
        <section>
          <h2>
            <Map />
            Mapas compartilhados
          </h2>
          <p>
            Crie a cena na oficina e exporte o arquivo. Na sala, abra Mapa e escolha Importar. Todos podem
            pintar o terreno, criar tokens e movê-los ao vivo.
          </p>
          <a className="botao ouro" href="#/oficina">
            Abrir oficina <ArrowRight />
          </a>
        </section>
      </>
    )
  else if (pagina === 'perfil' && eu)
    tela = (
      <section className="login">
        <Ornamento />
        <h1>Perfil</h1>
        <p>{eu.nome}</p>
        <button
          onClick={() =>
            api('/sair', {}).then(() => {
              setEu(null)
              ir('#/')
            })
          }
        >
          <LogOut />
          Sair
        </button>
      </section>
    )
  else if (['mestre', 'salas', 'login'].includes(pagina)) tela = <Salas mestre={pagina === 'mestre'} />
  else if (pagina === 'sala') return <Mesa key={arg} id={arg} eu={eu} api={api} />
  else if (pagina === 'sistemas') tela = <Biblioteca />
  else if (pagina === 'convite') tela = <Convite codigo={arg} />
  else {
    p = ''
    tela = <Inicio eu={eu} />
  }
  return (
    <div className={'site pag-' + (p || 'home')}>
      <Cabecalho key={'menu' + rota} eu={eu} pagina={p} />
      <main key={rota} className="entrar-anim">
        {tela}
      </main>
      <footer className="rodape">
        <a href="#/privacidade">Política de Privacidade</a>
        <i>✦</i>
        <a href="#/termos">Termos de Serviço</a>
      </footer>
    </div>
  )
}
function Oficina() {
  const [inicio] = useState(local)
  return <Mesa inicial={inicio} voltar />
}
createRoot(document.getElementById('raiz')).render(<App />)
