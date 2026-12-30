import { ArrowRight, BookOpen, Map, Anvil, Users, Swords, ChevronRight, Compass } from 'lucide-react'
import { Brasa } from './UI.jsx'
import './inicio.css'

const atalhos = [
  ['salas', 'Minhas salas', 'taverna', Users],
  ['oficina', 'Oficinas', 'forja', Anvil],
  ['sistemas', 'Biblioteca de sistemas', 'acervo', BookOpen],
]
export default function Inicio({ eu }) {
  return (
    <div className="capa">
      <div className="paisagem">
        <img
          src="/cenarios/torre.webp"
          alt="Mesa com dados e miniaturas diante de um castelo sob a lua"
        />
        <Brasa />
      </div>
      <div className="convocacao">
        <div className="chapeu">
          <Compass /> RPG de mesa online
          <i />
        </div>
        <h1>
          A mesa
          <br />
          <em>está posta.</em>
        </h1>
        <p>Reúna seus amigos, dê vida aos personagens e explore o mesmo mapa em tempo real.</p>
        <div className="chamadas">
          <a className="botao ouro" href={eu ? '#/escolher' : '#/login'}>
            <Swords />
            {eu ? 'Iniciar sessão' : 'Entrar ou criar conta'}
            <ArrowRight />
          </a>
          <a className="botao discreto" href="#/oficina/mapas">
            <Map />
            Criar mapa
          </a>
        </div>
      </div>
      <nav className="atalhos" aria-label="Acesso rápido">
        {atalhos.map(([url, t, img, I]) => (
          <a key={url} href={'#/' + url}>
            <img src={'/cenarios/' + img + '.webp'} alt="" />
            <I />
            <strong>{t}</strong>
            <ChevronRight />
          </a>
        ))}
      </nav>
    </div>
  )
}
