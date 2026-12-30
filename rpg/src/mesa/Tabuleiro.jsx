import { useEffect, useLayoutEffect, useRef, useState, memo } from 'react'
import {
  MousePointer2,
  Brush,
  Pencil,
  Eraser,
  MapPin,
  Magnet,
  Maximize,
  Minimize,
  Scan,
  Plus,
  Minus,
  Grid3X3,
  X,
  Settings2,
} from 'lucide-react'
import { uid, limitar, terrenos, cores } from '../../shared/mapa.js'
import { paisagem, retrato, solo } from './arte.js'
import { Paleta } from './paineis.jsx'

const ferramentas = [
  ['mover', 'Mover mapa e tokens', MousePointer2],
  ['pintar', 'Pintar terreno', Brush],
  ['desenhar', 'Desenhar', Pencil],
  ['apagar', 'Borracha', Eraser],
  ['ping', 'Sinalizar', MapPin],
]
export const encaixar = (p, m, ima, tam = 1) => {
  function eixo(v, max) {
    const borda = tam / 2
    return limitar(ima ? Math.floor(v) + 0.5 : v, borda, max - borda)
  }
  return { x: eixo(p.x, m.colunas), y: eixo(p.y, m.linhas) }
}
function linha(a, b, m, largura, casas) {
  const { colunas: w, linhas: h } = m
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2))
  for (let i = 0; i <= n; i++) {
    const x = Math.floor(a.x + ((b.x - a.x) * i) / n),
      y = Math.floor(a.y + ((b.y - a.y) * i) / n)
    for (let u = x - largura; u <= x + largura; u++)
      for (let v = y - largura; v <= y + largura; v++)
        if (u >= 0 && u < w && v >= 0 && v < h) casas.add(v * w + u)
  }
}
const caminho = (t) =>
  t.pontos.map((p) => p.x + ',' + p.y).join(' ') +
  (t.pontos.length === 1 ? ' ' + (t.pontos[0].x + 0.001) + ',' + t.pontos[0].y : '')
