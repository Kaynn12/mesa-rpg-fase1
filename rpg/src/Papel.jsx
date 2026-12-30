import {useEffect} from 'react';
export function Escolher({children}){
 useEffect(()=>{
  const mover=()=>{const max=document.documentElement.scrollHeight-innerHeight;document.documentElement.style.setProperty('--desce',max>0?Math.min(1,scrollY/max):0)};
  mover();addEventListener('scroll',mover,{passive:true});return()=>removeEventListener('scroll',mover);
 },[]);
 return <><div className="escolha-fundo" aria-hidden="true"/><h1 style={{textAlign:'center'}}>Como você vai jogar?</h1>
  <div className="papeis"><a href="#/mestre"><span>Mestre</span></a><a href="#/jogador"><span>Jogador</span></a></div>
  <details className="por-codigo"><summary>Entrar com código</summary>{children}</details></>;
}
export function Painel({nome}){
 return <><h1>Painel do {nome}</h1><p>Este painel ainda está vazio. Descreva no chat o que ele deve ter.</p><a href="#/escolher">Voltar à escolha</a></>;
}
