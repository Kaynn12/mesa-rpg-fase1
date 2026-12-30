import { oficinas } from './oficinas.js'
import { instalarMapas } from './mapas.js'
import oauth from './oauth.js'
import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import pg from 'pg'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import cookieParser from 'cookie-parser'
import { parse } from 'cookie'
import { randomInt } from 'crypto'
import { readFile, readdir } from 'fs/promises'

const { DATABASE_URL, SEGREDO, PORT = 3000, NODE_ENV } = process.env
const falta = ['DATABASE_URL', 'SEGREDO'].filter((n) => !process.env[n])
if (falta.length) throw new Error('Falta: ' + falta.join(', '))
const db = new pg.Pool({ connectionString: DATABASE_URL })
const q = async (s, p) => (await db.query(s, p)).rows
for (const f of (await readdir('migrations')).sort()) await q(await readFile('migrations/' + f, 'utf8'))

const app = express()
app.set('trust proxy', 1)
app.use(
  ['/api/personagens', '/api/secoes', '/api/tokens', '/api/sistemas', '/api/perfil'],
  express.json({ limit: '3mb' }),
)
app.use(express.json({ limit: '50kb' }), cookieParser())
const http = createServer(app),
  io = new Server(http, { maxHttpBufferSize: 6e6 })
const falha = (res, status, erro) => res.status(status).json({ erro })
const texto = (v, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const ler = (t) => {
  try {
    return jwt.verify(t, SEGREDO)
  } catch {
    return null
  }
}
const darSessao = (res, u) =>
  res.cookie('sessao', jwt.sign({ id: u.id, nome: u.nome }, SEGREDO, { expiresIn: '30d' }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: NODE_ENV === 'production',
    maxAge: 2592e6,
  })
const logar = (res, u) => {
  darSessao(res, u)
  res.json({ id: u.id, nome: u.nome, perfil: u.perfil || {} })
}
oauth(app, q, darSessao)

const tentativas = new Map()
setInterval(() => tentativas.clear(), 6e5).unref()
const limite = (req, res, next) => {
  const n = (tentativas.get(req.ip) || 0) + 1
  tentativas.set(req.ip, n)
  n > 30 ? falha(res, 429, 'Muitas tentativas. Aguarde 10 minutos.') : next()
}

app.post('/api/cadastro', limite, async (req, res) => {
  const email = texto(req.body.email, 120).toLowerCase(),
    nome = texto(req.body.nome) || email.split('@')[0].slice(0, 60) || 'Jogador',
    senha = String(req.body.senha || '')
  if (!email.includes('@') || senha.length < 8)
    return falha(res, 400, 'Informe e-mail e senha com 8 ou mais caracteres.')
  const [u] = await q(
    'INSERT INTO usuarios(nome,email,senha) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING id,nome',
    [nome, email, await bcrypt.hash(senha, 12)],
  )
  u ? logar(res, u) : falha(res, 409, 'Esse e-mail já tem conta.')
})
app.post('/api/login', limite, async (req, res) => {
  const [u] = await q('SELECT * FROM usuarios WHERE email=$1', [texto(req.body.email, 120).toLowerCase()])
  u && (await bcrypt.compare(String(req.body.senha || ''), u.senha))
    ? logar(res, u)
    : falha(res, 401, 'E-mail ou senha incorretos.')
})
app.post('/api/sair', (req, res) => res.clearCookie('sessao').json({}))
app.use('/api', (req, res, next) => {
  req.u = ler(req.cookies.sessao)
  req.u ? next() : falha(res, 401, 'Entre na sua conta.')
})

app.get('/api/sistemas', async (req, res) =>
  res.json(await q('SELECT id,nome FROM sistemas WHERE dono=$1 ORDER BY nome', [req.u.id])),
)
app.post('/api/sistemas', async (req, res) => {
  const nome = texto(req.body.nome)
  if (!nome) return falha(res, 400, 'Dê um nome ao sistema.')
  res.json(
    (await q('INSERT INTO sistemas(dono,nome) VALUES($1,$2) RETURNING id,nome', [req.u.id, nome]))[0],
  )
})
app.get('/api/personagens', async (req, res) =>
  res.json(await q('SELECT id,nome,dados FROM personagens WHERE dono=$1 ORDER BY id DESC', [req.u.id])),
)
app.post('/api/personagens', async (req, res) => {
  const nome = texto(req.body?.nome),
    foto = String(req.body?.foto || ''),
    lista = Array.isArray(req.body?.atributos) ? req.body.atributos.slice(0, 30) : []
  if (!nome) return falha(res, 400, 'Dê um nome ao personagem.')
  if (foto && (foto.length > 2.8e6 || !/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(foto)))
    return falha(res, 400, 'Envie uma imagem PNG menor.')
  const atributos = lista
    .map((a) => ({
      nome: texto(a?.nome, 30),
      valor:
        a?.valor === '' || !Number.isFinite(Number(a?.valor))
          ? ''
          : Math.max(-999, Math.min(999, Math.trunc(Number(a.valor)))),
    }))
    .filter((a) => a.nome)
  const inventario = limpar(req.body.inventario)
  res.json(
    (
      await q('INSERT INTO personagens(dono,nome,dados) VALUES($1,$2,$3) RETURNING id,nome,dados', [
        req.u.id,
        nome,
        JSON.stringify({ foto, atributos, inventario }),
      ])
    )[0],
  )
})
const num = (v) =>
  v === '' || v == null || !Number.isFinite(Number(v))
    ? ''
    : Math.max(0, Math.min(999, Math.trunc(Number(v))))
const limpar = (l) =>
  (Array.isArray(l) ? l.slice(0, 50) : [])
    .map((i) => ({
      nome: texto(i?.nome, 40),
      qtd: num(i?.qtd),
      ...(i?.secao
        ? {
            secao: texto(i.secao, 60),
            descricao: texto(i.descricao, 600),
            categoria: texto(i.categoria, 35),
          }
        : {}),
      durabilidade: num(i?.durabilidade),
      dano: num(i?.dano),
      dado: ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'].includes(i?.dado) ? i.dado : 'd20',
    }))
    .filter((i) => i.nome)
oficinas({ app, q, darSessao, limpar, avisar, io })
const meu = async (req) =>
  (
    await q('SELECT id,nome,dados FROM personagens WHERE id=$1 AND dono=$2', [
      Number(req.params.id) || 0,
      req.u.id,
    ])
  )[0]
const gravar = async (res, p) =>
  res.json(
    (
      await q('UPDATE personagens SET dados=$1 WHERE id=$2 RETURNING id,nome,dados', [
        JSON.stringify(p.dados),
        p.id,
      ])
    )[0],
  )
app.patch('/api/personagens/:id', async (req, res) => {
  const p = await meu(req)
  if (!p) return falha(res, 404, 'Personagem não encontrado.')
  p.dados.historia = texto(req.body?.historia, 5000)
  await gravar(res, p)
})
app.put('/api/personagens/:id/inventario', async (req, res) => {
  const p = await meu(req)
  if (!p) return falha(res, 404, 'Personagem não encontrado.')
  const manter = new Set(Array.isArray(req.body?.manter) ? req.body.manter : [])
  p.dados.inventario = [
    ...(p.dados.inventario || []).filter((_, k) => manter.has(k)),
    ...limpar(req.body?.novos),
  ].slice(0, 50)
  await gravar(res, p)
})
app.delete('/api/personagens/:id', async (req, res) => {
  await q('DELETE FROM personagens WHERE id=$1 AND dono=$2', [Number(req.params.id) || 0, req.u.id])
  res.json({})
})
app.get('/api/salas', async (req, res) =>
  res.json(
    await q(
      'SELECT s.id,s.nome,s.mestre,t.nome sistema FROM salas s JOIN membros m ON m.sala=s.id JOIN sistemas t ON t.id=s.sistema WHERE m.usuario=$1 ORDER BY s.id DESC',
      [req.u.id],
    ),
  ),
)
app.post('/api/salas', async (req, res) => {
  const nome = texto(req.body.nome)
  const [t] = await q('SELECT id FROM sistemas WHERE id=$1 AND dono=$2', [
    Number(req.body.sistema) || 0,
    req.u.id,
  ])
  if (!nome || !t) return falha(res, 400, 'Informe o nome e escolha um sistema.')
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const codigo = Array.from({ length: 8 }, () => abc[randomInt(abc.length)]).join('')
  const [s] = await q(
    'WITH s AS (INSERT INTO salas(nome,codigo,mestre,sistema) VALUES($1,$2,$3,$4) RETURNING id), m AS (INSERT INTO membros SELECT id,$3 FROM s) SELECT id FROM s',
    [nome, codigo, req.u.id, t.id],
  )
  res.json(s)
})
app.post('/api/salas/entrar', limite, async (req, res) => {
  const [s] = await q('SELECT id FROM salas WHERE codigo=$1', [texto(req.body.codigo, 8).toUpperCase()])
  if (!s) return falha(res, 404, 'Código de convite não encontrado.')
  await q('INSERT INTO membros VALUES($1,$2) ON CONFLICT DO NOTHING', [s.id, req.u.id])
  if (req.body.personagem)
    await q(
      'UPDATE membros SET personagem=(SELECT id FROM personagens WHERE id=$3 AND dono=$2) WHERE sala=$1 AND usuario=$2',
      [s.id, req.u.id, Number(req.body.personagem) || 0],
    )
  await avisar(s.id)
  res.json(s)
})
const sala = async (id, uid) =>
  (
    await q(
      'SELECT s.id,s.nome,s.codigo,s.mestre,t.nome sistema FROM salas s JOIN sistemas t ON t.id=s.sistema JOIN membros m ON m.sala=s.id WHERE s.id=$1 AND m.usuario=$2',
      [Number(id) || 0, uid],
    )
  )[0]
app.get('/api/salas/:id', async (req, res) => {
  const s = await sala(req.params.id, req.u.id)
  s ? res.json(s) : falha(res, 403, 'Você não participa desta sala.')
})
app.delete('/api/salas/:id/membros/:uid', async (req, res) => {
  const s = await sala(req.params.id, req.u.id),
    alvo = Number(req.params.uid) || 0
  if (!s || s.mestre !== req.u.id || alvo === s.mestre)
    return falha(res, 403, 'Só o Mestre remove jogadores.')
  await q('DELETE FROM membros WHERE sala=$1 AND usuario=$2', [s.id, alvo])
  for (const c of await io.in('sala:' + s.id).fetchSockets())
    if (c.data.u.id === alvo) {
      c.data.sala = null
      c.emit('removido')
      c.leave('sala:' + s.id)
    }
  await avisar(s.id)
  res.json({})
})
async function avisar(id) {
  const on = new Set((await io.in('sala:' + id).fetchSockets()).map((c) => c.data.u.id))
  const lista = await q(
    'SELECT u.id,u.nome,p.nome personagem FROM membros m JOIN usuarios u ON u.id=m.usuario LEFT JOIN personagens p ON p.id=m.personagem WHERE m.sala=$1 ORDER BY u.nome',
    [id],
  )
  io.to('sala:' + id).emit(
    'participantes',
    lista.map((p) => ({ ...p, online: on.has(p.id) })),
  )
}
io.use((c, next) => {
  const u = ler(parse(c.handshake.headers.cookie || '').sessao)
  if (!u) return next(new Error('sem sessão'))
  c.data.u = u
  next()
})
io.on('connection', (c) => {
  const carregarMapa = instalarMapas(c, io, q)
  c.on('sala:entrar', async (id, ok) => {
    try {
      const s = await sala(id, c.data.u.id)
      if (!s) return ok?.(false)
      if (c.data.sala && c.data.sala !== s.id) {
        const anterior = c.data.sala
        await c.leave('sala:' + anterior)
        await avisar(anterior)
      }
      await c.join('sala:' + s.id)
      c.data.sala = s.id
      await avisar(s.id)
      await carregarMapa(s.id)
      ok?.(true)
    } catch (e) {
      console.error(e)
      ok?.(false)
    }
  })
  c.on('disconnect', () => c.data.sala && avisar(c.data.sala).catch(console.error))
})
app.use(express.static('dist'))
app.use((e, req, res, next) => {
  console.error(e)
  falha(res, 500, 'Erro no servidor. Tente de novo.')
})
http.listen(PORT, () => console.log('No ar na porta ' + PORT))
