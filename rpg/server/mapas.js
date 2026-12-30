import { aplicar, base, pos } from '../shared/mapa.js'

// Uma única instância Socket.IO. Ordenar por sala evita gravar um movimento antigo
// depois do novo. O banco ainda verifica versão e participação na própria escrita.
const filas = new Map()
function agendar(id, f) {
  const tarefa = (filas.get(id) || Promise.resolve()).then(f)
  const fim = tarefa
    .catch(() => {})
    .finally(() => {
      if (filas.get(id) === fim) filas.delete(id)
    })
  filas.set(id, fim)
  return tarefa
}
export function instalarMapas(c, io, q) {
  const membro = (id) => id && c.connected && c.data.sala === id && c.rooms.has('sala:' + id)
  async function carregar(id) {
    return agendar(id, async () => {
      if (!membro(id)) return
      const { fundo, ...dados } = base()
      await q('INSERT INTO mapas(sala,fundo,dados) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [
        id,
        JSON.stringify(fundo),
        JSON.stringify(dados),
      ])
      const [r] = await q(
        'SELECT versao,cena,fundo,dados FROM mapas JOIN membros USING(sala) WHERE sala=$1 AND usuario=$2',
        [id, c.data.u.id],
      )
      if (r && membro(id))
        c.emit('mapa:estado', { versao: r.versao, cena: r.cena, mapa: { ...r.dados, fundo: r.fundo } })
    })
  }
  c.on('mapa:ler', () => {
    if (membro(c.data.sala)) carregar(c.data.sala).catch(console.error)
  })
  let pendentes = 0,
    ultimo = 0
  c.on('mapa:gesto', (g) => {
    const id = c.data.sala
    if (!membro(id) || Date.now() - ultimo < 40 || !g) return
    ultimo = Date.now()
    try {
      const p = pos(g, { colunas: 60, linhas: 60 })
      if (!Number.isInteger(g.cena) || typeof g.id !== 'string' || g.id.length > 48) return
      c.to('sala:' + id).volatile.emit('mapa:gesto', {
        ...p,
        cena: g.cena,
        id: g.id,
        autor: c.data.u.nome,
      })
    } catch {}
  })
  c.on('mapa:acao', async (payload, resposta) => {
    if (typeof resposta !== 'function') return
    const id = c.data.sala
    if (!membro(id)) return resposta('Você não participa desta sala.')
    if (pendentes >= 12) return resposta('Há muitas alterações em andamento. Tente novamente.')
    pendentes++
    try {
      await agendar(id, async () => {
        if (!membro(id)) throw Error('Sem acesso.')
        const [r] = await q(
          'SELECT dados,versao,cena FROM mapas JOIN membros USING(sala) WHERE sala=$1 AND usuario=$2',
          [id, c.data.u.id],
        )
        if (!r || !membro(id)) throw Error('Sem acesso.')
        const trocar = payload.acao.tipo === 'substituir'
        if (r.cena !== payload.cena || (trocar && r.versao !== payload.versao))
          throw Error('O mapa mudou. Confira a cena antes de tentar de novo.')
        // A imagem de fundo não trafega entre servidor e banco a cada movimento.
        const { mapa, acao } = aplicar(r.dados, payload.acao)
        const { fundo, ...dados } = mapa
        const [v] = await q(
          `UPDATE mapas SET dados=$1,fundo=COALESCE($2::jsonb,fundo),versao=versao+1,cena=cena+$3
      WHERE sala=$4 AND versao=$5 AND EXISTS (SELECT 1 FROM membros WHERE sala=$4 AND usuario=$6) RETURNING versao,cena`,
          [
            JSON.stringify(dados),
            fundo === undefined ? null : JSON.stringify(fundo),
            trocar ? 1 : 0,
            id,
            r.versao,
            c.data.u.id,
          ],
        )
        if (!v) throw Error('Atualize a sala para sincronizar.')
        io.to('sala:' + id).emit('mapa:alteracao', { ...v, acao })
      })
      resposta(null)
    } catch (e) {
      if (e.code) console.error(e)
      resposta(e.code || e instanceof TypeError ? 'Não foi possível salvar esta alteração.' : e.message)
      if (membro(id)) carregar(id).catch(console.error)
    } finally {
      pendentes--
    }
  })
  return carregar
}
