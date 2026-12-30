import {randomBytes} from 'crypto';
const SITE=process.env.RENDER_EXTERNAL_URL||'http://localhost:3000';
const P={
 google:{id:process.env.GOOGLE_ID,segredo:process.env.GOOGLE_SEGREDO,escopo:'openid email profile',
  auth:'https://accounts.google.com/o/oauth2/v2/auth',token:'https://oauth2.googleapis.com/token',eu:'https://openidconnect.googleapis.com/v1/userinfo',
  ler:d=>({email:d.email,ok:d.email_verified,nome:d.name})},
 discord:{id:process.env.DISCORD_ID,segredo:process.env.DISCORD_SEGREDO,escopo:'identify email',
  auth:'https://discord.com/oauth2/authorize',token:'https://discord.com/api/oauth2/token',eu:'https://discord.com/api/users/@me',
  ler:d=>({email:d.email,ok:d.verified,nome:d.global_name||d.username})}
};
export default function oauth(app,q,darSessao){
 const volta=n=>`${SITE}/auth/${n}/volta`,erro=(res,c)=>res.redirect('/#/login/'+c);
 app.get('/auth/:nome',(req,res)=>{
  const n=req.params.nome,p=Object.hasOwn(P,n)&&P[n];
  if(!p||!p.id||!p.segredo) return erro(res,'sem-config');
  const state=randomBytes(16).toString('hex');
  res.cookie('estado',state,{httpOnly:true,sameSite:'lax',secure:SITE.startsWith('https'),maxAge:6e5});
  res.redirect(p.auth+'?'+new URLSearchParams({client_id:p.id,redirect_uri:volta(n),response_type:'code',scope:p.escopo,state}));
 });
 app.get('/auth/:nome/volta',async(req,res)=>{
  const n=req.params.nome,p=Object.hasOwn(P,n)&&P[n],{code,state}=req.query;
  if(!p||!code||!state||state!==req.cookies.estado) return erro(res,'falhou');
  res.clearCookie('estado');
  const t=await(await fetch(p.token,{method:'POST',body:new URLSearchParams({client_id:p.id,client_secret:p.segredo,grant_type:'authorization_code',code:String(code),redirect_uri:volta(n)})})).json();
  if(!t.access_token) return erro(res,'falhou');
  const d=p.ler(await(await fetch(p.eu,{headers:{Authorization:'Bearer '+t.access_token}})).json());
  if(!d.email||d.ok!==true) return erro(res,'sem-email');
  const email=d.email.toLowerCase();
  const novo=await q("INSERT INTO usuarios(nome,email,senha) VALUES($1,$2,'') ON CONFLICT DO NOTHING RETURNING id",[String(d.nome||'Jogador').slice(0,60),email]);
  const [u]=await q('SELECT id,nome,senha FROM usuarios WHERE email=$1',[email]);
  if(u.senha) return erro(res,'use-senha');
  darSessao(res,u);res.redirect(novo.length?'/#/escolher':'/#/salas');
 });
}
