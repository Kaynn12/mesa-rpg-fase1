import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
export function Marca({ simples = false }) {
  return (
    <div className="marca">
      <svg
        width="46"
        height="50"
        viewBox="0 0 60 66"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path d="M30 2 56 33 30 64 4 33Z M30 10 50 33 30 56 10 33Z" strokeWidth=".8" />
        <circle cx="30" cy="33" r="24" strokeDasharray="30 7.7" strokeWidth=".7" />
        <path
          stroke="none"
          fill="currentColor"
          d="M20 19H31L27 22V33L38 22 35 19H46L41 22 31 32 40 44 44 47H32L35 44 27 34V44L30 47H19L23 44V22ZM30 0 33 7 30 14 27 7ZM30 52 33 59 30 66 27 59ZM0 33 6 30 12 33 6 36ZM60 33 54 30 48 33 54 36Z"
        />
      </svg>
      {!simples && (
        <b>
          Mesa <em>RPG</em>
        </b>
      )}
    </div>
  )
}
export function Ornamento() {
  return (
    <div className="ornamento" aria-hidden="true">
      <i />✦<i />
    </div>
  )
}
export function Brasa() {
  return (
    <div className="brasa" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 73) % 100) + '%',
            animationDuration: 9 + (i % 8) + 's',
            animationDelay: -i * 1.97 + 's',
          }}
        />
      ))}
    </div>
  )
}
export function Modal({ titulo, fechar, children }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault()
        fechar()
      }}
      onClick={(e) => {
        if (e.target === ref.current) fechar()
      }}
    >
      <div className="dialogo">
        <div className="lado">
          <h2>{titulo}</h2>
          <button className="icone" onClick={fechar} aria-label="Fechar">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
