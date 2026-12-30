// Executar somente contra servidor de teste. Cria duas contas e duas salas.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { io } from 'socket.io-client'
import { base, aplicar, validarMapa } from '../shared/mapa.js'
const url = process.env.URL || 'http://127.0.0.1:3000'
const acoes = []
const limite = setTimeout(() => {
  console.error('Tempo de teste excedido')
  process.exit(1)
}, 20000)
async function conta(nome) {
  let cookie = ''
  async function api(path, dados, method = dados ? 'POST' : 'GET') {
    const r = await fetch(url + '/api' + path, {
      method,
      headers: { cookie, 'Content-Type': 'application/json' },
      body: dados ? JSON.stringify(dados) : undefined,
    })
    assert.equal(r.status, 200, path)
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie
    return r.json()
  }
  const u = await api('/cadastro', {
    nome,
    email: nome + Date.now() + '@teste.local',
    senha: 'senha-de-teste',
  })
  async function entrar(sala) {
    const s = io(url, { extraHeaders: { cookie }, transports: ['websocket'], forceNew: true })
    acoes.push(s)
    const estado = once(s, 'mapa:estado')
    await once(s, 'connect')
    const ok = await s.timeout(5000).emitWithAck('sala:entrar', sala)
    assert.equal(ok, true)
    return { s, d: (await estado)[0] }
  }
  return { ...u, api, entrar }
}
const enviar = (c, acao, d = c.d) =>
  c.s.timeout(5000).emitWithAck('mapa:acao', { acao, versao: d.versao, cena: d.cena })
try {
  const mestre = await conta('mestre'),
    jogador = await conta('aliado')
  const sis = await mestre.api('/sistemas', { nome: 'Exemplo' })
  const sala = await mestre.api('/salas', { nome: 'A', sistema: sis.id })
  const outra = await mestre.api('/salas', { nome: 'B', sistema: sis.id })
  const { codigo } = await mestre.api('/salas/' + sala.id)
  await jogador.api('/salas/entrar', { codigo })
  const m = await mestre.entrar(sala.id),
    j = await jogador.entrar(sala.id)
  const isolada = await mestre.entrar(outra.id)
  let vazou = false
  isolada.s.on('mapa:alteracao', () => {
    vazou = true
  })
  assert.deepEqual(m.d.mapa, base())
  const token = { id: 'peca', nome: 'Teste', x: 1.5, y: 1.5, cor: '#fffaaa', tamanho: 1, retrato: 2 }
  const ouvir = once(j.s, 'mapa:alteracao')
  assert.equal(await enviar(m, { tipo: 'criar', token }), null)
  assert.deepEqual((await ouvir)[0].acao.token, token)
  const edicao = { tipo: 'editar', id: token.id, dados: { ...token, nome: 'Alterado' } }
  const movimento = { tipo: 'mover', id: token.id, dados: { x: 3.5, y: 4.5 } }
  const pintar = { tipo: 'pintar', casas: [1, 2, 3], terreno: 0 }
  const simultaneas = await Promise.all([enviar(j, movimento), enviar(m, edicao), enviar(j, pintar)])
  assert.deepEqual(simultaneas, [null, null, null])
  assert.ok(await enviar(m, { tipo: 'mover', id: 'peca', dados: { x: -100, y: 3 } }))
  assert.ok(await enviar(j, { tipo: 'substituir', mapa: base() })) // versão antiga
  j.s.disconnect()
  const volta = await jogador.entrar(sala.id)
  assert.equal(volta.d.versao, 4)
  assert.equal(volta.d.mapa.tokens[0].nome, 'Alterado')
  assert.equal(volta.d.mapa.tokens[0].x, 3.5)
  assert.equal(volta.d.mapa.casas[1], 0)
  assert.equal(await enviar(volta, { tipo: 'substituir', mapa: { ...base(), nome: 'Cena 2' } }), null)
  assert.ok(await enviar(m, pintar)) // cena antiga
  const removido = once(volta.s, 'removido')
  await mestre.api('/salas/' + sala.id + '/membros/' + jogador.id, null, 'DELETE')
  await removido
  assert.ok(await enviar(volta, pintar, { versao: 5, cena: 1 }))
  const final = await mestre.entrar(sala.id)
  assert.equal(final.d.versao, 5)
  assert.equal(final.d.mapa.nome, 'Cena 2')
  assert.deepEqual(final.d.mapa.casas, {})
  assert.equal(vazou, false)
  assert.throws(() => validarMapa({ ...base(), fundo: 'https://exemplo.invalid/mapa' }))
  assert.throws(() => aplicar(base(), { tipo: 'pintar', casas: [-1], terreno: 0 }))
  assert.throws(() => aplicar(base(), { tipo: 'criar', token: { ...token, cor: 'url(incorreto)' } }))
  console.log('Mapas: edição simultânea, recarga, conflitos, remoção e isolamento OK')
} finally {
  acoes.forEach((s) => s.disconnect())
  clearTimeout(limite)
}
