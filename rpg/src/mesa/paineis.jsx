import { useEffect, useState } from 'react'
import {
  Trash2,
  Upload,
  Plus,
  Download,
  Pencil,
  Settings2,
  FileUp,
  Check,
  UserRound,
  Copy,
  Focus,
} from 'lucide-react'
import { base, cores, terrenos, uid, validarMapa, limitar } from '../../shared/mapa.js'
import { comprimir, retrato, paisagem, exportar } from './arte.js'

export function Paleta({ valor, mudar }) {
  return (
    <div className="paleta">
      {cores.map((c, k) => (
        <button
          type="button"
          key={c}
          aria-pressed={c === valor}
          aria-label={['Ouro', 'Turquesa', 'Violeta', 'Coral', 'Azul', 'Marfim'][k]}
          style={{ background: c }}
          onClick={() => mudar(c)}
        />
      ))}
      <input
        type="color"
        aria-label="Cor personalizada"
        value={valor}
        onChange={(e) => mudar(e.target.value)}
      />
    </div>
  )
}
function Envio({ aoLer, mini, children, carregando }) {
  const [erro, setErro] = useState(''),
    [aguarde, setAguarde] = useState(false)
  return (
    <>
      <label className="botao upload">
        <Upload />
        {aguarde ? 'Lendo imagem…' : children}
        <input
          type="file"
          disabled={aguarde}
          accept="image/jpeg,image/png,image/webp"
          onChange={async (e) => {
            const f = e.target.files[0]
            if (!f) return
            e.target.value = ''
            setErro('')
            setAguarde(true)
            carregando?.(true)
            try {
              aoLer(await comprimir(f, mini))
            } catch (x) {
              setErro(x.message)
            } finally {
              setAguarde(false)
              carregando?.(false)
            }
          }}
        />
      </label>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </>
  )
}
function livre(m) {
  for (let r = 0; r < Math.max(m.colunas, m.linhas); r++) {
    for (let a = -r; a <= r; a++)
      for (let b = -r; b <= r; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue
        const x = Math.floor(m.colunas / 2) + 0.5 + a,
          y = Math.floor(m.linhas / 2) + 0.5 + b
        if (
          x >= 1 &&
          y >= 1 &&
          x < m.colunas - 1 &&
          y < m.linhas - 1 &&
          !m.tokens.some((t) => Math.hypot(x - t.x, y - t.y) < t.tamanho / 2 + 1)
        )
          return { x, y }
      }
  }
  return { x: m.colunas / 2, y: m.linhas / 2 }
}
function DaFicha({ api, mudar, carregando }) {
  const [opcoes, setOpcoes] = useState([]),
    [erro, setErro] = useState(''),
    [aguarde, setAguarde] = useState(false)
  useEffect(() => {
    api('/personagens')
      .then(setOpcoes)
      .catch(() => setErro('Não foi possível buscar suas fichas.'))
  }, [api])
  if (erro) return <small>{erro}</small>
  if (!opcoes.length) return null
  async function escolher(e) {
    const p = opcoes.find((p) => p.id === Number(e.target.value))
    if (!p) return
    setAguarde(true)
    carregando(true)
    try {
      const dados = { nome: p.nome.slice(0, 30) }
      if (p.dados?.foto?.startsWith('data:image/png;base64,')) {
        const foto = await (await fetch(p.dados.foto)).blob()
        dados.retrato = (await comprimir(foto, true)).url
      }
      mudar(dados)
    } catch {
      setErro('Escolha outro retrato ou envie uma imagem.')
    } finally {
      setAguarde(false)
      carregando(false)
    }
  }
  return (
    <label>
      Usar nome e foto da ficha
      <select aria-label="Usar personagem" disabled={aguarde} defaultValue="" onChange={escolher}>
        <option value="">Escolha um personagem</option>
        {opcoes.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nome}
          </option>
        ))}
      </select>
    </label>
  )
}
function Modelos({ api, mudar }) {
  const [itens, set] = useState([])
  useEffect(() => {
    api('/tokens')
      .then(set)
      .catch(() => set([]))
  }, [api])
  if (!itens.length) return null
  return (
    <label>
      Modelo da oficina
      <select
        defaultValue=""
        onChange={(e) => {
          const v = itens.find((x) => x.id === Number(e.target.value))
          if (v) mudar(v.dados)
          e.target.value = ''
        }}
      >
        <option value="">Escolha um token salvo</option>
        {itens.map((v) => (
          <option key={v.id} value={v.id}>
            {v.dados.nome}
          </option>
        ))}
      </select>
    </label>
  )
}
export function TokenForm({ m, t, enviar, fechar, api, modelo, guardar, ocupado }) {
  const [lendo, carregar] = useState(false)
  const [token, set] = useState(
    modelo ||
      t || { nome: '', tamanho: 1.5, retrato: m.tokens.length % 6, cor: cores[m.tokens.length % 6] },
  )
  const mudar = (d) => set((v) => ({ ...v, ...d }))
  return (
    <form
      className="pilha"
      onSubmit={(e) => {
        e.preventDefault()
        if (!token.nome.trim()) return
        if (modelo) return guardar(token)
        const a = t
          ? { tipo: 'editar', id: t.id, dados: token }
          : { tipo: 'criar', token: { ...token, id: uid(), ...livre(m) } }
        if (enviar(a)) fechar()
      }}
    >
      {api && !modelo && <Modelos api={api} mudar={mudar} />}
      {api && !t && <DaFicha api={api} mudar={mudar} carregando={carregar} />}
      <div className="amostra">
        <img alt="Prévia do token" src={retrato(token.retrato)} style={{ '--aro': token.cor }} />
        <label>
          Nome do token
          <input
            required
            maxLength="30"
            value={token.nome}
            placeholder="Nome ou apelido"
            onChange={(e) => mudar({ nome: e.target.value })}
          />
        </label>
      </div>
      <div>
        <div className="rotulo">Personagem</div>
        <div className="rostos">
          {Array.from({ length: 6 }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={['Patrulheira', 'Guerreiro', 'Feiticeira', 'Mago', 'Dragão', 'Lobo'][i]}
              aria-pressed={token.retrato === i}
              onClick={() => mudar({ retrato: i })}
            >
              <img src={retrato(i)} alt="" />
            </button>
          ))}
        </div>
      </div>
      <Envio mini carregando={carregar} aoLer={({ url }) => mudar({ retrato: url })}>
        Enviar imagem ou PNG sem fundo
      </Envio>
      <div>
        <div className="rotulo">Cor de destaque</div>
        <Paleta valor={token.cor} mudar={(cor) => mudar({ cor })} />
      </div>
      <label>
        Tamanho · {token.tamanho.toLocaleString('pt-BR')} {token.tamanho === 1 ? 'casa' : 'casas'}
        <input
          type="range"
          min=".75"
          max="4"
          step=".05"
          value={token.tamanho}
          onChange={(e) => mudar({ tamanho: +e.target.value })}
        />
      </label>
      <div className="lado">
        {t && (
          <button
            type="button"
            className="perigo"
            onClick={() => {
              if (confirm('Remover ' + t.nome + ' deste mapa?') && enviar({ tipo: 'remover', id: t.id }))
                fechar()
            }}
          >
            <Trash2 />
            Remover
          </button>
        )}
        <button className="ouro" disabled={lendo || ocupado || !token.nome.trim()}>
          {t ? <Check /> : <Plus />}
          {modelo ? 'Salvar modelo' : t ? 'Salvar token' : 'Criar token'}
        </button>
      </div>
    </form>
  )
}
export function MapaForm({ m: entrada, novo, enviar, fechar }) {
  const [m] = useState(entrada)
  const [d, set] = useState(novo ? { ...base(), nome: '', fundo: 'papel' } : m)
  const mudar = (p) => set((v) => ({ ...v, ...p }))
  return (
    <form
      className="pilha"
      onSubmit={(e) => {
        e.preventDefault()
        if (
          novo &&
          !confirm(
            'Substituir o mapa e seus tokens para todos? Exporte a cena atual antes se quiser guardá-la.',
          )
        )
          return
        const a = novo ? { tipo: 'substituir', mapa: d } : { tipo: 'configurar' }
        if (!novo) for (const k of ['nome', 'fundo', 'grade']) if (d[k] !== m[k]) a[k] = d[k]
        if (enviar(a)) fechar()
      }}
    >
      <label>
        Nome do mapa
        <input
          required
          maxLength="52"
          placeholder="Dê um nome ao mapa"
          value={d.nome}
          onChange={(e) => mudar({ nome: e.target.value })}
        />
      </label>
      {novo ? (
        <div className="dupla">
          {['colunas', 'linhas'].map((k, i) => (
            <label key={k}>
              {i ? 'Linhas' : 'Colunas'}
              <input
                type="number"
                min="6"
                max="60"
                required
                value={d[k]}
                onChange={(e) => mudar({ [k]: e.target.value === '' ? '' : +e.target.value })}
              />
            </label>
          ))}
        </div>
      ) : (
        <small>
          {m.colunas} × {m.linhas} casas · As dimensões são definidas ao criar o mapa.
        </small>
      )}
      <div className="fundo-mini" style={{ ...paisagem(d.fundo), '--grade': d.grade / 100 }} />
      <div className="dupla">
        <label>
          Fundo
          <select
            value={typeof d.fundo === 'string' && d.fundo.startsWith('data:') ? 'arte' : d.fundo}
            onChange={(e) =>
              mudar({ fundo: /^\d+$/.test(e.target.value) ? +e.target.value : e.target.value })
            }
          >
            <option value="papel">Pergaminho</option>
            <option value="noite">Noite</option>
            <option value="ruinas">Ruínas</option>
            {terrenos.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
            {String(d.fundo).startsWith('data:') && <option value="arte">Minha imagem</option>}
          </select>
        </label>
        <Envio
          aoLer={({ url, proporcao }) =>
            mudar({
              fundo: url,
              ...(novo ? { linhas: limitar(Math.round((d.colunas || 24) / proporcao), 6, 60) } : {}),
            })
          }
        >
          Enviar imagem
        </Envio>
      </div>
      <label>
        Opacidade da grade · {d.grade}%
        <input
          type="range"
          min="0"
          max="80"
          step="1"
          value={d.grade}
          onChange={(e) => mudar({ grade: +e.target.value })}
        />
      </label>
      <small>
        {novo
          ? 'A nova cena substitui o mapa, os desenhos e os tokens atuais.'
          : 'O fundo se ajusta à grade e mantém os terrenos, desenhos e tokens.'}
      </small>
      <button className="ouro" disabled={!d.nome.trim()}>
        <Check />
        {novo ? 'Criar mapa' : 'Salvar alterações'}
      </button>
    </form>
  )
}
export function Arquivos({ m, abrir, enviar, informar }) {
  return (
    <div className="pilha">
      <div className="miniatura" style={paisagem(m.fundo)} />
      <div>
        <h3>{m.nome}</h3>
        <small>
          {m.colunas} × {m.linhas} casas · {m.tokens.length} tokens
        </small>
      </div>
      <button className="ouro" onClick={() => abrir('config')}>
        <Settings2 />
        Configurar mapa
      </button>
      <button onClick={() => abrir('novo')}>
        <Plus />
        Novo mapa
      </button>
      <hr />
      <div className="rotulo">Arquivo da cena</div>
      <div className="dupla">
        <button onClick={() => exportar(m)}>
          <Download />
          Exportar
        </button>
        <label className="botao upload">
          <FileUp />
          Importar
          <input
            aria-label="Importar arquivo"
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const f = e.target.files[0]
              if (!f) return
              e.target.value = ''
              try {
                if (f.size > 6e6) throw Error('Arquivo maior que 6 MB.')
                const mapa = validarMapa(JSON.parse(await f.text()))
                if (confirm('Abrir “' + mapa.nome + '” e substituir a cena atual para todos?'))
                  enviar({ tipo: 'substituir', mapa })
              } catch {
                informar('Escolha um mapa JSON válido exportado pela mesa (até 6 MB).')
              }
            }}
          />
        </label>
      </div>
      <small>
        Exporte para guardar esta cena com os tokens e desenhos. Para mudar só a imagem, use Configurar
        mapa.
      </small>
    </div>
  )
}
export function Lista({ m, editar, focar }) {
  return (
    <div className="lista-tokens">
      <div className="lado">
        <h2>
          Tokens <sup>{m.tokens.length}</sup>
        </h2>
        <button className="ouro" disabled={m.tokens.length >= 50} onClick={() => editar(null)}>
          <Plus />
          Novo token
        </button>
      </div>
      {!m.tokens.length && (
        <div className="vazio">
          <UserRound />
          <h3>Nenhum token</h3>
          <p>Escolha uma figura ou envie seu PNG sem fundo.</p>
        </div>
      )}
      {m.tokens.map((t) => (
        <div className="linha-token" key={t.id}>
          <button className="localizar" title={'Localizar ' + t.nome} onClick={() => focar(t)}>
            <img src={retrato(t.retrato)} style={{ '--aro': t.cor }} alt="" />
            <span>
              {t.nome}
              <small>
                {t.tamanho.toLocaleString('pt-BR')} {t.tamanho === 1 ? 'casa' : 'casas'}
              </small>
            </span>
            <Focus />
          </button>
          <button className="icone" aria-label={'Editar ' + t.nome} onClick={() => editar(t)}>
            <Pencil />
          </button>
        </div>
      ))}
    </div>
  )
}
export function Convites({ sala, gente, eu, api, informar }) {
  const link = location.origin + '/#/convite/' + sala.codigo
  const [msg, setMsg] = useState('')
  return (
    <div className="pilha">
      <div className="rotulo">Código de convite</div>
      <div className="codigo">{sala.codigo}</div>
      <input readOnly value={link} onFocus={(e) => e.target.select()} aria-label="Link da sala" />
      <button
        className="ouro"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link)
            setMsg('Link copiado.')
          } catch {
            setMsg('Selecione o link acima e copie.')
          }
        }}
      >
        <Copy />
        Copiar link
      </button>
      {msg && <small role="status">{msg}</small>}
      <hr />
      <div className="rotulo">Participantes · {gente.filter((p) => p.online).length} online</div>
      {gente.map((p) => (
        <div className="lado" key={p.id}>
          <div className="participante">
            <i className={p.online ? 'aceso' : ''} />
            <div>
              {p.nome}
              {p.id === eu.id ? ' (você)' : ''}
              <small>
                {p.id === sala.mestre ? 'Mestre' : p.personagem || 'Jogador'} ·{' '}
                {p.online ? 'presente' : 'ausente'}
              </small>
            </div>
          </div>
          {eu.id === sala.mestre && p.id !== eu.id && (
            <button
              className="icone perigo"
              aria-label={'Remover ' + p.nome}
              title="Remover da sala"
              onClick={() =>
                confirm('Remover ' + p.nome + ' da sala?') &&
                api('/salas/' + sala.id + '/membros/' + p.id, null, 'DELETE').catch((e) =>
                  setMsg(e.message),
                )
              }
            >
              <Trash2 />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
