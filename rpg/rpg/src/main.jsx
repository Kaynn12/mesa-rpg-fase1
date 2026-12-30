import {useEffect,useState} from 'react';import {createRoot} from 'react-dom/client';import {io} from 'socket.io-client';import './estilos.css';
import Inicio from './Inicio.jsx';
import Legal from './Legal.jsx';
import Jogador,{Selecionar} from './Jogador.jsx';
import {Escolher,Painel} from './Papel.jsx';

async function api(url,corpo,method=corpo?'POST':'GET'){
 const r=await fetch('/api'+url,{method,headers:{'Content-Type':'application/json'},body:corpo&&JSON.stringify(corpo)});
 const d=await r.json();if(!r.ok)throw new Error(d.erro);return d;
}
const ir=h=>{location.hash=h};
function Formulario({enviar,botao,children}){
 const [erro,setErro]=useState('');
 return <form onSubmit={async e=>{e.preventDefault();const f=e.currentTarget;setErro('');try{await enviar(Object.fromEntries(new FormData(f)));f.reset()}catch(x){setErro(x.message)}}}>
  {children}<button>{botao}</button><p className="erro" role="alert">{erro}</p></form>;
}
const Campo=({nome,rotulo,...p})=><label>{rotulo}<br/><input name={nome} required {...p}/></label>;

