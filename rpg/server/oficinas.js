import { estilo } from '../shared/mapa.js'

function exigir(ok, msg = 'Confira os campos preenchidos.') {
  if (!ok) throw Object.assign(new Error(msg), { status: 400 })
}
function texto(v, n, obrigatorio = false) {
  exigir(typeof v === 'string' && v.length <= n && !v.includes('\0'))
  if (obrigatorio) exigir(v.trim(), 'Informe um nome.')
  return v.trim()
}
function codigo(n) {
  const id = Number(n)
  exigir(Number.isInteger(id) && id > 0 && id <= 2147483647)
  return id
}
function imagem(v) {
  if (!v) return ''
  exigir(
    typeof v === 'string' &&
      v.length <= 85000 &&
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(v),
    'Imagem inválida ou grande demais.',
  )
  return v
}
const semAcesso = 'Registro não encontrado nesta conta.'
const conflito = 'O registro mudou em outra janela. Recarregue antes de tentar novamente.'
function atualizado(res, linhas) {
  if (!linhas.length) return res.status(409).json({ erro: conflito })
  return res.json(linhas[0])
}
export function oficinas({ app, q, darSessao, limpar, avisar, io }) {
  const rota = (metodo, path, f) =>
    app[metodo]('/api/' + path, async (req, res) => {
      try {
        await f(req, res, req.u.id, req.body || {})
      } catch (e) {
        if (e.status === 400) return res.status(400).json({ erro: e.message })
        throw e
      }
    })
  const eu = async (id) => (await q('SELECT id,nome,perfil FROM usuarios WHERE id=$1', [id]))[0]
  rota('get', 'eu', async (req, res, id) => {
    const u = await eu(id)
    if (!u) return res.status(401).json({ erro: 'Entre na sua conta.' })
    res.json(u)
  })
  rota('get', 'perfil/resumo', async (req, res, id) => {
    res.json(
      (
        await q(
          `SELECT
   (SELECT count(*)::int FROM personagens WHERE dono=$1) personagens,
   (SELECT count(*)::int FROM membros WHERE usuario=$1) salas,
   (SELECT count(*)::int FROM sistemas WHERE dono=$1) sistemas,
   (SELECT count(*)::int FROM modelos_token WHERE dono=$1) tokens`,
          [id],
        )
      )[0],
    )
  })
  rota('put', 'perfil', async (req, res, id, d) => {
    const nome = texto(d.nome, 60, true)
    exigir(['torre', 'viagem', 'taverna', 'acervo', 'forja'].includes(d.capa))
    exigir(['Mestre', 'Jogador', 'Mestre e jogador'].includes(d.papel))
    const perfil = {
      avatar: imagem(d.avatar),
      titulo: texto(d.titulo, 50),
      bio: texto(d.bio, 480),
      capa: d.capa,
      papel: d.papel,
      reduzir: !!d.reduzir,
    }
    const [u] = await q('UPDATE usuarios SET nome=$1,perfil=$2 WHERE id=$3 RETURNING id,nome,perfil', [
      nome,
      JSON.stringify(perfil),
      id,
    ])
    darSessao(res, u)
    const salas = new Set()
    for (const c of io.sockets.sockets.values())
      if (c.data.u.id === id) {
        c.data.u.nome = nome
        if (c.data.sala) salas.add(c.data.sala)
      }
    for (const sala of salas) avisar(sala).catch(console.error)
    res.json(u)
  })
  rota('get', 'sistemas/:id', async (req, res, id) => {
    const [s] = await q('SELECT id,nome,dados,versao FROM sistemas WHERE id=$1 AND dono=$2', [
      codigo(req.params.id),
      id,
    ])
    if (!s) return res.status(404).json({ erro: semAcesso })
    res.json(s)
  })
  rota('put', 'sistemas/:id', async (req, res, id, d) => {
    const dados = {}
    for (const k of ['codex', 'regras', 'arquetipos', 'campanha', 'arquivo'])
      dados[k] = texto(d.dados?.[k] ?? '', 30000)
    dados.publicar = d.dados?.publicar === true
    const artes = d.dados?.artes ?? []
    exigir(Array.isArray(artes) && artes.length <= 10, 'Use até dez imagens por sistema.')
    dados.artes = artes.map((v) => ({ nome: texto(v?.nome, 80, true), src: imagem(v.src) }))
    atualizado(
      res,
      await q(
        `UPDATE sistemas SET nome=$1,dados=dados || $2::jsonb,versao=versao+1
   WHERE id=$3 AND dono=$4 AND versao=$5 RETURNING id,nome,versao,dados`,
        [texto(d.nome, 60, true), JSON.stringify(dados), codigo(req.params.id), id, d.versao],
      ),
    )
  })
  rota('get', 'salas/:id/regras', async (req, res, id) => {
    const [livro] = await q(
      `SELECT t.nome,CASE WHEN (t.dados->>'publicar')='true' OR t.dono=$2
    THEN COALESCE(t.dados->>'regras','') ELSE '' END regras
    FROM salas s JOIN sistemas t ON s.sistema=t.id JOIN membros m ON s.id=m.sala WHERE s.id=$1 AND m.usuario=$2`,
      [codigo(req.params.id), id],
    )
    if (!livro) return res.status(403).json({ erro: 'Você não participa desta sala.' })
    res.json(livro)
  })
  rota('get', 'secoes', async (req, res, id) => {
    res.json(
      await q('SELECT id,nome,sala,notas,itens,versao FROM secoes WHERE dono=$1 ORDER BY id DESC', [id]),
    )
  })
  async function secao(req, res, id, d) {
    const nome = texto(d.nome, 60, true),
      notas = texto(d.notas ?? '', 3000)
    const sala = d.sala ? codigo(d.sala) : null
    if (sala && !(await q('SELECT 1 FROM membros WHERE usuario=$1 AND sala=$2', [id, sala])).length)
      return res.status(403).json({ erro: 'Escolha uma sala da sua conta.' })
    const lote = d.itens ?? []
    exigir(Array.isArray(lote) && lote.length <= 50, 'Cada seção comporta até 50 itens.')
    const itens = lote.map((i) => {
      const [item] = limpar([i])
      exigir(item && item.qtd >= 1, 'Informe o nome e a quantidade do item.')
      return {
        ...item,
        nome: texto(i.nome, 40, true),
        descricao: texto(i.descricao ?? '', 600),
        categoria: texto(i.categoria ?? 'Geral', 35, true),
      }
    })
    const args = [id, nome, sala, notas, JSON.stringify(itens)]
    const campos = ' RETURNING id,nome,sala,notas,itens,versao'
    atualizado(
      res,
      req.method === 'POST'
        ? await q('INSERT INTO secoes(dono,nome,sala,notas,itens) VALUES($1,$2,$3,$4,$5)' + campos, args)
        : await q(
            'UPDATE secoes SET nome=$2,sala=$3,notas=$4,itens=$5,versao=versao+1 WHERE dono=$1 AND id=$6 AND versao=$7' +
              campos,
            [...args, codigo(req.params.id), d.versao],
          ),
    )
  }
  rota('post', 'secoes', secao)
  rota('put', 'secoes/:id', secao)
  rota('get', 'tokens', async (req, res, id) =>
    res.json(await q('SELECT id,dados,versao FROM modelos_token WHERE dono=$1 ORDER BY id DESC', [id])),
  )
  async function modelo(req, res, id, d) {
    let token
    try {
      token = estilo(d.dados)
    } catch {
      exigir(false, 'Confira o nome, a imagem e o tamanho do token.')
    }
    const v = JSON.stringify(token)
    atualizado(
      res,
      req.method === 'POST'
        ? await q('INSERT INTO modelos_token(dono,dados) VALUES($1,$2) RETURNING id,dados,versao', [
            id,
            v,
          ])
        : await q(
            'UPDATE modelos_token SET dados=$1,versao=versao+1 WHERE id=$2 AND dono=$3 AND versao=$4 RETURNING id,dados,versao',
            [v, codigo(req.params.id), id, d.versao],
          ),
    )
  }
  rota('post', 'tokens', modelo)
  rota('put', 'tokens/:id', modelo)
  for (const [recurso, tabela] of [
    ['secoes', 'secoes'],
    ['tokens', 'modelos_token'],
  ]) {
    rota('delete', recurso + '/:id', async (req, res, id, d) =>
      atualizado(
        res,
        await q('DELETE FROM ' + tabela + ' WHERE id=$1 AND dono=$2 AND versao=$3 RETURNING id', [
          codigo(req.params.id),
          id,
          d.versao,
        ]),
      ),
    )
  }
}
