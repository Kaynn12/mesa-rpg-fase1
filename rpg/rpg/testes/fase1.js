// Com o servidor no ar: npm test  (opcional: URL=https://seu-site npm test)
import {io} from 'socket.io-client';import assert from 'assert/strict';
const URL_=process.env.URL||'http://localhost:3000';
async function usuario(nome){
 let cookie='';
 const req=async(rota,corpo,method=corpo?'POST':'GET')=>{const r=await fetch(URL_+'/api'+rota,{method,headers:{'Content-Type':'application/json',cookie},body:corpo&&JSON.stringify(corpo)});cookie=r.headers.get('set-cookie')?.split(';')[0]||cookie;return{status:r.status,d:await r.json()}};
 const {d}=await req('/cadastro',{nome,email:`${nome}${Date.now()}@teste.local`,senha:'senha-de-teste'});
 return{id:d.id,req,entrar:sala=>new Promise(ok=>{const s=io(URL_,{extraHeaders:{cookie},transports:['websocket']});s.on('connect',()=>s.emit('sala:entrar',sala,r=>ok({s,r})))})};
}
const [m,a,b]=[await usuario('mestre'),await usuario('ana'),await usuario('beto')];
const sis=(await m.req('/sistemas',{nome:'Teste'})).d;
const {id}=(await m.req('/salas',{nome:'Teste',sistema:sis.id})).d;
assert.equal((await a.req('/salas/'+id)).status,403);
const {codigo}=(await m.req('/salas/'+id)).d;
await a.req('/salas/entrar',{codigo});await b.req('/salas/entrar',{codigo});
const con=[await m.entrar(id),await a.entrar(id),await b.entrar(id)];
assert(con.every(c=>c.r));
assert.equal((await a.req(`/salas/${id}/membros/${b.id}`,null,'DELETE')).status,403);
assert.equal((await m.req(`/salas/${id}/membros/${b.id}`,null,'DELETE')).status,200);
assert.equal((await b.req('/salas/'+id)).status,403);
con.forEach(c=>c.s.disconnect());console.log('Fase 1: OK');process.exit(0);
