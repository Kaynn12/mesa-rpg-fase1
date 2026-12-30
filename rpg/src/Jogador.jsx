import {useEffect,useState} from 'react';

export default function Jogador({api}){
 const [lista,setLista]=useState(),[aberto,setAberto]=useState(false),[erro,setErro]=useState(''),[salvando,setSalvando]=useState(false);
 useEffect(()=>{api('/personagens').then(setLista).catch(e=>setErro(e.message))},[]);
 async function salvar(e){
  e.preventDefault();setErro('');setSalvando(true);
  try{const p=await api('/personagens',{nome:new FormData(e.currentTarget).get('nome')});setLista(l=>[p,...(l||[])]);setAberto(false)}
  catch(x){setErro(x.message)}
  setSalvando(false);
 }
 return <><h1>Painel do Jogador</h1>
  <button className="criar" aria-expanded={aberto} onClick={()=>setAberto(!aberto)}><span aria-hidden="true">+</span>Criar seu personagem</button>
  {aberto&&<section><form onSubmit={salvar}><label>Nome do personagem<br/><input name="nome" required maxLength="60" autoFocus/></label><button disabled={salvando}>Salvar personagem</button></form></section>}
  <p className="erro" role="alert">{erro}</p>
  <h2>Meus personagens</h2>
  {lista?.length===0&&<p>Nenhum personagem ainda. Use o botão acima para criar o primeiro.</p>}
  <div className="personagens" aria-live="polite">{lista?.map(p=><article key={p.id}><span aria-hidden="true">{p.nome[0].toUpperCase()}</span>{p.nome}</article>)}</div></>;
}
