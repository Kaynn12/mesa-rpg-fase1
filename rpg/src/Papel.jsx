import { Crown, Swords, ArrowRight, KeyRound } from 'lucide-react'
import { Ornamento } from './UI.jsx'
export function Escolher({ children }) {
  return (
    <div className="escolha">
      <Ornamento />
      <h1>Como você vai jogar?</h1>
      <div className="papeis">
        {[
          ['mestre', 'Mestre', 'Crie salas e prepare os mapas.', Crown],
          ['jogador', 'Jogador', 'Escolha ou crie seu personagem.', Swords],
        ].map(([k, t, desc, I]) => (
          <a key={k} href={'#/' + k}>
            <span>
              <I />
              {t}
              <ArrowRight />
            </span>
            <small>{desc}</small>
          </a>
        ))}
      </div>
      <details className="por-codigo">
        <summary>
          <KeyRound />
          Entrar com código
        </summary>
        {children}
      </details>
    </div>
  )
}
