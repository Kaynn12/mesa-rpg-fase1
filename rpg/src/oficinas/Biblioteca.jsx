import { useEffect, useState } from 'react'
import {
  BookOpen,
  Plus,
  Check,
  ScrollText,
  Trash2,
  ImagePlus,
  Eye,
  Pencil,
  BookMarked,
} from 'lucide-react'
import { comprimir } from '../mesa/arte.js'
const abas = {
  regras: 'Regras',
  codex: 'Codex',
  arquetipos: 'Arquétipos',
  campanha: 'Campanha',
  arquivo: 'Arquivo visual',
}
function Livro({ original, api, gravado, sujo }) {
  const [d, set] = useState(original),
    [aba, troca] = useState('regras'),
    [ler, modo] = useState(false),
    [espera, bloquear] = useState(false),
    [erro, alerta] = useState(''),
    [msg, dizer] = useState('')
  const artes = d.dados.artes || []
  function mudar(campos) {
    set((v) => ({ ...v, ...campos }))
    dizer('')
    sujo(true)
  }
  const conteudo = (campos) => mudar({ dados: { ...d.dados, ...campos } })
  async function salvar(e) {
    e.preventDefault()
    bloquear(true)
    alerta('')
    try {
      const r = await api('/sistemas/' + d.id, d, 'PUT')
      set(r)
      gravado(r)
      sujo(false)
      dizer('Alterações salvas.')
    } catch (e) {
      alerta(e.message)
    } finally {
      bloquear(false)
    }
  }
  async function arquivo(e) {
    const f = e.target.files[0]
    if (!f) return
    e.target.value = ''
    bloquear(true)
    alerta('')
    try {
      const { url } = await comprimir(f, true)
      conteudo({ artes: [...artes, { nome: f.name.slice(0, 80), src: url }] })
    } catch (e) {
      alerta(e.message)
    } finally {
      bloquear(false)
    }
  }
  return (
    <form className="livro painel-novo pilha" onSubmit={salvar}>
      <div className="lado">
        <label>
          Nome do sistema
          <input
            value={d.nome}
            required
            maxLength="60"
            disabled={espera}
            onChange={(e) => mudar({ nome: e.target.value })}
          />
        </label>
        <button type="button" title={ler ? 'Editar' : 'Prévia de leitura'} onClick={() => modo(!ler)}>
          {ler ? <Pencil /> : <Eye />}
          {ler ? 'Editar' : 'Ler'}
        </button>
      </div>
      <div className="abas-livro">
        {Object.entries(abas).map(([k, t]) => (
          <button type="button" key={k} aria-pressed={aba === k} onClick={() => troca(k)}>
            {t}
          </button>
        ))}
      </div>
      {ler ? (
        <div className="leitura" key={aba}>
          <h2>{abas[aba]}</h2>
          {d.dados[aba] || 'Nada escrito nesta aba.'}
        </div>
      ) : (
        <label>
          {abas[aba]}
          <textarea
            disabled={espera}
            rows="11"
            value={d.dados[aba] || ''}
            placeholder={'Escreva aqui. As quebras de linha serão mantidas.'}
            maxLength="30000"
            onChange={(e) => conteudo({ [aba]: e.target.value })}
          />
        </label>
      )}
      {aba === 'arquivo' && (
        <>
          <div className="galeria-livro">
            {artes.map((a, i) => (
              <div key={i}>
                <img src={a.src} alt={a.nome} />
                <small>{a.nome}</small>
                {!ler && (
                  <button
                    type="button"
                    aria-label={'Excluir ' + a.nome}
                    className="icone perigo"
                    onClick={() => conteudo({ artes: artes.filter((_, k) => k !== i) })}
                  >
                    <Trash2 />
                  </button>
                )}
              </div>
            ))}
          </div>
          {!ler && artes.length < 10 && (
            <label className="botao upload">
              <ImagePlus />
              Adicionar imagem
              <input
                disabled={espera}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={arquivo}
              />
            </label>
          )}
        </>
      )}
      {aba === 'regras' && (
        <label className="opcao">
          <input
            type="checkbox"
            checked={!!d.dados.publicar}
            disabled={espera}
            onChange={(e) => conteudo({ publicar: e.target.checked })}
          />
          Permitir que participantes das salas deste sistema leiam as regras
        </label>
      )}
      <small>Somente você pode editar este sistema. As outras abas ficam privadas.</small>
      <div className="lado">
        <div role="status" className={erro ? 'erro' : 'salvo'}>
          {erro || msg}
        </div>
        <button className="ouro" disabled={espera || !d.nome.trim()}>
          <Check />
          {espera ? 'Aguarde…' : 'Salvar sistema'}
        </button>
      </div>
    </form>
  )
}
export default function Biblioteca({ api }) {
  const [lista, setLista] = useState([]),
    [aberto, selecionar] = useState(null),
    [erro, setErro] = useState(''),
    [espera, bloquear] = useState(true),
    [sujo, marcar] = useState(false),
    [nome, setNome] = useState('')
  const validar = () => !sujo || confirm('Sair deste sistema sem salvar as alterações?')
  async function abrir(id) {
    if (!validar()) return
    bloquear(true)
    setErro('')
    try {
      selecionar(await api('/sistemas/' + id))
      marcar(false)
    } catch (e) {
      setErro(e.message)
    } finally {
      bloquear(false)
    }
  }
  useEffect(() => {
    api('/sistemas')
      .then((l) => {
        setLista(l)
        if (l.length) abrir(l[0].id)
        else bloquear(false)
      })
      .catch((e) => {
        setErro(e.message)
        bloquear(false)
      })
  }, [])
  useEffect(() => {
    if (!sujo) return
    const alertar = (e) => {
      e.preventDefault()
      e.returnValue = true
    }
    const navegar = (e) => {
      const a = e.target.closest('a[href]')
      if (a && a.hash !== location.hash && !validar()) e.preventDefault()
    }
    window.addEventListener('beforeunload', alertar)
    document.addEventListener('click', navegar, true)
    return () => {
      window.removeEventListener('beforeunload', alertar)
      document.removeEventListener('click', navegar, true)
    }
  }, [sujo])
  async function criar(e) {
    e.preventDefault()
    if (!validar()) return
    setErro('')
    bloquear(true)
    try {
      const s = await api('/sistemas', { nome })
      setLista((l) => [s, ...l])
      selecionar({ ...s, dados: {}, versao: 0 })
      marcar(false)
      setNome('')
    } catch (e) {
      setErro(e.message)
    } finally {
      bloquear(false)
    }
  }
  return (
    <>
      <div className="chapeu">
        <BookOpen />
        Acervo pessoal
      </div>
      <h1>Biblioteca de sistemas</h1>
      <div className="bancada">
        <div className="painel-novo pilha">
          <h2>
            <BookMarked />
            Meus sistemas
          </h2>
          <div className="lista-livros">
            {lista.map((s) => (
              <button
                className="sala-link"
                key={s.id}
                disabled={espera}
                onClick={() => abrir(s.id)}
                aria-pressed={aberto?.id === s.id}
              >
                <ScrollText />
                {s.nome}
              </button>
            ))}
          </div>
          <form className="pilha" onSubmit={criar}>
            <label>
              Novo sistema
              <input
                placeholder="Nome do sistema"
                aria-label="Nome do novo sistema"
                value={nome}
                required
                maxLength="60"
                onChange={(e) => setNome(e.target.value)}
              />
            </label>
            <button className="borda" disabled={espera || !nome.trim()}>
              <Plus />
              Cadastrar sistema
            </button>
          </form>
          {erro && (
            <p role="alert" className="erro">
              {erro}
            </p>
          )}
        </div>
        {aberto ? (
          <Livro
            key={aberto.id}
            original={aberto}
            api={api}
            gravado={(s) => {
              selecionar(s)
              setLista((l) => l.map((x) => (x.id === s.id ? { nome: s.nome, id: s.id } : x)))
            }}
            sujo={marcar}
          />
        ) : (
          <div className="ilustracao-vazia">
            <h2>{espera ? 'Carregando…' : 'Seu primeiro sistema'}</h2>
            <p>Cadastre um sistema para escrever regras, organizar a campanha e guardar as imagens.</p>
          </div>
        )}
      </div>
    </>
  )
}
