import { base, cores, validarMapa } from '../../shared/mapa.js'
export function local(usuario) {
  const chave = usuario ? 'mesa-oficina-v1-' + usuario : 'mesa-oficina-v1'
  let mapa = base()
  mapa.tokens = [
    ['Lyra', 0, 1, 7.5, 6.5, 1.6],
    ['Kael', 1, 0, 11.5, 9.5, 1.6],
    ['Nyx', 2, 2, 14.5, 5.5, 1.6],
    ['Fenrir', 5, 4, 6.5, 11.5, 1.4],
    ['Dragão', 4, 3, 19.5, 10.5, 2.2],
  ].map(([nome, retrato, k, x, y, tamanho], i) => ({
    id: 'amostra' + i,
    nome,
    retrato,
    cor: cores[k],
    x,
    y,
    tamanho,
  }))
  try {
    mapa = validarMapa(JSON.parse(localStorage.getItem(chave)))
  } catch {}
  return { mapa, cena: 0, versao: 0, chave }
}
