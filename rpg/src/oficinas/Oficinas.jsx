import { useState, useEffect } from 'react'
import {
  Map,
  Anvil,
  Layers,
  Shield,
  ArrowUpRight,
  Plus,
  Download,
  Pencil,
  Trash2,
  Sparkles,
} from 'lucide-react'
import { retrato } from '../mesa/arte.js'
import { TokenForm } from '../mesa/paineis.jsx'
import { Modal } from '../UI.jsx'
import { Topo } from './Topo.jsx'
import ruinas from '../mesa/ruinas.webp'

const links = [
  ['mapas', 'Mapas', Map, 'Crie cenários, pinte o terreno e prepare a próxima partida.', ruinas],
  [
    'itens',
    'Itens',
    Anvil,
    'Monte equipamentos e leve itens de cada seção para as fichas.',
    '/cenarios/forja.webp',
  ],
  [
    'secoes',
    'Seções',
    Layers,
    'Separe as sessões por nome, sala, notas e lista de itens.',
    '/cenarios/taverna.webp',
  ],
  [
    'tokens',
    'Tokens',
    Shield,
    'Personalize personagens de corpo inteiro e leve-os ao mapa.',
    '/cenarios/viagem.webp',
  ],
]
export function Oficinas() {
  return (
    <>
      <div className="chapeu">
        <Sparkles />
        Criação
      </div>
      <h1>Oficinas</h1>
      <nav className="centro-oficinas" aria-label="Oficinas">
        {links.map(([url, t, I, sub, img]) => (
          <a key={url} href={'#/oficina/' + url} className={'porta ' + url}>
            <img className="arte-porta" src={img} alt="" />
            {url === 'tokens' && (
              <div className="grupo-figuras">
                {[1, 0, 2].map((i) => (
                  <img key={i} src={retrato(i)} alt="" />
                ))}
              </div>
            )}
            <div>
              <I />
              <h2>
                {t}
                <ArrowUpRight />
              </h2>
              <p>{sub}</p>
            </div>
          </a>
        ))}
      </nav>
    </>
  )
}
const nomes = ['Patrulheira', 'Guerreiro', 'Feiticeira', 'Mago', 'Draconato', 'Lobo']
export function Tokens({ api }) {
  const [lista, set] = useState([]),
    [abrir, escolher] = useState(null),
    [erro, alerta] = useState(''),
    [ocupado, travar] = useState(false)
  useEffect(() => {
    api('/tokens')
      .then(set)
      .catch((e) => alerta(e.message))
  }, [])
  const nova = (v) => {
    alerta('')
    escolher(v)
  }
  async function gravar(dados, remover = false) {
    if (ocupado) return
    const id = abrir?.id
    alerta('')
    travar(true)
    try {
      const r = await api(
        '/tokens' + (id ? '/' + id : ''),
        { dados, versao: abrir?.versao },
        remover ? 'DELETE' : id ? 'PUT' : 'POST',
      )
      set((l) =>
        remover ? l.filter((v) => v.id !== id) : id ? l.map((v) => (v.id === id ? r : v)) : [r, ...l],
      )
      escolher(null)
    } catch (e) {
      alerta(e.message)
    } finally {
      travar(false)
    }
  }
  return (
    <>
      <Topo titulo="Oficina de tokens">
        <button className="ouro" onClick={() => nova({})}>
          <Plus />
          Criar token
        </button>
      </Topo>
      <div className="subtitulo-oficina">
        <h2>Meus tokens</h2>
        <p>
          Na sala, escolha <b>Novo token</b> e selecione um modelo salvo.
        </p>
      </div>
      {erro && !abrir && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      {lista.length > 0 ? (
        <div className="vitrine">
          {lista.map((v) => (
            <button
              key={v.id}
              className="figura"
              style={{ '--aura': v.dados.cor }}
              onClick={() => nova(v)}
            >
              <img src={retrato(v.dados.retrato)} alt="" />
              <b>
                {v.dados.nome}
                <Pencil />
              </b>
            </button>
          ))}
        </div>
      ) : (
        <div className="sem-modelos">Comece com uma figura da galeria ou envie um PNG sem fundo.</div>
      )}
      <div className="subtitulo-oficina">
        <h2>Galeria de personagens</h2>
        <p>Clique para personalizar ou baixe o PNG transparente.</p>
      </div>
      <div className="vitrine">
        {nomes.map((t, i) => (
          <div key={t} className="modelo">
            <button
              className="figura"
              onClick={() => nova({ dados: { nome: t, retrato: i, tamanho: 1.5, cor: '#edbd69' } })}
            >
              <img src={retrato(i)} alt="" />
              <b>
                {t}
                <Plus />
              </b>
            </button>
            <a
              href={retrato(i)}
              aria-label={'Baixar PNG de ' + t}
              title="Baixar PNG"
              download={t + '.png'}
            >
              <Download />
            </a>
          </div>
        ))}
      </div>
      {abrir && (
        <Modal
          titulo={abrir.id ? 'Editar modelo' : 'Criar modelo'}
          fechar={() => {
            if (!ocupado) nova(null)
          }}
        >
          <TokenForm
            api={api}
            modelo={abrir.dados || { nome: '', retrato: 0, cor: '#edbd69', tamanho: 1.5 }}
            guardar={gravar}
            ocupado={ocupado}
          />
          {abrir.id && (
            <button
              className="perigo excluir-modelo"
              disabled={ocupado}
              onClick={() =>
                confirm('Excluir este modelo da oficina? As peças no mapa serão mantidas.') &&
                gravar(undefined, true)
              }
            >
              <Trash2 />
              Excluir modelo
            </button>
          )}
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
        </Modal>
      )}
    </>
  )
}
