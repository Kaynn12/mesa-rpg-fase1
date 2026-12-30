import { useEffect, useState } from 'react'
import {
  Layers,
  Plus,
  Trash2,
  Pencil,
  Check,
  Swords,
  FlaskConical,
  Shield,
  Package,
  KeyRound,
  BookOpen,
  ChevronRight,
} from 'lucide-react'
import { Modal } from '../UI.jsx'
import { Topo } from './Topo.jsx'
const tipos = {
  Geral: Package,
  Arma: Swords,
  Proteção: Shield,
  Consumível: FlaskConical,
  Chave: KeyRound,
  Documento: BookOpen,
}
const modelo = {
  nome: '',
  categoria: 'Geral',
  descricao: '',
  dado: 'd20',
  qtd: 1,
  durabilidade: '',
  dano: '',
}
function FormSecao({ inicial, salas, gravar, espera }) {
  const [v, set] = useState(inicial || { nome: '', notas: '', sala: null, itens: [] })
  return (
    <form
      className="pilha"
      onSubmit={(e) => {
        e.preventDefault()
        gravar(v)
      }}
    >
      <label>
        Nome da seção
        <input
          value={v.nome}
          onChange={(e) => set({ ...v, nome: e.target.value })}
          placeholder="Ex.: Sessão 03"
          required
          maxLength="60"
        />
      </label>
      <label>
        Sala vinculada
        <select
          value={v.sala ?? ''}
          onChange={(e) => set({ ...v, sala: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Sem vínculo</option>
          {salas.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
            </option>
          ))}
        </select>
      </label>
      <small>O vínculo organiza suas seções por sala. Os itens e as notas continuam na sua conta.</small>
      <label>
        Notas da sessão
        <textarea
          rows="5"
          value={v.notas}
          maxLength="3000"
          onChange={(e) => set({ ...v, notas: e.target.value })}
        />
      </label>
      <button className="ouro" disabled={espera || !v.nome.trim()}>
        <Check />
        {v.id ? 'Salvar seção' : 'Criar seção'}
      </button>
    </form>
  )
}
function FormItem({ inicial, secao, gravar, espera }) {
  const [v, set] = useState(inicial || modelo)
  const prop = (k) => ({ value: v[k], onChange: (e) => set({ ...v, [k]: e.target.value }) })
  return (
    <form
      className="pilha"
      onSubmit={(e) => {
        e.preventDefault()
        gravar(v)
      }}
    >
      <b className="chapeu">
        <Layers />
        {secao.nome}
      </b>
      <label>
        Nome do item
        <input required maxLength="40" {...prop('nome')} />
      </label>
      <div className="dupla">
        <label>
          Categoria
          <select {...prop('categoria')}>
            {Object.keys(tipos).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Quantidade
          <input type="number" min="1" max="999" required {...prop('qtd')} />
        </label>
      </div>
      <label>
        Descrição e efeitos
        <textarea rows="3" maxLength="600" {...prop('descricao')} />
      </label>
      <div className="dupla">
        <label>
          Durabilidade
          <input type="number" min="0" max="999" {...prop('durabilidade')} />
        </label>
        <label>
          Força (dano)
          <input type="number" min="0" max="999" {...prop('dano')} />
        </label>
      </div>
      <label>
        Dado de acerto
        <select {...prop('dado')}>
          {['d4', 'd6', 'd8', 'd10', 'd12', 'd20'].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <button className="ouro" disabled={espera || !v.nome.trim()}>
        <Check />
        Salvar item
      </button>
    </form>
  )
}
function Icone({ item }) {
  const I = Object.hasOwn(tipos, item.categoria) ? tipos[item.categoria] : Package
  return <I />
}
export default function Secoes({ api, itens, escolhida }) {
  const [lista, substituir] = useState([]),
    [salas, setSalas] = useState([]),
    [idx, escolher] = useState(Number(escolhida) || 0),
    [janela, abrir] = useState(null),
    [erro, alerta] = useState(''),
    [espera, bloquear] = useState(true),
    [busca, filtrar] = useState('')
  const s = lista.find((v) => v.id === idx) || lista[0]
  const sala = salas.find((v) => v.id === s?.sala)
  useEffect(() => {
    Promise.all([api('/secoes'), api('/salas')])
      .then(([a, b]) => {
        substituir(a)
        setSalas(b)
      })
      .catch((e) => alerta(e.message))
      .finally(() => bloquear(false))
  }, [])
  const trocar = (v) => {
    escolher(v.id)
    filtrar('')
  }
  async function gravar(d, remover = false) {
    bloquear(true)
    alerta('')
    try {
      const r = await api(
        '/secoes' + (d.id ? '/' + d.id : ''),
        remover ? { versao: d.versao } : d,
        remover ? 'DELETE' : d.id ? 'PUT' : 'POST',
      )
      if (remover) {
        substituir((l) => l.filter((v) => v.id !== d.id))
        escolher(0)
      } else {
        substituir((l) => (d.id ? l.map((v) => (v.id === r.id ? r : v)) : [r, ...l]))
        trocar(r)
      }
      abrir(null)
    } catch (e) {
      alerta(e.message)
    } finally {
      bloquear(false)
    }
  }
  function guardarItem(v) {
    const l = [...s.itens]
    if (janela.k == null) l.push(v)
    else l[janela.k] = v
    gravar({ ...s, itens: l })
  }
  const criar = () => {
    alerta('')
    abrir({ tipo: 'seção' })
  }
  const listaFiltrada = s?.itens
    .map((i, k) => ({ ...i, k }))
    .filter((i) => (i.nome + ' ' + i.categoria).toLowerCase().includes(busca.toLowerCase()))
  return (
    <>
      <Topo titulo={itens ? 'Oficina de itens' : 'Oficina de seções'}>
        <button className="borda" onClick={criar} disabled={espera}>
          <Plus />
          Nova seção
        </button>
      </Topo>
      <div className="bancada">
        <div className="painel-novo pilha">
          <h2>
            <Layers />
            Seções
          </h2>
          {lista.length === 0 && <small>{espera ? 'Carregando…' : 'Crie uma seção para começar.'}</small>}
          <div className="lista-livros">
            {lista.map((v) => (
              <button
                key={v.id}
                className="sala-link"
                aria-pressed={s.id === v.id}
                onClick={() => trocar(v)}
              >
                <div>
                  {v.nome}
                  <small>
                    {salas.find((x) => x.id === v.sala)?.nome || 'Pessoal'} · {v.itens.length}{' '}
                    {v.itens.length === 1 ? 'item' : 'itens'}
                  </small>
                </div>
                <ChevronRight />
              </button>
            ))}
          </div>
        </div>
        {s ? (
          <div className="painel-novo pilha">
            <div className="lado">
              <div>
                <div className="rotulo">{sala?.nome || 'Seção pessoal'}</div>
                <h2>{s.nome}</h2>
              </div>
              <div className="flexivel">
                <button
                  disabled={espera}
                  className="icone"
                  aria-label="Editar seção"
                  title="Editar seção"
                  onClick={() => abrir({ tipo: 'seção', valor: s })}
                >
                  <Pencil />
                </button>
                <button
                  disabled={espera}
                  aria-label="Excluir seção"
                  title="Excluir seção"
                  className="icone perigo"
                  onClick={() => {
                    if (
                      confirm('Excluir a seção “' + s.nome + '” e os ' + s.itens.length + ' itens dela?')
                    )
                      gravar(s, true)
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
            {!itens && (
              <>
                <div className="leitura notas">
                  {s.notas || 'Use o lápis para registrar as notas desta sessão.'}
                </div>
                <div className="flexivel">
                  <a className="botao ouro" href={'#/oficina/itens/' + s.id}>
                    <Package />
                    Abrir itens da seção
                  </a>
                  {sala && (
                    <a className="botao" href={'#/sala/' + sala.id}>
                      Entrar na sala
                    </a>
                  )}
                </div>
              </>
            )}
            {itens && (
              <div className="flexivel ferramentas-itens">
                <label>
                  <input
                    type="search"
                    aria-label="Buscar itens"
                    placeholder="Buscar item ou categoria"
                    value={busca}
                    onChange={(e) => filtrar(e.target.value)}
                  />
                </label>
                <button
                  className="ouro"
                  disabled={espera || s.itens.length >= 50}
                  onClick={() => abrir({ tipo: 'item' })}
                >
                  <Plus />
                  Novo item
                </button>
              </div>
            )}
            {itens && (
              <small>
                {s.itens.length}/50 itens · Na ficha, use “Trazer da oficina” para copiar um deles.
              </small>
            )}
            {listaFiltrada.length === 0 && (
              <div className="sem-itens">
                <Package />
                {busca ? 'Nada encontrado.' : 'Esta seção ainda não tem itens.'}
              </div>
            )}
            {listaFiltrada.map((i) => (
              <div key={i.k} className="registro-item">
                <div className="selo">
                  <Icone item={i} />
                </div>
                <div>
                  <b>{i.nome}</b>
                  <small>
                    {i.categoria} · {i.qtd} un.{i.dano !== '' ? ' · Dano ' + i.dano : ''}
                    {i.durabilidade !== '' ? ' · Durabilidade ' + i.durabilidade : ''} · {i.dado}
                  </small>
                  {i.descricao && <p>{i.descricao}</p>}
                </div>
                {itens && (
                  <div className="flexivel">
                    <button
                      disabled={espera}
                      className="icone"
                      title="Editar item"
                      aria-label={'Editar ' + i.nome}
                      onClick={() => abrir({ tipo: 'item', k: i.k, valor: s.itens[i.k] })}
                    >
                      <Pencil />
                    </button>
                    <button
                      disabled={espera}
                      className="icone perigo"
                      title="Excluir item"
                      aria-label={'Excluir ' + i.nome}
                      onClick={() => {
                        if (confirm('Excluir “' + i.nome + '” desta seção?'))
                          gravar({ ...s, itens: s.itens.filter((_, k) => k !== i.k) })
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="ilustracao-vazia sem-secao">
            <h2>{itens ? 'Itens por seção' : 'Organize as sessões'}</h2>
            <p>Dê um nome a cada seção para manter seus itens e anotações separados.</p>
            <button className="ouro" disabled={espera} onClick={criar}>
              Criar primeira seção
            </button>
          </div>
        )}
      </div>
      {erro && !janela && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      {janela && (
        <Modal
          titulo={(janela.valor ? 'Editar ' : janela.tipo === 'item' ? 'Novo ' : 'Nova ') + janela.tipo}
          fechar={() => {
            if (!espera) {
              abrir(null)
              alerta('')
            }
          }}
        >
          {janela.tipo === 'item' ? (
            <FormItem inicial={janela.valor} secao={s} gravar={guardarItem} espera={espera} />
          ) : (
            <FormSecao inicial={janela.valor} salas={salas} gravar={gravar} espera={espera} />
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
export function ImportarItem({ api, adicionar, cheio }) {
  const [lista, set] = useState(null),
    [id, trocar] = useState(0),
    [erro, falha] = useState('')
  const s = lista?.find((v) => v.id === id) || lista?.[0]
  return (
    <>
      <button
        type="button"
        disabled={cheio}
        onClick={async () => {
          try {
            set(await api('/secoes'))
            falha('')
          } catch (e) {
            falha(e.message)
          }
        }}
      >
        <Package />
        Trazer da oficina
      </button>
      {erro && <p className="erro">{erro}</p>}
      {lista && (
        <Modal titulo="Itens da oficina" fechar={() => set(null)}>
          <div className="pilha">
            {s && (
              <label>
                Seção
                <select value={s.id} onChange={(e) => trocar(+e.target.value)}>
                  {lista.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.nome}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {!s?.itens.length && <p>Não há itens aqui. Crie seus itens na oficina.</p>}
            {s?.itens.map((v, k) => (
              <button
                type="button"
                key={k}
                onClick={() => {
                  adicionar({ ...v, secao: s.nome })
                  set(null)
                }}
              >
                <Icone item={v} />
                {v.nome} × {v.qtd}
                <Plus />
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}
