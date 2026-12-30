import { useEffect, useState } from 'react'
import {
  LogOut,
  ArrowUpRight,
  BookOpen,
  Users,
  Shield,
  Contact,
  Check,
  Camera,
  Pencil,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { comprimir } from '../mesa/arte.js'
const capas = {
  torre: 'Torre',
  viagem: 'Montanhas',
  acervo: 'Biblioteca',
  taverna: 'Taverna',
  forja: 'Forja',
}
const atalhos = [
  ['jogador', 'personagens', 'Personagens', Shield],
  ['salas', 'salas', 'Salas', Users],
  ['oficina/tokens', 'tokens', 'Tokens', Contact],
  ['sistemas', 'sistemas', 'Sistemas', BookOpen],
]
function ficha(eu) {
  return {
    capa: 'viagem',
    avatar: '',
    titulo: '',
    bio: '',
    papel: 'Mestre e jogador',
    reduzir: false,
    ...eu.perfil,
    nome: eu.nome,
  }
}
export default function Perfil({ eu, api, setEu }) {
  const [v, set] = useState(() => ficha(eu)),
    [editar, abrir] = useState(false),
    [resumo, total] = useState({}),
    [erro, avisar] = useState(''),
    [msg, informar] = useState(''),
    [ocupado, bloquear] = useState(false)
  const mudar = (d) => set((o) => ({ ...o, ...d }))
  useEffect(() => {
    api('/perfil/resumo')
      .then(total)
      .catch((e) => avisar(e.message))
  }, [api])
  async function enviar(e) {
    e.preventDefault()
    avisar('')
    bloquear(true)
    try {
      const u = await api('/perfil', v, 'PUT')
      setEu(u)
      set(ficha(u))
      abrir(false)
      informar('Perfil salvo.')
    } catch (e) {
      avisar(e.message)
    } finally {
      bloquear(false)
    }
  }
  async function foto(e) {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    bloquear(true)
    avisar('')
    try {
      mudar({ avatar: (await comprimir(f, true)).url })
    } catch (x) {
      avisar(x.message)
    } finally {
      bloquear(false)
    }
  }
  return (
    <div className="perfil-novo">
      <div className="chapeu">
        <Sparkles />
        Minha conta
      </div>
      <div
        className="cartao-perfil"
        style={{
          backgroundImage:
            'linear-gradient(90deg,#09131cec,#09131c99 48%,transparent),linear-gradient(transparent,#06121ac9),url(/cenarios/' +
            v.capa +
            '.webp)',
        }}
      >
        <div className="avatar-grande">
          {v.avatar ? <img src={v.avatar} alt="Meu avatar" /> : <b>{v.nome.slice(0, 1).toUpperCase()}</b>}
        </div>
        <div>
          <small>{v.papel}</small>
          <h1>{v.nome || 'Meu perfil'}</h1>
          {v.titulo && <strong>{v.titulo}</strong>}
          {v.bio && <p>{v.bio}</p>}
        </div>
        {!editar && (
          <button
            className="borda"
            onClick={() => {
              informar('')
              abrir(true)
            }}
          >
            <Pencil />
            Editar perfil
          </button>
        )}
      </div>
      {msg && (
        <p className="salvo" role="status">
          {msg}
        </p>
      )}
      {erro && (
        <p role="alert" className="erro">
          {erro}
        </p>
      )}
      {editar ? (
        <form className="editor-perfil painel-novo" onSubmit={enviar}>
          <div className="pilha">
            <h2>Identidade</h2>
            <div className="flexivel">
              <label className="botao upload">
                <Camera />
                Trocar foto
                <input
                  aria-label="Foto do perfil"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={foto}
                />
              </label>
              {v.avatar && (
                <button type="button" className="perigo" onClick={() => mudar({ avatar: '' })}>
                  <Trash2 />
                  Remover foto
                </button>
              )}
            </div>
            <label>
              Nome de exibição
              <input
                required
                maxLength="60"
                value={v.nome}
                onChange={(e) => mudar({ nome: e.target.value })}
              />
            </label>
            <label>
              Título
              <input
                maxLength="50"
                placeholder="Seu título na mesa"
                value={v.titulo}
                onChange={(e) => mudar({ titulo: e.target.value })}
              />
            </label>
            <label>
              Sobre mim
              <textarea
                rows="4"
                maxLength="480"
                value={v.bio}
                onChange={(e) => mudar({ bio: e.target.value })}
              />
            </label>
          </div>
          <div className="pilha">
            <h2>Personalização</h2>
            <div>
              <div className="rotulo">Capa do perfil</div>
              <div className="escolher-capa">
                {Object.entries(capas).map(([k, n]) => (
                  <button
                    key={k}
                    aria-pressed={v.capa === k}
                    type="button"
                    onClick={() => mudar({ capa: k })}
                    style={{
                      backgroundImage:
                        'linear-gradient(transparent,#07151bed),url(/cenarios/' + k + '.webp)',
                    }}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <label>
              Papel favorito
              <select value={v.papel} onChange={(e) => mudar({ papel: e.target.value })}>
                {['Mestre e jogador', 'Mestre', 'Jogador'].map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="opcao">
              <input
                type="checkbox"
                checked={v.reduzir}
                onChange={(e) => mudar({ reduzir: e.target.checked })}
              />
              Reduzir animações no site
            </label>
            <small>
              O nome de exibição aparece nas salas. Os demais campos são pessoais. Seu papel favorito não
              altera permissões.
            </small>
          </div>
          <div className="flexivel rodar-direita">
            <button
              disabled={ocupado}
              type="button"
              onClick={() => {
                set(ficha(eu))
                abrir(false)
                avisar('')
              }}
            >
              Cancelar
            </button>
            <button disabled={ocupado || !v.nome.trim()} className="ouro">
              <Check />
              Salvar perfil
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="atalhos-perfil">
            {atalhos.map(([url, id, t, I]) => (
              <a key={id} href={'#/' + url} className="painel-novo">
                <I />
                <span>{resumo[id] ?? '…'}</span>
                <strong>{t}</strong>
                <ArrowUpRight />
              </a>
            ))}
          </div>
          <div className="lado">
            <a href="#/escolher" className="botao ouro">
              Iniciar sessão
            </a>
            <button
              onClick={async () => {
                try {
                  await api('/sair', {})
                  setEu(null)
                  location.hash = '#/'
                } catch (e) {
                  avisar(e.message)
                }
              }}
            >
              <LogOut />
              Sair
            </button>
          </div>
        </>
      )}
    </div>
  )
}
