import { ArrowRight, BookOpen, Map, Users, Swords, ChevronRight, Compass } from 'lucide-react'
import { Brasa } from './UI.jsx'
import './inicio.css'

const atalhos = [
  ['salas', 'Minhas salas', 'grupo', Users],
  ['oficina', 'Oficina de mapas', 'floresta', Map],
  ['sistemas', 'Biblioteca de sistemas', 'cartas', BookOpen],
]
export default function Inicio({ eu }) {
  return (
    <div className="capa">
      <div className="paisagem">
        <img src="/cidade-lua.jpg" alt="Uma cidade gótica sob a luz da lua" />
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
          <a className="botao discreto" href="#/oficina">
            <Map />
            Criar mapa
          </a>
        </div>
      </div>
      <nav className="atalhos" aria-label="Acesso rápido">
        {atalhos.map(([url, t, img, I]) => (
          <a key={url} href={'#/' + url}>
            <img src={'/' + img + '.jpg'} alt="" />
            <I />
            <strong>{t}</strong>
            <ChevronRight />
          </a>
        ))}
      </nav>
    </div>
  )
}
