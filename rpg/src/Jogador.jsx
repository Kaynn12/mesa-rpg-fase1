import { ImportarItem } from './oficinas/Secoes.jsx'
import { useEffect, useState } from 'react'
const ir = (h) => {
  location.hash = h
}
const BASE = ['Força', 'Fortitude', 'Agilidade', 'Intelecto', 'Vigor']

const Lixeira = () => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    aria-hidden="true"
  >
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
  </svg>
)
const ESPADA = { id: 0, nome: 'Espada', qtd: 1, durabilidade: 10, dano: 8, dado: 'd20' }

function Inventario({ itens, setItens, api }) {
  const mudar = (id, c, v) => setItens((l) => l.map((i) => (i.id === id ? { ...i, [c]: v } : i)))
  const numero = (i, c, rotulo) => (
    <label>
      {rotulo}
      <input
        type="number"
        min="0"
        max="999"
        disabled={i.fixo}
        value={i[c]}
        onChange={(e) => mudar(i.id, c, e.target.value)}
      />
    </label>
  )
  return (
    <fieldset className="inventario">
      <legend>Inventário</legend>
      {itens.length === 0 && <p className="fraco">Nenhum item. Use o botão abaixo.</p>}
      {itens.map((i) => (
        <div key={i.id} className="item">
          <div className="linha">
            <input
              className="item-nome"
              aria-label="Nome do item"
              placeholder="Nome do item"
              required
              maxLength="40"
              disabled={i.fixo}
              value={i.nome}
              onChange={(e) => mudar(i.id, 'nome', e.target.value)}
            />
            {numero(i, 'qtd', 'Qtd.')}
            <button
              type="button"
              className="lixo"
              aria-label={'Excluir ' + (i.nome || 'item')}
              onClick={() => setItens((l) => l.filter((x) => x.id !== i.id))}
            >
              <Lixeira />
            </button>
          </div>
          <details>
            <summary>Detalhes</summary>
            {i.secao && (
              <p className="origem">
                {i.secao} · {i.categoria}
                {i.descricao ? ' — ' + i.descricao : ''}
              </p>
            )}
            <div className="detalhes">
              {numero(i, 'durabilidade', 'Durabilidade')}
              {numero(i, 'dano', 'Força (dano)')}
              <label>
                Dado de acerto
                <select
                  disabled={i.fixo}
                  value={i.dado}
                  onChange={(e) => mudar(i.id, 'dado', e.target.value)}
                >
                  {['d4', 'd6', 'd8', 'd10', 'd12', 'd20'].map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
            </div>
          </details>
        </div>
      ))}
      <button
        type="button"
        disabled={itens.length >= 50}
        onClick={() =>
          setItens((l) => [
            ...l,
            {
              id: crypto.getRandomValues(new Uint32Array(2)).join('-'),
              nome: '',
              qtd: 1,
              durabilidade: '',
              dano: '',
              dado: 'd20',
            },
          ])
        }
      >
        + Adicionar item
      </button>
      <ImportarItem
        api={api}
        cheio={itens.length >= 50}
        adicionar={(i) =>
          setItens((l) => [...l, { ...i, id: crypto.getRandomValues(new Uint32Array(2)).join('-') }])
        }
      />
    </fieldset>
  )
}
async function reduzir(arquivo) {
  const img = await createImageBitmap(arquivo),
    e = Math.min(1, 700 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * e)
  c.height = Math.round(img.height * e)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}
function Ficha({ api, aoSalvar }) {
  const [foto, setFoto] = useState(''),
    [nome, setNome] = useState(''),
    [erro, setErro] = useState(''),
    [salvando, setSalvando] = useState(false)
  const [atributos, setAtributos] = useState(
    BASE.map((n, i) => ({ id: i, nome: n, valor: '', fixo: true })),
  )
  const [itens, setItens] = useState([ESPADA])
  const mudar = (id, campo, v) =>
    setAtributos((l) => l.map((a) => (a.id === id ? { ...a, [campo]: v } : a)))
  async function escolher(e) {
    const f = e.target.files[0]
    if (!f) return
    setErro('')
    try {
      setFoto(await reduzir(f))
    } catch {
      setErro('Não consegui abrir essa imagem.')
    }
  }
  async function salvar(e) {
    e.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      aoSalvar(
        await api('/personagens', {
          nome,
          foto,
          atributos: atributos.map(({ nome, valor }) => ({ nome, valor })),
          inventario: itens.map(({ id, ...i }) => i),
        }),
      )
    } catch (x) {
      setErro(x.message)
      setSalvando(false)
    }
  }
  return (
    <form className="ficha" onSubmit={salvar}>
      <div className="topo">
        <label className="foto">
          {foto ? (
            <img src={foto} alt="Seu personagem" />
          ) : (
            <span>
              Foto
              <br />
              <small>Toque para enviar um PNG sem fundo</small>
            </span>
          )}
          <input type="file" accept="image/png" onChange={escolher} />
        </label>
        <Inventario api={api} itens={itens} setItens={setItens} />
      </div>
      <label>
        Nome do personagem
        <br />
        <input value={nome} onChange={(e) => setNome(e.target.value)} required maxLength="60" />
      </label>
      <div className="atributos">
        {atributos.map((a) => (
          <div key={a.id} className="atributo">
            {a.fixo ? (
              <label htmlFor={'v' + a.id}>{a.nome}</label>
            ) : (
              <input
                className="novo"
                aria-label="Nome do atributo"
                placeholder="Atributo"
                required
                maxLength="30"
                value={a.nome}
                onChange={(e) => mudar(a.id, 'nome', e.target.value)}
              />
            )}
            <input
              id={'v' + a.id}
              className="valor"
              type="number"
              min="-999"
              max="999"
              aria-label={'Valor de ' + (a.nome || 'novo atributo')}
              value={a.valor}
              onChange={(e) => mudar(a.id, 'valor', e.target.value)}
            />
            {!a.fixo && (
              <button
                type="button"
                aria-label={'Remover ' + (a.nome || 'atributo')}
                onClick={() => setAtributos((l) => l.filter((x) => x.id !== a.id))}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled={atributos.length >= 30}
        onClick={() =>
          setAtributos((l) => [
            ...l,
            { id: crypto.getRandomValues(new Uint32Array(2)).join('-'), nome: '', valor: '' },
          ])
        }
      >
        + Adicionar mais atributos
      </button>
      <p className="fraco">Adicione atributos conforme as regras do seu Mestre.</p>
      <button disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar personagem'}</button>
      <p className="erro" role="alert">
        {erro}
      </p>
    </form>
  )
}
function Personagem({ p, api, atualizar, apagar }) {
  const [painel, setPainel] = useState(''),
    [historia, setHistoria] = useState(p.dados?.historia || ''),
    [itens, setItens] = useState([]),
    [aviso, setAviso] = useState('')
  const url = '/personagens/' + p.id,
    inv = p.dados?.inventario || []
  const tentar = async (f) => {
    setAviso('')
    try {
      await f()
    } catch (e) {
      setAviso(e.message)
    }
  }
  const abrir = (n) => {
    setAviso('')
    if (n === 'editar') setItens(inv.map((i, k) => ({ ...i, id: k, fixo: true })))
    setPainel(painel === n ? '' : n)
  }
  return (
    <article>
      <div className="resumo">
        {p.dados?.foto ? (
          <img src={p.dados.foto} alt="" />
        ) : (
          <span aria-hidden="true">{p.nome[0].toUpperCase()}</span>
        )}
        <div>
          <h3>{p.nome}</h3>
          {p.dados?.atributos?.map((a, k) => (
            <small key={k}>
              {a.nome}: {a.valor === '' ? '-' : a.valor}
            </small>
          ))}
        </div>
      </div>
      <div className="acoes">
        <button aria-expanded={painel === 'detalhes'} onClick={() => abrir('detalhes')}>
          Detalhes
        </button>
        <button className="ouro" onClick={() => ir('#/selecionar/' + p.id)}>
          Selecionar
        </button>
        <button aria-expanded={painel === 'editar'} onClick={() => abrir('editar')}>
          Editar
        </button>
        <button
          className="lixo"
          aria-label={'Apagar ' + p.nome}
          onClick={() =>
            confirm('Apagar ' + p.nome + ' para sempre?') &&
            tentar(async () => {
              await api(url, null, 'DELETE')
              apagar(p.id)
            })
          }
        >
          <Lixeira />
        </button>
      </div>
      {painel === 'detalhes' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            tentar(async () => {
              atualizar(await api(url, { historia }, 'PATCH'))
              setAviso('História salva.')
            })
          }}
        >
          <label>
            História do personagem
            <textarea
              rows="7"
              maxLength="5000"
              value={historia}
              onChange={(e) => setHistoria(e.target.value)}
            />
          </label>
          <button>Salvar história</button>
        </form>
      )}
      {painel === 'editar' && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            tentar(async () => {
              atualizar(
                await api(
                  url + '/inventario',
                  {
                    manter: itens.filter((i) => i.fixo).map((i) => i.id),
                    novos: itens.filter((i) => !i.fixo),
                  },
                  'PUT',
                ),
              )
              setPainel('')
            })
          }}
        >
          <Inventario api={api} itens={itens} setItens={setItens} />
          <button>Salvar inventário</button>
        </form>
      )}
      <p role="status">{aviso}</p>
    </article>
  )
}
function Comparar({ lista }) {
  const [aberto, setAberto] = useState(false),
    [ids, setIds] = useState([])
  const sel = lista.filter((p) => ids.includes(p.id)),
    nomes = [...new Set(sel.flatMap((p) => (p.dados?.atributos || []).map((a) => a.nome)))]
  return (
    <section>
      <button aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
        Comparar personagens
      </button>
      {aberto && (
        <>
          {lista.length < 2 ? (
            <p>Crie pelo menos dois personagens para comparar.</p>
          ) : (
            <p>Marque dois ou mais:</p>
          )}
          {lista.map((p) => (
            <label key={p.id}>
              <input
                type="checkbox"
                checked={ids.includes(p.id)}
                onChange={() =>
                  setIds((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))
                }
              />{' '}
              {p.nome}
            </label>
          ))}
          {sel.length > 1 && (
            <div className="rolagem">
              <table>
                <thead>
                  <tr>
                    <th>Estatística</th>
                    {sel.map((p) => (
                      <th key={p.id}>{p.nome}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nomes.map((n) => (
                    <tr key={n}>
                      <th>{n}</th>
                      {sel.map((p) => {
                        const v = p.dados?.atributos?.find((a) => a.nome === n)?.valor
                        return <td key={p.id}>{v === '' || v == null ? '-' : v}</td>
                      })}
                    </tr>
                  ))}
                  <tr>
                    <th>Inventário</th>
                    {sel.map((p) => (
                      <td key={p.id}>
                        {(p.dados?.inventario || [])
                          .map(
                            (i) =>
                              `${i.qtd}× ${i.nome} (dano ${i.dano === '' ? '-' : i.dano}, ${i.dado}, durab. ${i.durabilidade === '' ? '-' : i.durabilidade})`,
                          )
                          .join('; ') || '-'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  )
}
export function Selecionar({ api, id }) {
  const [p, setP] = useState(),
    [erro, setErro] = useState('')
  useEffect(() => {
    api('/personagens')
      .then((l) => setP(l.find((x) => x.id === Number(id)) || null))
      .catch((e) => setErro(e.message))
  }, [id])
  return (
    <>
      <div className="painel-fundo" aria-hidden="true" />
      <form
        className="sessao"
        onSubmit={async (e) => {
          e.preventDefault()
          setErro('')
          try {
            ir(
              '#/sala/' +
                (
                  await api('/salas/entrar', {
                    codigo: new FormData(e.currentTarget).get('codigo'),
                    personagem: p.id,
                  })
                ).id,
            )
          } catch (x) {
            setErro(x.message)
          }
        }}
      >
        <h1>{p ? p.nome : p === null ? 'Personagem não encontrado' : 'Carregando…'}</h1>
        <label>
          Código da sala
          <input name="codigo" required maxLength="8" />
        </label>
        <button disabled={!p}>Iniciar sessão</button>
        <p className="erro" role="alert">
          {erro}
        </p>
      </form>
    </>
  )
}
export default function Jogador({ api }) {
  const [lista, setLista] = useState(),
    [aberto, setAberto] = useState(false),
    [erro, setErro] = useState(''),
    [versao, setVersao] = useState(0)
  useEffect(() => {
    api('/personagens')
      .then(setLista)
      .catch((e) => setErro(e.message))
  }, [])
  return (
    <>
      <div className="painel-fundo" aria-hidden="true" />
      <h1>Painel do Jogador</h1>
      <button className="criar" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>
        <span aria-hidden="true">+</span>Criar seu personagem
      </button>
      <div className={aberto ? 'gaveta aberta' : 'gaveta'}>
        <div>
          <section>
            <Ficha
              key={versao}
              api={api}
              aoSalvar={(p) => {
                setLista((l) => [p, ...(l || [])])
                setAberto(false)
                setVersao((v) => v + 1)
              }}
            />
          </section>
        </div>
      </div>
      <p className="erro" role="alert">
        {erro}
      </p>
      <h2>Meus personagens</h2>
      {lista?.length === 0 && <p>Nenhum personagem ainda. Use o botão acima para criar o primeiro.</p>}
      <div className="personagens">
        {lista?.map((p) => (
          <Personagem
            key={p.id}
            p={p}
            api={api}
            atualizar={(n) => setLista((l) => l.map((x) => (x.id === n.id ? n : x)))}
            apagar={(i) => setLista((l) => l.filter((x) => x.id !== i))}
          />
        ))}
      </div>
      {lista && <Comparar lista={lista} />}
    </>
  )
}
