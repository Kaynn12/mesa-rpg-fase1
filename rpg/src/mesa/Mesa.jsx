import { useState, useEffect } from 'react'
import {
  ChevronLeft,
  Map,
  Users,
  UserRound,
  UserPlus,
  Download,
  BookOpen,
  ScrollText,
  Compass,
  HardDrive,
  MousePointer2,
  Brush,
  Magnet,
  MapPin,
  FileJson,
  PanelRightClose,
} from 'lucide-react'
import { useRede } from './rede.js'
import { Tabuleiro } from './Tabuleiro.jsx'
import { Arquivos, Lista, Convites, TokenForm, MapaForm } from './paineis.jsx'
import { Marca, Modal, Ornamento } from '../UI.jsx'
import { exportar } from './arte.js'
import './mesa.css'

function Regras({ api, id }) {
  const [texto, set] = useState('Carregando…')
  useEffect(() => {
    api('/salas/' + id + '/regras')
      .then((r) => set(r.regras || 'Não há regras disponíveis para leitura.'))
      .catch((e) => set(e.message))
  }, [api, id])
  return <div className="leitura">{texto}</div>
}
function Guia() {
  return (
    <div className="pilha guia">
      {[
        [
          MousePointer2,
          'Mover',
          'Arraste uma peça para movê-la. Toque para editar. Com o token em foco, as setas movem uma casa. Arraste o fundo com zoom para explorar.',
        ],
        [
          Brush,
          'Criar o cenário',
          'Em Mapa, comece um mapa novo ou troque o fundo. Escolha o pincel para pintar terrenos, o lápis para traçar rotas e a borracha para revelar o fundo. Toque de novo na ferramenta para mudar suas opções.',
        ],
        [
          Magnet,
          'Organizar',
          'O ímã encaixa tokens nas casas. O botão de grade muda a visibilidade para todos. O zoom e o ímã são só seus.',
        ],
        [
          MapPin,
          'Sinalizar',
          'Na sala online, selecione o marcador e toque no ponto que deseja mostrar aos amigos.',
        ],
        [
          FileJson,
          'Guardar e compartilhar',
          'Cada sala tem uma cena ativa. Exporte o mapa antes de trocá-lo. Use Importar para jogar a cena em outra sala.',
        ],
      ].map(([I, t, d]) => (
        <div key={t}>
          <I />
          <div>
            <b>{t}</b>
            <p>{d}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
export default function Mesa({ id, api, eu, inicial, voltar }) {
  const rede = useRede(id, api, inicial)
  const { sala, gente, estado, pendentes, erro, informar, aviso, enviar, dados, gesto, prever } = rede
  const [aba, setAba] = useState('tokens'),
    [janela, abrir] = useState(''),
    [token, setToken] = useState(null),
    [foco, focar] = useState(),
    [ampliado, setAmpliado] = useState(false),
    [recolhido, recolher] = useState(false)
  const demo = !!inicial,
    fechar = () => abrir('')
  const editar = (t) => {
    setToken(t)
    abrir('token')
  }
  useEffect(() => {
    const esc = (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        setAmpliado(false)
        recolher(true)
      }
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])
  useEffect(() => {
    fechar()
    focar(null)
  }, [dados?.cena])
  if (erro || !dados)
    return (
      <div className="espera">
        <Marca />
        <p role="status">{erro || estado}</p>
        <a href="#/salas">Voltar às salas</a>
      </div>
    )
  const m = dados.mapa
  const titulos = {
    token: token ? 'Editar token' : 'Novo token',
    config: 'Configurar mapa',
    novo: 'Novo mapa',
    grupo: 'Convidar e gerenciar',
    ajuda: 'Guia da mesa',
    regras: 'Regras do sistema',
  }
  return (
    <div className={'mesa' + (ampliado ? ' ampliada' : '') + (recolhido ? ' recolhida' : '')}>
      <div className="topo-mesa">
        {demo && !voltar ? (
          <Marca />
        ) : (
          <a
            href={demo ? '#/oficina' : '#/salas'}
            className="voltar"
            aria-label={demo ? 'Voltar às oficinas' : 'Voltar às salas'}
          >
            <ChevronLeft />
            <Marca />
          </a>
        )}
        <div className="sala-atual">
          <small>{demo ? 'Oficina' : 'Sistema · ' + sala.sistema}</small>
          <strong>{demo ? 'Criação de mapa' : sala.nome}</strong>
        </div>
        <div className="estado" role="status">
          {demo ? (
            <>
              <HardDrive />
              Prévia local
            </>
          ) : (
            <>
              <i className={estado === 'Ao vivo' ? 'aceso' : ''} />
              {pendentes ? 'Salvando…' : estado}
            </>
          )}
        </div>
        {!demo && (
          <button
            className="icone ajuda"
            title="Regras do sistema"
            aria-label="Regras do sistema"
            onClick={() => abrir('regras')}
          >
            <ScrollText />
          </button>
        )}
        <button
          className="icone ajuda"
          aria-label="Guia da mesa"
          title="Guia da mesa"
          onClick={() => abrir('ajuda')}
        >
          <BookOpen />
        </button>
        {demo ? (
          <button className="borda" onClick={() => exportar(m)}>
            <Download />
            Exportar
          </button>
        ) : (
          <>
            <button className="presenca" onClick={() => abrir('grupo')} aria-label="Participantes">
              <Users />
              {gente.filter((g) => g.online).length}
            </button>
            <button className="borda" onClick={() => abrir('grupo')}>
              <UserPlus />
              Convidar
            </button>
          </>
        )}
      </div>
      <Tabuleiro
        key={dados.cena}
        {...{ m, enviar, prever, gesto, editar, foco, ampliado, setAmpliado, informar }}
        ajustes={() => abrir('config')}
      />
      <aside>
        <nav aria-label="Editor">
          {[
            ['tokens', 'Tokens', UserRound],
            ['mapa', 'Mapa', Map],
          ].map(([k, n, I]) => (
            <button
              key={k}
              aria-pressed={k === aba && !recolhido}
              onClick={() => {
                setAba(k)
                recolher(false)
              }}
            >
              <I />
              {n}
            </button>
          ))}
          <button
            className="recolher"
            aria-label={recolhido ? 'Expandir painel' : 'Recolher painel'}
            onClick={() => recolher(!recolhido)}
          >
            <PanelRightClose />
          </button>
        </nav>
        <div className="conteudo-aba" key={aba}>
          {aba === 'tokens' ? (
            <Lista
              m={m}
              editar={editar}
              focar={(t) => {
                focar({ id: t.id })
                if (innerWidth <= 820) recolher(true)
              }}
            />
          ) : (
            <Arquivos {...{ m, abrir, enviar, informar }} />
          )}
        </div>
        <div className="dica">
          <Ornamento />
          <Compass />
          <p>
            {aba === 'tokens'
              ? 'Arraste um token pelo mapa ou toque nele para personalizar.'
              : 'Use o pincel para pintar terrenos e o lápis para desenhar caminhos.'}
          </p>
          <button onClick={() => abrir('ajuda')}>Guia da mesa</button>
        </div>
      </aside>
      {janela && (
        <Modal titulo={titulos[janela]} fechar={fechar}>
          {janela === 'regras' ? (
            <Regras api={api} id={id} />
          ) : janela === 'token' ? (
            <TokenForm {...{ m, enviar, fechar, api }} t={token} />
          ) : janela === 'ajuda' ? (
            <Guia />
          ) : janela === 'grupo' ? (
            <Convites {...{ sala, gente, eu, api, informar }} />
          ) : (
            <MapaForm {...{ m, enviar, fechar }} novo={janela === 'novo'} />
          )}
        </Modal>
      )}
      {aviso && (
        <div className="toast" role="status">
          {aviso}
        </div>
      )}
    </div>
  )
}
