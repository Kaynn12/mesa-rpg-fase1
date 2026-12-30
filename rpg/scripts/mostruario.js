// Os arquivos da demonstração são gerados fora do dist de produção.
import { build } from 'vite'
import { readFile, writeFile, readdir } from 'node:fs/promises'
import react from '@vitejs/plugin-react'
const imagens = {}
for (const arquivo of await readdir('public/cenarios')) {
  const bytes = await readFile('public/cenarios/' + arquivo)
  imagens['/cenarios/' + arquivo] = 'data:image/webp;base64,' + bytes.toString('base64')
}
const { output } = await build({
  configFile: false,
  plugins: [react()],
  publicDir: 'public',
  build: {
    rollupOptions: { input: 'src/mostruario.jsx' },
    write: false,
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
  },
})
const js = output.find((x) => x.type === 'chunk').code
const css = output.find((x) => x.fileName.endsWith('.css')).source
const licenca = (await readFile('public/creditos.txt', 'utf8'))
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; connect-src data: blob:"><title>Mesa RPG · Prévia local</title></head><body><div id="raiz"></div><script type="module">
const fundos=${JSON.stringify(imagens)}
for(const k of Object.keys(fundos)){
 const bytes=Uint8Array.from(atob(fundos[k].split(',')[1]),c=>c.charCodeAt(0))
 fundos[k]=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
}
const substituir=s=>s.replace(/\\/cenarios\\/[a-z0-9-]+\\.webp/g,k=>fundos[k])
const folha=document.createElement('style')
folha.textContent=substituir(${JSON.stringify(css)})
document.head.appendChild(folha)
function resolver(el){
 if(el instanceof HTMLImageElement&&fundos[el.getAttribute('src')])el.src=fundos[el.getAttribute('src')]
 const bg=el.getAttribute('style')
 if(bg?.includes('/cenarios/'))el.setAttribute('style',substituir(bg))
}
new MutationObserver(mudancas=>{for(const m of mudancas){
 if(m.type==='attributes')resolver(m.target)
 for(const n of m.addedNodes)if(n.nodeType===1){resolver(n);n.querySelectorAll('img,[style]').forEach(resolver)}
}}).observe(document.getElementById('raiz'),{childList:true,subtree:true,attributes:true,attributeFilter:['src','style']})
;(()=>{${js.replaceAll('</script', '<\\/script')}})()
</script><template id="creditos">${licenca}</template></body></html>`
await writeFile('previa-mesa-rpg.html', html)
