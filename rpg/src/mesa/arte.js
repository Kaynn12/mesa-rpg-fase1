import ruinas from './ruinas.webp'
const galeria = import.meta.glob(['./atlas/solo-*.webp', './figuras/*.png'], {
  eager: true,
  import: 'default',
  query: '?url',
})
export const retrato = (n) => (typeof n === 'number' ? galeria['./figuras/' + n + '.png'] : n)
export const solo = (n) => galeria['./atlas/solo-' + n + '.webp']
export function paisagem(f) {
  if (typeof f === 'number')
    return { backgroundImage: 'url(' + solo(f) + ')', backgroundSize: 'calc(2 * var(--casa, 40px))' }
  if (f === 'papel') return { background: 'radial-gradient(ellipse, #ead9af, #b9965d)' }
  if (f === 'noite') return { background: 'radial-gradient(ellipse, #273d4d, #0d1824)' }
  return { backgroundImage: 'url(' + (f === 'ruinas' ? ruinas : f) + ')', backgroundSize: '100% 100%' }
}
export async function comprimir(arquivo, pequeno = false) {
  if (
    !arquivo ||
    arquivo.size > 16e6 ||
    !['image/jpeg', 'image/png', 'image/webp'].includes(arquivo.type)
  )
    throw Error('Use um JPG, PNG ou WebP de até 16 MB.')
  const img = await createImageBitmap(arquivo)
  try {
    const c = document.createElement('canvas')
    let escala = Math.min(1, (pequeno ? 300 : 2400) / Math.max(img.width, img.height))
    for (let i = 0; i < 6; i++) {
      c.width = Math.max(1, Math.round(img.width * escala))
      c.height = Math.max(1, Math.round(img.height * escala))
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      const url = c.toDataURL(pequeno && arquivo.type === 'image/png' ? 'image/png' : 'image/webp', 0.89)
      if (url.length <= (pequeno ? 85000 : 2000000)) return { url, proporcao: c.width / c.height }
      escala *= 0.75
    }
    throw Error('Escolha uma imagem menor.')
  } finally {
    img.close()
  }
}
export function exportar(m) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/json' }))
  const el = document.createElement('a')
  el.href = url
  el.download = (m.nome.replace(/[^\p{L}\d_-]+/gu, '-') || 'mapa') + '.json'
  el.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
