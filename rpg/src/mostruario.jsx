// Entrada da prévia portátil, excluída do build do site.
import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Cabecalho } from './App.jsx'
import Inicio from './Inicio.jsx'
import { Escolher } from './Papel.jsx'
import { Oficinas, Tokens } from './oficinas/Oficinas.jsx'
import Secoes from './oficinas/Secoes.jsx'
import Biblioteca from './oficinas/Biblioteca.jsx'
import Perfil from './oficinas/Perfil.jsx'
import Jogador from './Jogador.jsx'
import Mesa from './mesa/Mesa.jsx'
import { local } from './mesa/exemplo.js'
const chave = 'mesa-demonstracao-v2'
let banco = {
  seq: 1,
  eu: { id: 'previa', nome: 'Viajante', perfil: {} },
  salas: [],
  sistemas: [],
  secoes: [],
  tokens: [],
  personagens: [],
}
try {
  const salvo = JSON.parse(localStorage.getItem(chave))
  if (salvo?.eu) banco = salvo
} catch {}
function registrar() {
  try {
    localStorage.setItem(chave, JSON.stringify(banco))
  } catch {
    document.querySelector('.faixa-local').textContent =
      'Prévia sem armazenamento disponível. As mudanças duram até fechar a página.'
  }
}
async function api(url, d, metodo = d ? 'POST' : 'GET') {
  const [, tipo, id, acao] = url.split('/')
  if (tipo === 'perfil' && id === 'resumo')
    return Object.fromEntries(
      ['personagens', 'sistemas', 'tokens', 'salas'].map((k) => [k, banco[k].length]),
    )
  if (tipo === 'perfil') {
    const { nome, ...perfil } = d
    banco.eu = { ...banco.eu, nome, perfil }
    registrar()
    return banco.eu
  }
  if (tipo === 'sair') return {}
  const lista = banco[tipo]
  const v = id && lista.find((x) => x.id === Number(id))
  if (metodo === 'GET') return structuredClone(id ? v : lista)
  if (metodo === 'POST') {
    const novo = { id: ++banco.seq, versao: 0, ...d }
    if (tipo === 'sistemas') novo.dados = {}
    if (tipo === 'personagens') novo.dados = { ...d }
    lista.unshift(novo)
    registrar()
    return structuredClone(novo)
  }
  if (metodo === 'DELETE') {
    banco[tipo] = lista.filter((x) => x !== v)
    registrar()
    return { id: v.id }
  }
  if (tipo === 'personagens') {
    if (acao === 'inventario')
      v.dados.inventario = [...v.dados.inventario.filter((_, k) => d.manter.includes(k)), ...d.novos]
    else v.dados.historia = d.historia
  } else Object.assign(v, d, { versao: v.versao + 1 })
  registrar()
  return structuredClone(v)
}
function AmostraMapa() {
  const [dados] = useState(() => local('previa'))
  return <Mesa inicial={dados} voltar api={api} />
}
function Mostruario() {
  const [eu, setEu] = useState(banco.eu),
    [rota, mudar] = useState(location.hash)
  useEffect(() => {
    const f = () => {
      mudar(location.hash)
      scrollTo(0, 0)
    }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('sem-animacao', !!eu?.perfil?.reduzir)
  }, [eu])
  const [, p = '', arg, sub] = rota.split('/')
  if (!eu)
    return (
      <div className="espera">
        <p>Você saiu da prévia local.</p>
        <button onClick={() => setEu(banco.eu)}>Retomar prévia</button>
      </div>
    )
  let tela
  if (!p) tela = <Inicio eu={eu} />
  else if (p === 'oficina' && arg === 'mapas') return <AmostraMapa />
  else if (p === 'oficina' && arg === 'tokens') tela = <Tokens api={api} />
  else if (p === 'oficina' && arg) tela = <Secoes api={api} itens={arg === 'itens'} escolhida={sub} />
  else if (p === 'oficina') tela = <Oficinas />
  else if (p === 'escolher')
    tela = (
      <Escolher>
        <p>Convites estão disponíveis no site conectado ao servidor.</p>
      </Escolher>
    )
  else if (p === 'jogador') tela = <Jogador api={api} />
  else if (p === 'perfil') tela = <Perfil api={api} eu={eu} setEu={setEu} />
  else if (p === 'sistemas') tela = <Biblioteca api={api} />
  else if (p === 'novidades')
    tela = (
      <>
        <h1>Novidades</h1>
        <section>
          <h2>Oficinas e perfil</h2>
          <p>Crie seções, itens e tokens, escreva as regras e personalize seu perfil.</p>
          <a href="#/oficina">Abrir oficinas</a>
        </section>
      </>
    )
  else
    tela = (
      <>
        <h1>{p === 'mestre' ? 'Painel do Mestre' : 'Minhas salas'}</h1>
        <section className="pilha">
          <p>
            Você está na prévia individual. As salas, os convites e o jogo em grupo precisam do servidor
            do projeto.
          </p>
          <div className="flexivel">
            <a className="botao ouro" href="#/oficina/mapas">
              Experimentar mapa
            </a>
            <a className="botao" href="#/sistemas">
              Editar sistemas
            </a>
          </div>
        </section>
      </>
    )
  return (
    <div className={'site pag-' + (p || 'home')}>
      <div
        className="faixa-local"
        style={{
          background: '#3b3021',
          textAlign: 'center',
          padding: '6px 12px',
          color: '#f3d89f',
          fontSize: '12px',
        }}
      >
        Prévia individual · Perfil de teste · Dados locais neste navegador
      </div>
      <Cabecalho key={'menu' + rota} eu={eu} pagina={p} />
      <main key={rota} className="entrar-anim">
        {tela}
      </main>
    </div>
  )
}
createRoot(document.getElementById('raiz')).render(<Mostruario />)
