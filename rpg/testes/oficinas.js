// Execute em um banco descartável. Cria duas contas, duas seções e uma sala.
import assert from 'node:assert/strict'
const origem = process.env.URL || 'http://127.0.0.1:3000'
async function conta(nome) {
  let cookie = ''
  async function api(path, body, method = body ? 'POST' : 'GET', status = 200) {
    const r = await fetch(origem + '/api/' + path, {
      method,
      headers: { cookie, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    })
    cookie = r.headers.get('set-cookie')?.split(';')[0] || cookie
    const dados = await r.json()
    assert.equal(r.status, status, method + ' ' + path + ' ' + (dados.erro || ''))
    return dados
  }
  await api('cadastro', { email: nome + '-' + Date.now() + '@teste.local', senha: 'senha-teste', nome })
  return api
}
const a = await conta('Dona'),
  b = await conta('Visitante')
await a(
  'perfil',
  { nome: 'Lia', titulo: 'Teste', bio: 'Perfil', papel: 'Jogador', capa: 'torre', reduzir: true },
  'PUT',
)
assert.equal((await a('eu')).nome, 'Lia')
assert.equal((await b('eu')).nome, 'Visitante')
const sistema = await a('sistemas', { nome: 'Manual' })
const rota = 'sistemas/' + sistema.id
const s = await a(rota)
const revisao = await a(
  rota,
  { ...s, dados: { regras: 'Teste de regra', codex: 'Teste', campanha: 'Privado' } },
  'PUT',
)
const sala = await a('salas', { nome: 'Reunião', sistema: s.id })
const r = 'salas/' + sala.id
await b(rota, null, 'GET', 404)
await b(rota, revisao, 'PUT', 409)
await b(r + '/regras', null, 'GET', 403)
await b('salas/entrar', { codigo: (await a(r)).codigo })
assert.equal((await b(r + '/regras')).regras, '')
revisao.dados.publicar = true
const publicado = await a(rota, revisao, 'PUT')
const texto = await b(r + '/regras')
assert.deepEqual(texto, { nome: 'Manual', regras: 'Teste de regra' })
await a(rota, revisao, 'PUT', 409)
publicado.dados.publicar = false
await a(rota, publicado, 'PUT')
assert.equal((await b(r + '/regras')).regras, '')
const secao = await a('secoes', { nome: 'Sessão 1', sala: sala.id, notas: 'Nota de teste' })
const outra = await a('secoes', { nome: 'Sessão 2', sala: sala.id })
const itens = [{ nome: 'Adaga', categoria: 'Arma', qtd: 1, descricao: 'Prata', dano: 5, dado: 'd8' }]
const atual = await a('secoes/' + secao.id, { ...secao, itens }, 'PUT')
assert.equal((await a('secoes')).find((d) => d.id === outra.id).itens.length, 0)
assert.equal(atual.itens[0].nome, 'Adaga')
await a('secoes/' + secao.id, secao, 'PUT', 409)
assert.deepEqual(await b('secoes'), [])
await b('secoes/' + secao.id, atual, 'DELETE', 409)
await a('personagens', { nome: 'Teste', inventario: [{ ...itens[0], secao: 'Sessão 1' }] })
await a('secoes/' + secao.id, atual, 'DELETE')
assert.equal((await a('personagens'))[0].dados.inventario[0].descricao, 'Prata')
const t = await a('tokens', { dados: { retrato: 3, nome: 'Personagem', cor: '#abcdef', tamanho: 1.5 } })
assert.deepEqual(await b('tokens'), [])
await b('tokens/' + t.id, t, 'PUT', 409)
t.dados.nome = 'Modelo'
const n = await a('tokens/' + t.id, t, 'PUT')
assert.equal((await a('tokens'))[0].dados.nome, 'Modelo')
await a('tokens/' + t.id, n, 'DELETE')
assert.equal((await a('perfil/resumo')).tokens, 0)
console.log('Perfil, seções, itens, modelos, separação entre contas e regras compartilhadas OK')
