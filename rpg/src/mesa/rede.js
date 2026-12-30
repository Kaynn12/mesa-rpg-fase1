import { useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { aplicar } from '../../shared/mapa.js'

export function useRede(id, api, inicial) {
  const socket = useRef(null),
    atual = useRef(inicial),
    timer = useRef()
  const [dados, setDados] = useState(inicial),
    [sala, setSala] = useState(null),
    [gente, setGente] = useState([])
  const [estado, setEstado] = useState('Conectando…'),
    [aviso, setAviso] = useState(''),
    [erro, setErro] = useState('')
  const [pendentes, setPendentes] = useState(0),
    [gesto, setGesto] = useState(null)
  const informar = (msg) => {
    clearTimeout(timer.current)
    setAviso(msg)
    timer.current = setTimeout(() => setAviso(''), 3800)
  }
  const atualizar = (d) => {
    if (atual.current?.cena !== d?.cena) setGesto(null)
    atual.current = d
    setDados(d)
  }
  useEffect(() => {
    if (inicial) return () => clearTimeout(timer.current)
    let fim = false
    api('/salas/' + id)
      .then((r) => {
        if (fim) return
        setSala(r)
        const s = (socket.current = io({ autoConnect: false }))
        s.on('connect', () =>
          s.emit('sala:entrar', id, (ok) => {
            if (!ok) {
              setErro('Não foi possível entrar nesta sala.')
              s.disconnect()
            }
          }),
        )
        s.on('disconnect', () => setEstado('Reconectando…'))
        s.on('connect_error', (e) => {
          if (e.message === 'sem sessão') setErro('Entre novamente na sua conta.')
          else setEstado('Reconectando…')
        })
        s.on('participantes', setGente)
        s.on('removido', () => {
          setErro('O Mestre removeu você desta sala.')
          setGente([])
          atualizar(null)
          s.disconnect()
        })
        s.on('mapa:estado', (d) => {
          atualizar(d)
          setEstado('Ao vivo')
        })
        s.on('mapa:gesto', (g) => {
          if (g.cena === atual.current?.cena) setGesto(g)
        })
        s.on('mapa:alteracao', ({ versao, cena, acao }) => {
          const d = atual.current
          if (!d || versao <= d.versao) return
          if (versao !== d.versao + 1) {
            setEstado('Sincronizando…')
            s.emit('mapa:ler')
            return
          }
          try {
            atualizar({ versao, cena, mapa: aplicar(d.mapa, acao).mapa })
          } catch {
            setEstado('Sincronizando…')
            s.emit('mapa:ler')
          }
        })
        s.connect()
      })
      .catch((e) => setErro(e.message))
    return () => {
      fim = true
      clearTimeout(timer.current)
      socket.current?.disconnect()
    }
  }, [id])
  function enviar(acao) {
    const d = atual.current
    if (inicial) {
      try {
        const novo = {
          versao: d.versao + 1,
          cena: d.cena + Number(acao.tipo === 'substituir'),
          mapa: aplicar(d.mapa, acao).mapa,
        }
        atualizar(novo)
        try {
          localStorage.setItem('mesa-oficina-v1', JSON.stringify(novo.mapa))
        } catch {
          informar('Use Exportar para guardar o mapa neste dispositivo.')
        }
      } catch (e) {
        informar(e.message)
        return false
      }
      return true
    }
    const s = socket.current
    if (!s?.connected || estado !== 'Ao vivo') {
      informar('Aguarde a reconexão para editar.')
      return false
    }
    setPendentes((n) => n + 1)
    s.timeout(12000).emit('mapa:acao', { versao: d.versao, cena: d.cena, acao }, (falha, msg) => {
      setPendentes((n) => Math.max(0, n - 1))
      if (falha) {
        informar('Sem confirmação. Verifique a alteração ao reconectar.')
        if (s.connected) s.emit('mapa:ler')
      } else if (msg) informar(msg)
    })
    return true
  }
  function prever(g) {
    if (socket.current?.connected) socket.current.volatile.emit('mapa:gesto', { ...g, cena: dados.cena })
  }
  return { dados, sala, gente, estado, pendentes, erro, informar, aviso, enviar, prever, gesto }
}