const Traco = memo(({ t }) => (
  <polyline data-traco={t.id} points={caminho(t)} stroke={t.cor} strokeWidth={t.largura} />
))
const Chao = memo(function Chao({ w, casas }) {
  return Object.entries(casas).map(([k, v]) => (
    <i
      key={k}
      className="bloco"
      style={{
        left: 'calc(var(--casa) * ' + (k % w) + ')',
        top: 'calc(var(--casa) * ' + Math.floor(k / w) + ')',
        backgroundImage: 'url(' + solo(v) + ')',
      }}
    />
  ))
})
export function Tabuleiro({
  m,
  enviar,
  prever,
  gesto,
  editar,
  ajustes,
  foco,
  ampliado,
  setAmpliado,
  informar,
}) {
  const opacidade = useRef(m.grade || 24)
  if (m.grade) opacidade.current = m.grade
  const caixa = useRef(),
    chao = useRef(),
    acao = useRef(),
    rel = useRef({}),
    ultimo = useRef(0)
  const [area, setArea] = useState([1, 1]),
    [zoom, setZoom] = useState(1),
    [deslocar, setDeslocar] = useState({ x: 0, y: 0 })
  const [modo, setModo] = useState('mover'),
    [ima, setIma] = useState(true),
    [painel, setPainel] = useState(false)
  const [cor, setCor] = useState(cores[0]),
    [trilho, setTrilho] = useState(0.1),
    [piso, setPiso] = useState(0),
    [raio, setRaio] = useState(0)
  const [rascunho, setRascunho] = useState(null),
    [ecos, setEcos] = useState({}),
    [sinal, setSinal] = useState(null)
  const w = m.colunas,
    h = m.linhas,
    un = Math.min(area[0] / w, area[1] / h) * zoom,
    larg = un * w,
    alt = un * h
  const centralizar = () => {
    setZoom(1)
    setDeslocar({ x: 0, y: 0 })
  }
  const restringir = ({ x, y }, z = zoom) => {
    const margem = z > 1 ? 92 : 0
    const maxX = Math.max(0, ((larg * z) / zoom - area[0]) / 2 + margem),
      maxY = Math.max(0, ((alt * z) / zoom - area[1]) / 2 + margem)
    return { x: limitar(x, -maxX, maxX), y: limitar(y, -maxY, maxY) }
  }
  const pan = restringir(deslocar)
  const ampliar = (z, x = 0, y = 0) => {
    const n = limitar(z, 1, 6)
    setDeslocar(restringir({ x: x + ((pan.x - x) * n) / zoom, y: y + ((pan.y - y) * n) / zoom }, n))
    setZoom(n)
  }
  useLayoutEffect(() => {
    const obs = new ResizeObserver(([e]) => setArea([e.contentRect.width, e.contentRect.height]))
    obs.observe(caixa.current)
    return () => obs.disconnect()
  }, [])
  useEffect(() => {
    const el = caixa.current
    function moverZoom(e) {
      e.preventDefault()
      if (acao.current) return
      const r = el.getBoundingClientRect()
      ampliar(
        zoom * (e.deltaY < 0 ? 1.18 : 1 / 1.18),
        e.clientX - r.x - r.width / 2,
        e.clientY - r.y - r.height / 2,
      )
    }
    el.addEventListener('wheel', moverZoom, { passive: false })
    return () => el.removeEventListener('wheel', moverZoom)
  })
  useEffect(() => {
    if (!foco) return
    const t = m.tokens.find((v) => v.id === foco.id)
    if (!t) return
    const z = Math.max(zoom, 1.6)
    setZoom(z)
    setDeslocar({ x: ((w / 2 - t.x) * un * z) / zoom, y: ((h / 2 - t.y) * un * z) / zoom })
    escolher('mover')
  }, [foco])
  useEffect(() => () => Object.values(rel.current).forEach(clearTimeout), [])
  function mostrar(g) {
    if (!g.id) setSinal(g)
    else setEcos((l) => ({ ...l, [g.id]: g }))
    clearTimeout(rel.current[g.id])
    rel.current[g.id] = setTimeout(
      () => {
        if (!g.id) setSinal(null)
        else setEcos((l) => ({ ...l, [g.id]: null }))
      },
      g.id ? 700 : 1700,
    )
  }
  useEffect(() => {
    if (gesto) mostrar(gesto)
  }, [gesto])
  useEffect(() => {
    setEcos({})
  }, [m.tokens])
  function escolher(n) {
    setModo(n)
    setPainel(['pintar', 'desenhar', 'apagar'].includes(n) && (modo !== n || !painel))
    if (n === 'ping') informar('Toque no mapa para marcar um ponto.')
  }
  function ponto(e) {
    const r = chao.current.getBoundingClientRect()
    return { x: limitar((e.clientX - r.left) / un, 0, w), y: limitar((e.clientY - r.top) / un, 0, h) }
  }
  function iniciar(e) {
    if (acao.current || e.button !== 0) return
    const alvo = e.target.closest('[data-token]'),
      t = alvo && m.tokens.find((v) => v.id === alvo.dataset.token)
    const p = ponto(e),
      traco = e.target.dataset.traco
    if (modo !== 'mover' && !chao.current.contains(e.target)) return
    setPainel(false)
    if (modo === 'ping') {
      const g = { ...p, id: '', autor: 'Você' }
      mostrar(g)
      prever(g)
      return
    }
    if (modo === 'apagar' && traco) {
      enviar({ tipo: 'apagar', id: traco })
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    const a = (acao.current = {
      ponteiro: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      pan,
      inicio: p,
      p,
      t,
      modo,
      casas: new Set(),
      traco: { id: uid(), cor, largura: trilho, pontos: [p] },
    })
    if (modo !== 'mover') arrastar(e)
  }
  function arrastar(e) {
    const a = acao.current
    if (!a || a.ponteiro !== e.pointerId) return
    const p = ponto(e),
      dx = e.clientX - a.x,
      dy = e.clientY - a.y
    if (a.modo === 'mover') {
      if (!a.moveu && Math.hypot(dx, dy) < 4) return
      a.moveu = true
      if (!a.t) {
        setDeslocar(restringir({ x: a.pan.x + dx, y: a.pan.y + dy }))
        return
      }
      a.destino = encaixar({ x: a.t.x + dx / un, y: a.t.y + dy / un }, m, ima, a.t.tamanho)
      if (performance.now() - ultimo.current > 65) {
        prever({ ...a.destino, id: a.t.id })
        ultimo.current = performance.now()
      }
    } else if (a.modo === 'desenhar') {
      const fim = a.traco.pontos.at(-1)
      if (a.traco.pontos.length < 800 && Math.hypot(fim.x - p.x, fim.y - p.y) > 0.035)
        a.traco.pontos.push(p)
    } else linha(a.p, p, m, raio, a.casas)
    a.p = p
    setRascunho({ ...a })
  }
  function terminar(e) {
    const a = acao.current
    if (!a || a.ponteiro !== e.pointerId) return
    if (e.type === 'pointerup') arrastar(e)
    acao.current = null
    setRascunho(null)
    if (e.type !== 'pointerup') return
    if (a.modo === 'mover') {
      if (a.destino) enviar({ tipo: 'mover', id: a.t.id, dados: a.destino })
      else if (a.t) editar(a.t)
    } else if (a.modo === 'desenhar') enviar({ tipo: 'desenhar', traco: a.traco })
    else if (a.casas.size)
      enviar({ tipo: 'pintar', casas: [...a.casas], terreno: a.modo === 'apagar' ? null : piso })
  }
  const estilo = (p) => ({ left: p.x * un, top: p.y * un })
  const fundo = paisagem(m.fundo)
  return (
    <div className="palco">
      <div className="nevoa" style={fundo} />
      <div
        ref={caixa}
        className={'camera ' + modo}
        onPointerDown={iniciar}
        onPointerMove={arrastar}
        onPointerUp={terminar}
        onPointerCancel={terminar}
        onLostPointerCapture={terminar}
      >
        <div
          ref={chao}
          className="chao"
          style={{
            width: larg,
            height: alt,
            left: (area[0] - larg) / 2 + pan.x,
            top: (area[1] - alt) / 2 + pan.y,
            '--casa': un + 'px',
            ...fundo,
          }}
        >
          <Chao w={w} casas={m.casas} />
          {rascunho?.casas.size > 0 &&
            Array.from(rascunho.casas, (k) => (
              <i
                key={k}
                className="bloco rascunho"
                style={{
                  left: (k % w) * un,
                  top: Math.floor(k / w) * un,
                  background: modo === 'apagar' ? '#ed645888' : 'url(' + solo(piso) + ') center/cover',
                }}
              />
            ))}
          <div className="quadricula" style={{ opacity: m.grade / 100 }} />
          <svg
            className="rabiscos"
            width="100%"
            height="100%"
            viewBox={'0 0 ' + w + ' ' + h}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {m.tracos.map((t) => (
              <Traco key={t.id} t={t} />
            ))}
            {rascunho?.modo === 'desenhar' && (
              <polyline points={caminho(rascunho.traco)} stroke={cor} strokeWidth={trilho} />
            )}
          </svg>
          {m.tokens.map((t) => {
            const movendo = rascunho?.t?.id === t.id && rascunho?.destino
            const ponto = movendo || ecos[t.id] || t
            const altura = Math.min(alt * 0.85, Math.max(40, un * t.tamanho * 1.7))
            const largura = Math.min(larg, altura * 0.61)
            const topo = limitar(ponto.y * un - altura * 0.72, 0, Math.max(0, alt - altura - 18))
            return (
              <button
                key={t.id}
                aria-label={'Token ' + t.nome}
                className={'peca' + (movendo ? ' arrastando' : '')}
                data-token={t.id}
                style={{
                  left: limitar(ponto.x * un, largura / 2, larg - largura / 2),
                  top: topo,
                  height: altura,
                  '--aro': t.cor,
                  width: largura,
                }}
                onKeyDown={(e) => {
                  const d = {
                    ArrowUp: [0, -1],
                    ArrowLeft: [-1, 0],
                    ArrowDown: [0, 1],
                    ArrowRight: [1, 0],
                  }[e.key]
                  if (d) {
                    e.preventDefault()
                    enviar({
                      tipo: 'mover',
                      id: t.id,
                      dados: encaixar({ x: t.x + d[0], y: t.y + d[1] }, m, false, t.tamanho),
                    })
                  }
                }}
                onClick={(e) => {
                  if (e.detail === 0) editar(t)
                }}
              >
                <img draggable="false" alt="" src={retrato(t.retrato)} />
                <b>{t.nome}</b>
              </button>
            )
          })}
          {sinal && (
            <span className="sinal" key={sinal.x + '-' + sinal.y} style={estilo(sinal)}>
              <MapPin />
              {sinal.autor}
            </span>
          )}
        </div>
      </div>
      <button className="nome-mapa vidro" onClick={ajustes} title="Configurar mapa">
        <span>{m.nome}</span>
        <Settings2 />
      </button>
      <div className="ferramentas vidro">
        {ferramentas.map(([id, nome, I]) => (
          <button
            key={id}
            aria-label={nome}
            data-dica={nome}
            aria-pressed={id === modo}
            onClick={() => escolher(id)}
          >
            <I />
          </button>
        ))}
        <hr />
        <button
          aria-label="Encaixar na grade"
          data-dica="Encaixar na grade"
          aria-pressed={ima}
          onClick={() => {
            setIma(!ima)
            informar(ima ? 'Movimento livre' : 'Encaixe na grade ativo')
          }}
        >
          <Magnet />
        </button>
        <button
          aria-label="Mostrar grade"
          data-dica="Mostrar grade"
          aria-pressed={!!m.grade}
          onClick={() => enviar({ tipo: 'configurar', grade: m.grade ? 0 : opacidade.current })}
        >
          <Grid3X3 />
        </button>
      </div>
      {painel && (
        <div className="opcoes vidro">
          <div className="lado">
            <strong>{modo === 'pintar' ? 'Terreno' : modo === 'apagar' ? 'Borracha' : 'Pincel'}</strong>
            <button aria-label="Recolher opções" className="icone" onClick={() => setPainel(false)}>
              <X />
            </button>
          </div>
          {modo === 'pintar' && (
            <div className="solos">
              {terrenos.map((t, i) => (
                <button key={t} aria-pressed={piso === i} onClick={() => setPiso(i)}>
                  <i style={paisagem(i)} />
                  {t}
                </button>
              ))}
            </div>
          )}
          {modo === 'apagar' && (
            <p>Toque em um traço para apagá-lo ou arraste sobre o terreno para revelar o fundo.</p>
          )}
          {modo === 'desenhar' ? (
            <>
              <Paleta valor={cor} mudar={setCor} />
              <label>
                Espessura
                <input
                  type="range"
                  min=".05"
                  max=".45"
                  step=".05"
                  value={trilho}
                  onChange={(e) => setTrilho(+e.target.value)}
                />
              </label>
            </>
          ) : (
            <label>
              Tamanho do pincel
              <select value={raio} onChange={(e) => setRaio(+e.target.value)}>
                {[0, 1, 2].map((v) => (
                  <option key={v} value={v}>
                    {v * 2 + 1} × {v * 2 + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      )}
      <div className="escala vidro">
        <button aria-label="Diminuir zoom" disabled={zoom <= 1} onClick={() => ampliar(zoom / 1.25)}>
          <Minus />
        </button>
        <output>{Math.round(zoom * 100)}%</output>
        <button aria-label="Aumentar zoom" disabled={zoom >= 6} onClick={() => ampliar(zoom * 1.25)}>
          <Plus />
        </button>
        <hr />
        <button title="Ajustar mapa" aria-label="Ajustar mapa" onClick={centralizar}>
          <Scan />
        </button>
      </div>
      <button
        className="expandir vidro"
        aria-label={ampliado ? 'Restaurar painel' : 'Ampliar mapa'}
        title={ampliado ? 'Restaurar painel' : 'Ampliar mapa'}
        onClick={() => setAmpliado(!ampliado)}
      >
        {ampliado ? <Minimize /> : <Maximize />}
      </button>
    </div>
  )
}
