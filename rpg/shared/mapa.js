// Coordenadas em casas, independentes da tela, do zoom e da resolução do desenho.
export const terrenos = [
  'Relva',
  'Água',
  'Terra',
  'Laje',
  'Floresta',
  'Madeira',
  'Rochas',
  'Lava',
  'Neve',
]
export const cores = ['#edbd69', '#5be4c4', '#c298ff', '#ff7876', '#75baff', '#faf5dd']
export const base = () => ({
  nome: 'Ruínas da floresta',
  colunas: 24,
  linhas: 16,
  fundo: 'ruinas',
  grade: 24,
  casas: {},
  tracos: [],
  tokens: [],
})
export const limitar = (n, a, b) => Math.max(a, Math.min(n, b))
export const uid = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('')
function exigir(ok, msg = 'Confira os dados do mapa.') {
  if (!ok) throw Error(msg)
}
const numero = (v, max, min = 0) => {
  exigir(Number.isFinite(v) && v >= min && v <= max)
  return +v.toFixed(3)
}
const inteiro = (v, max, min) => {
  exigir(Number.isInteger(v))
  return numero(v, max, min)
}
const id = (v) => {
  exigir(typeof v === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(v))
  return v
}
const nome = (v, max) => {
  exigir(typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max, 'Confira o nome.')
  return v.trim()
}
const cor = (v) => {
  exigir(typeof v === 'string' && /^#[a-fA-F0-9]{6}$/.test(v))
  return v
}
const imagem = (v, max) => {
  exigir(
    typeof v === 'string' &&
      v.length <= max &&
      /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(v),
    'Imagem inválida ou grande demais.',
  )
  return v
}
const terreno = (v) => inteiro(v, terrenos.length - 1)
const fundo = (v) =>
  ['ruinas', 'papel', 'noite'].includes(v) ? v : typeof v === 'number' ? terreno(v) : imagem(v, 2000000)
const casa = (v, m) => inteiro(v, m.colunas * m.linhas - 1)
export const pos = (v, m) => ({ x: numero(v.x, m.colunas), y: numero(v.y, m.linhas) })
export function estilo(t) {
  return {
    nome: nome(t.nome, 30),
    cor: cor(t.cor),
    tamanho: numero(t.tamanho, 4, 0.7),
    retrato: typeof t.retrato === 'number' ? inteiro(t.retrato, 5) : imagem(t.retrato, 85000),
  }
}
function traco(t, m) {
  exigir(Array.isArray(t.pontos) && t.pontos.length >= 1 && t.pontos.length <= 800)
  return {
    id: id(t.id),
    cor: cor(t.cor),
    largura: numero(t.largura, 0.6, 0.025),
    pontos: t.pontos.map((p) => pos(p, m)),
  }
}
function espaco(m) {
  exigir(m.tokens.length <= 50, 'Limite de 50 tokens.')
  exigir(
    m.tracos.length <= 250 && m.tracos.reduce((s, t) => s + t.pontos.length, 0) <= 30000,
    'Limite de desenho atingido. Apague alguns traços.',
  )
  exigir(
    m.tokens.reduce((s, t) => s + (t.retrato.length || 0), 0) <= 1650000,
    'Muitos retratos personalizados. Use um retrato da galeria.',
  )
  for (const l of [m.tokens, m.tracos])
    exigir(new Set(l.map((v) => v.id)).size === l.length, 'Identificadores repetidos.')
  return m
}
export function validarMapa(d) {
  exigir(
    d &&
      typeof d === 'object' &&
      Array.isArray(d.tokens) &&
      Array.isArray(d.tracos) &&
      d.casas &&
      typeof d.casas === 'object',
    'Arquivo de mapa inválido.',
  )
  const m = {
    nome: nome(d.nome, 52),
    colunas: inteiro(d.colunas, 60, 6),
    linhas: inteiro(d.linhas, 60, 6),
    grade: inteiro(d.grade, 80),
    fundo: fundo(d.fundo),
    casas: {},
  }
  for (const [k, v] of Object.entries(d.casas)) m.casas[casa(Number(k), m)] = terreno(v)
  m.tokens = d.tokens.map((t) => ({ id: id(t.id), ...estilo(t), ...pos(t, m) }))
  m.tracos = d.tracos.map((t) => traco(t, m))
  return espaco(m)
}
// Só campos permitidos são retransmitidos. Mover e personalizar são alterações independentes.
export function aplicar(m, a) {
  const { tipo } = a
  let acao = { tipo },
    mapa = { ...m }
  switch (tipo) {
    case 'substituir':
      mapa = validarMapa(a.mapa)
      acao.mapa = mapa
      break
    case 'configurar':
      for (const k of ['nome', 'grade', 'fundo'])
        if (Object.hasOwn(a, k))
          mapa[k] = acao[k] =
            k === 'nome' ? nome(a.nome, 52) : k === 'grade' ? inteiro(a.grade, 80) : fundo(a.fundo)
      break
    case 'criar': {
      const t = a.token
      acao.token = { id: id(t.id), ...pos(t, m), ...estilo(t) }
      mapa.tokens = [...m.tokens, acao.token]
      espaco(mapa)
      break
    }
    case 'editar':
    case 'mover':
    case 'remover': {
      acao.id = id(a.id)
      exigir(
        m.tokens.some((t) => t.id === a.id),
        'Esse token já foi removido.',
      )
      if (tipo === 'remover') mapa.tokens = m.tokens.filter((t) => t.id !== a.id)
      else {
        acao.dados = tipo === 'editar' ? estilo(a.dados) : pos(a.dados, m)
        mapa.tokens = m.tokens.map((t) => (t.id === a.id ? { ...t, ...acao.dados } : t))
        if (tipo === 'editar') espaco(mapa)
      }
      break
    }
    case 'pintar':
      exigir(Array.isArray(a.casas) && a.casas.length > 0 && a.casas.length <= 3600)
      acao.terreno = a.terreno === null ? null : terreno(a.terreno)
      acao.casas = [...new Set(a.casas.map((k) => casa(k, m)))]
      mapa.casas = { ...m.casas }
      for (const k of acao.casas)
        if (acao.terreno === null) delete mapa.casas[k]
        else mapa.casas[k] = acao.terreno
      break
    case 'desenhar':
      acao.traco = traco(a.traco, m)
      mapa.tracos = [...m.tracos, acao.traco]
      espaco(mapa)
      break
    case 'apagar':
      acao.id = id(a.id)
      mapa.tracos = m.tracos.filter((t) => t.id !== a.id)
      break
    default:
      throw Error('Ferramenta desconhecida.')
  }
  return { mapa, acao }
}
