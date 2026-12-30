// Empacota o mesmo editor em um HTML portátil, sem rede nem credenciais.
import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
const { output } = await build({
  configFile: false,
  plugins: [react()],
  publicDir: false,
  build: {
    rollupOptions: { input: 'src/previa.jsx' },
    write: false,
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
  },
})
const js = output.find((o) => o.type === 'chunk').code
const css = output.find((o) => o.fileName.endsWith('.css')).source
const creditos = await readFile('public/creditos.txt', 'utf8')
await writeFile(
  'oficina-mesa-rpg.html',
  '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Oficina de mapas · Mesa RPG</title><style>' +
    css +
    '</style></head><body><div id="raiz"></div><script type="module">' +
    js.replaceAll('</script', '<\\/script') +
    '</script><template id="creditos">' +
    creditos.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
    '</template></body></html>',
)