const AVISOS={'sem-config':'Essa conexão ainda não foi configurada pelo dono do site.',falhou:'Não foi possível conectar. Tente de novo.','sem-email':'A conta escolhida não tem e-mail verificado.','use-senha':'Esse e-mail já tem senha. Entre com e-mail e senha.'};
function Login({aoEntrar}){
 const [novo,setNovo]=useState(false);
 return <><div className="login-fundo" aria-hidden="true"/><section className="login"><h1>{novo?'Criar conta':'Entrar'}</h1>
  <Formulario botao={novo?'Criar conta':'Entrar'} enviar={async d=>aoEntrar(await api(novo?'/cadastro':'/login',d),novo)}>
      <Campo nome="email" rotulo="E-mail" type="email" autoComplete="email"/>
   <Campo nome="senha" rotulo="Senha (mínimo 8 caracteres)" type="password" minLength="8" autoComplete={novo?'new-password':'current-password'}/>
  </Formulario>
  <button onClick={()=>setNovo(!novo)}>{novo?'Já tenho conta':'Quero me cadastrar'}</button>
  <div className="social"><p>Ou conecte com</p><a href="/auth/google">Google</a><a href="/auth/discord">Discord</a>
   <p role="alert">{AVISOS[location.hash.split('/')[2]]}</p></div></section></>;
}
function Salas(){
 const [salas,setSalas]=useState(),[sistemas,setSistemas]=useState([]),[erro,setErro]=useState('');
 useEffect(()=>{Promise.all([api('/salas'),api('/sistemas')]).then(([a,b])=>{setSalas(a);setSistemas(b)}).catch(e=>setErro(e.message))},[]);
 return <><h1>Minhas Salas</h1><p className="erro" role="alert">{erro}</p>
  <ul>{salas?.map(s=><li key={s.id}><a href={'#/sala/'+s.id}>{s.nome}</a><span className="fraco">{s.sistema}</span></li>)}</ul>
  {salas?.length===0&&<p>Nenhuma sala ainda. Crie uma ou entre com um código.</p>}
  <section><h2>Entrar com código</h2><Formulario botao="Entrar na sala" enviar={async d=>ir('#/sala/'+(await api('/salas/entrar',d)).id)}><Campo nome="codigo" rotulo="Código de convite" maxLength="8"/></Formulario></section>
  <section><h2>Criar sala como Mestre</h2>
  {sistemas.length?<Formulario botao="Criar sala" enviar={async d=>ir('#/sala/'+(await api('/salas',d)).id)}>
    <Campo nome="nome" rotulo="Nome da sala" maxLength="60"/>
    <label>Sistema<br/><select name="sistema">{sistemas.map(s=><option key={s.id} value={s.id}>{s.nome}</option>)}</select></label>
   </Formulario>:<p>Antes, <a href="#/sistemas">cadastre um sistema</a>.</p>}</section></>;
}
const ABAS=['Codex','Regras','Arquétipos','Campanha','Arquivo Visual'];
function Biblioteca(){
 const [lista,setLista]=useState([]),[aberto,setAberto]=useState(),[aba,setAba]=useState(ABAS[0]),[erro,setErro]=useState('');
 const carregar=()=>api('/sistemas').then(setLista).catch(e=>setErro(e.message));
 useEffect(()=>{carregar()},[]);
 return <><h1>Biblioteca de Sistemas</h1><p className="erro" role="alert">{erro}</p>
  <ul>{lista.map(s=><li key={s.id}>{s.nome}<button onClick={()=>setAberto(s)}>Abrir {s.nome}</button></li>)}</ul>
  {aberto&&<section><h2>{aberto.nome}</h2>{ABAS.map(a=><button key={a} aria-pressed={a===aba} onClick={()=>setAba(a)}>{a}</button>)}
   <p>{aba} está vazio. O editor para preencher esta aba chega na Fase 5.</p></section>}
  <section><h2>Novo sistema</h2><Formulario botao="Cadastrar sistema" enviar={async d=>{await api('/sistemas',d);await carregar()}}><Campo nome="nome" rotulo="Nome do sistema" maxLength="60"/></Formulario></section></>;
}
function Sala({id,eu}){
 const [sala,setSala]=useState(),[gente,setGente]=useState([]),[estado,setEstado]=useState('Conectando…'),[aviso,setAviso]=useState('');
 useEffect(()=>{let s,fim=false;
  api('/salas/'+id).then(d=>{if(fim)return;setSala(d);s=io();
   s.on('connect',()=>s.emit('sala:entrar',id,ok=>setEstado(ok?'Conectado':'Sem acesso')));
   s.on('disconnect',()=>setEstado('Reconectando…'));
   s.on('participantes',setGente);
   s.on('removido',()=>{setSala(null);setGente([]);setAviso('O Mestre removeu você desta sala.')});
  }).catch(e=>setAviso(e.message));
  return()=>{fim=true;s?.disconnect()};
 },[id]);
 if(!sala)return <p role="status">{aviso||'Carregando…'}</p>;
 const mestre=sala.mestre===eu.id,link=location.origin+'/#/convite/'+sala.codigo;
 return <><h1>{sala.nome}</h1><p className="fraco" role="status">{sala.sistema}. {estado}</p>
  <section><h2>Convite</h2><div className="codigo">{sala.codigo}</div><p style={{wordBreak:'break-all'}}>{link}</p>
   <button onClick={()=>navigator.clipboard.writeText(link).then(()=>setAviso('Link copiado.'),()=>setAviso('Copie o link acima manualmente.'))}>Copiar link</button><p role="status">{aviso}</p></section>
  <section><h2>Participantes</h2><ul aria-live="polite">{gente.map(p=><li key={p.id}><span>{p.nome}{p.personagem&&` como ${p.personagem}`}{p.id===sala.mestre&&' (Mestre)'}</span><span>{p.online?'● presente':'○ ausente'}</span>
   {mestre&&p.id!==eu.id&&<button onClick={()=>api(`/salas/${id}/membros/${p.id}`,null,'DELETE').catch(e=>setAviso(e.message))}>Remover {p.nome}</button>}</li>)}</ul></section></>;
}
function Convite({codigo}){
 const [erro,setErro]=useState('');
 useEffect(()=>{api('/salas/entrar',{codigo}).then(s=>ir('#/sala/'+s.id)).catch(e=>setErro(e.message))},[codigo]);
 return <p role="status">{erro||'Entrando na sala…'}</p>;
}
function App(){
 const [eu,setEu]=useState(),[rota,setRota]=useState(location.hash);
 useEffect(()=>{const f=()=>setRota(location.hash);addEventListener('hashchange',f);api('/eu').then(setEu,()=>setEu(null));return()=>removeEventListener('hashchange',f)},[]);
 if(eu===undefined)return <main>Carregando…</main>;
 const [,pagina,arg]=rota.split('/');
 let tela;
 if(!eu&&['login','escolher','mestre','jogador','selecionar','perfil','salas','sala','sistemas','convite'].includes(pagina)) tela=<Login aoEntrar={(u,criou)=>{setEu(u);if(criou&&pagina!=='convite')ir('#/escolher');else if(pagina==='login')ir('#/salas')}}/>;
 else if(pagina==='privacidade'||pagina==='termos') tela=<Legal key={pagina} tipo={pagina}/>;
 else if(pagina==='escolher') tela=<Escolher><Formulario botao="Entrar na sala" enviar={async d=>ir('#/sala/'+(await api('/salas/entrar',d)).id)}><Campo nome="codigo" rotulo="Código de convite" maxLength="8"/></Formulario></Escolher>;
 else if(pagina==='selecionar') tela=<Selecionar api={api} id={arg}/>;
 else if(pagina==='jogador') tela=<Jogador api={api}/>;
 else if(pagina==='mestre'||pagina==='jogador') tela=<Painel nome={pagina==='mestre'?'Mestre':'Jogador'}/>;
 else if(pagina==='novidades') tela=<><h1>Novidades</h1><p>Ainda não há novidades. Envie os textos no chat para publicá-los aqui.</p></>;
 else if(pagina==='perfil'&&eu) tela=<><h1>Perfil</h1><p>{eu.nome}</p><button onClick={()=>api('/sair',{}).then(()=>{setEu(null);ir('#/')})}>Sair</button></>;
 else if(pagina==='salas'||(pagina==='login'&&eu)) tela=<Salas/>;
 else if(pagina==='sala') tela=<Sala key={arg} id={arg} eu={eu}/>;
 else if(pagina==='sistemas') tela=<Biblioteca/>;
 else if(pagina==='convite') tela=<Convite codigo={arg}/>;
 else tela=<Inicio eu={eu}/>;
 return <><header><a className="logo" href="#/" onClick={()=>scrollTo(0,0)}><img src="/logo.jpg" alt="Logo K, voltar ao início" width="52" height="52"/></a><nav aria-label="Principal">
  <a href="#/" onClick={()=>scrollTo(0,0)}>Início</a>
  <a href="#/novidades">Novidades</a>
  {eu&&<a href="#/sistemas">Sistemas de Jogo</a>}
  <a href={eu?'#/perfil':'#/login'}>{eu?'Perfil':'Entrar'}</a>
 </nav></header><main>{tela}</main></>;
}
createRoot(document.getElementById('raiz')).render(<App/>);
