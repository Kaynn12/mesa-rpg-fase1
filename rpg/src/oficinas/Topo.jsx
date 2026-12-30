import { ArrowLeft } from 'lucide-react'
export function Topo({ titulo, children }) {
  return (
    <>
      <a className="chapeu voltar-oficina" href="#/oficina">
        <ArrowLeft />
        Todas as oficinas
      </a>
      <div className="lado titulo-pagina">
        <h1>{titulo}</h1>
        {children}
      </div>
    </>
  )
}
