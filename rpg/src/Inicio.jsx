import {useEffect,useRef} from 'react';import './inicio.css';

export default function Inicio({eu}){
 const capa=useRef(null);
 useEffect(()=>{
  const mover=()=>{const el=capa.current,r=el.getBoundingClientRect();
   const p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));el.style.setProperty('--p',p)};
  mover();addEventListener('scroll',mover,{passive:true});addEventListener('resize',mover);
  return()=>{removeEventListener('scroll',mover);removeEventListener('resize',mover)};
 },[]);
 return <><div className="capa" ref={capa}><div className="capa-fixa">
  <img src="/fundo.jpg" alt="Vale com castelos, exércitos e dragões voando ao pôr do sol"/>
  <div className="capa-titulo"><h1>A mesa está posta</h1><p>Role a página para explorar.</p></div>
  <nav className="capa-opcoes" aria-label="Opções">
   {eu&&<a href="#/escolher" onClick={()=>scrollTo(0,0)}>Iniciar sessão</a>}
   <a href={eu?'#/salas':'#/login'}>{eu?'Minhas Salas':'Entrar ou criar conta'}</a>
   {eu&&<a href="#/sistemas">Biblioteca de Sistemas</a>}
   {!eu&&<><a href="#/salas">Minhas Salas</a><a href="#/sistemas">Biblioteca de Sistemas</a></>}
  </nav>
 </div></div>
 <footer className="rodape"><a href="#/privacidade">Política de Privacidade</a><a href="#/termos">Termos de Serviço</a></footer></>;
}
