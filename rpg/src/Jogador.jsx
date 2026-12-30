import {useEffect,useState} from 'react';
const BASE=['Força','Fortitude','Agilidade','Intelecto','Vigor'];

async function reduzir(arquivo){
 const img=await createImageBitmap(arquivo),e=Math.min(1,700/Math.max(img.width,img.height));
 const c=document.createElement('canvas');c.width=Math.round(img.width*e);c.height=Math.round(img.height*e);
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/png');
}
function Ficha({api,aoSalvar}){
 const [foto,setFoto]=useState(''),[nome,setNome]=useState(''),[erro,setErro]=useState(''),[salvando,setSalvando]=useState(false);
 const [atributos,setAtributos]=useState(BASE.map((n,i)=>({id:i,nome:n,valor:'',fixo:true})));
 const mudar=(id,campo,v)=>setAtributos(l=>l.map(a=>a.id===id?{...a,[campo]:v}:a));
 async function escolher(e){
  const f=e.target.files[0];if(!f)return;setErro('');
  try{setFoto(await reduzir(f))}catch{setErro('Não consegui abrir essa imagem.')}
 }
 async function salvar(e){
  e.preventDefault();setErro('');setSalvando(true);
  try{aoSalvar(await api('/personagens',{nome,foto,atributos:atributos.map(({nome,valor})=>({nome,valor}))}))}
  catch(x){setErro(x.message);setSalvando(false)}
 }
 return <form className="ficha" onSubmit={salvar}>
  <label className="foto">{foto?<img src={foto} alt="Seu personagem"/>:<span>Foto<br/><small>Toque para enviar um PNG sem fundo</small></span>}
   <input type="file" accept="image/png" onChange={escolher}/></label>
  <label>Nome do personagem<br/><input value={nome} onChange={e=>setNome(e.target.value)} required maxLength="60"/></label>
  <div className="atributos">{atributos.map(a=><div key={a.id} className="atributo">
   {a.fixo?<label htmlFor={'v'+a.id}>{a.nome}</label>:<input className="novo" aria-label="Nome do atributo" placeholder="Atributo" required maxLength="30" value={a.nome} onChange={e=>mudar(a.id,'nome',e.target.value)}/>}
   <input id={'v'+a.id} className="valor" type="number" min="-999" max="999" aria-label={'Valor de '+(a.nome||'novo atributo')} value={a.valor} onChange={e=>mudar(a.id,'valor',e.target.value)}/>
   {!a.fixo&&<button type="button" aria-label={'Remover '+(a.nome||'atributo')} onClick={()=>setAtributos(l=>l.filter(x=>x.id!==a.id))}>×</button>}
  </div>)}</div>
  <button type="button" disabled={atributos.length>=30} onClick={()=>setAtributos(l=>[...l,{id:Date.now(),nome:'',valor:''}])}>+ Adicionar mais atributos</button>
  <p className="fraco">Adicione atributos conforme as regras do seu Mestre.</p>
  <button disabled={salvando}>{salvando?'Salvando…':'Salvar personagem'}</button>
  <p className="erro" role="alert">{erro}</p></form>;
}
export default function Jogador({api}){
 const [lista,setLista]=useState(),[aberto,setAberto]=useState(false),[erro,setErro]=useState(''),[versao,setVersao]=useState(0);
 useEffect(()=>{api('/personagens').then(setLista).catch(e=>setErro(e.message))},[]);
 return <><h1>Painel do Jogador</h1>
  <button className="criar" aria-expanded={aberto} onClick={()=>setAberto(!aberto)}><span aria-hidden="true">+</span>Criar seu personagem</button>
  <div className={aberto?'gaveta aberta':'gaveta'}><div><section><Ficha key={versao} api={api} aoSalvar={p=>{setLista(l=>[p,...(l||[])]);setAberto(false);setVersao(v=>v+1)}}/></section></div></div>
  <p className="erro" role="alert">{erro}</p>
  <h2>Meus personagens</h2>
  {lista?.length===0&&<p>Nenhum personagem ainda. Use o botão acima para criar o primeiro.</p>}
  <div className="personagens" aria-live="polite">{lista?.map(p=><article key={p.id}>
   {p.dados?.foto?<img src={p.dados.foto} alt=""/>:<span aria-hidden="true">{p.nome[0].toUpperCase()}</span>}<strong>{p.nome}</strong>
   {p.dados?.atributos?.map((a,i)=><small key={i}>{a.nome}: {a.valor===''?'-':a.valor}</small>)}</article>)}</div></>;
}
