// node juego/de-que-hablamos/servidor/test.mjs — prueba el servidor con una API simulada (no gasta).
import {readFileSync} from 'node:fs';import A from 'node:assert';
import w,{SECRETOS} from './worker.js';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const RETOS=new Function(h.slice(h.indexOf('const RETOS='),h.indexOf('const TEXTO='))+';return RETOS')();
A.deepEqual(SECRETOS,RETOS.map(R=>({sol:R.sol.join(''),lista:R.lista.map(x=>x[1]+': '+x[2]).join('\n'),nota:R.nota,visibles:R.visibles.map(v=>R.lista.find(x=>x[0]===v)[1]).join(', ')})));
const O='https://spyder-cripto.github.io';let kv={},api,enviado,llamadas=0;
const texto=(t,s='end_turn')=>()=>Response.json({stop_reason:s,content:[{type:'thinking',thinking:''},{type:'text',text:t}]});
globalThis.fetch=async(u,o)=>{llamadas++;enviado={u,o,b:JSON.parse(o.body)};return api()};
console.error=()=>{};
const env={ANTHROPIC_API_KEY:'k',MODELO:'m',MAX_DIA:'9',MAX_JUGADOR:'6',CUENTA:{get:async k=>kv[k]?JSON.parse(kv[k]):null,put:async(k,v)=>{kv[k]=v}}};
const pide=async(cuerpo,{ip='1',origen=O,metodo='POST',e=env}={})=>{const r=await w.fetch(new Request('https://x.dev',{method:metodo,headers:{origin:origen,'cf-connecting-ip':ip},body:metodo==='POST'?(typeof cuerpo==='string'?cuerpo:JSON.stringify(cuerpo)):undefined}),e);return [r.status,r.status===204?null:await r.json(),r]};
const q={reto:0,pregunta:'¿Es "música"?'};
// Rechazos: no llaman a la API ni gastan cupo.
api=texto('{"respuesta":"si"}');
A.equal((await pide(q,{origen:'https://otro.com'}))[0],403);
A.equal((await pide(null,{metodo:'GET'}))[0],405);
const pre=await pide(null,{metodo:'OPTIONS'});A.equal(pre[0],204);A.equal(pre[2].headers.get('access-control-allow-origin'),O);
for(const c of ['{',{},null,{reto:5,pregunta:'a'},{reto:'0',pregunta:'a'},{reto:0,pregunta:' '},{reto:0,pregunta:'a'.repeat(121)}])A.equal((await pide(c))[0],400);
A.equal((await pide(q,{e:{...env,CUENTA:undefined}}))[0],502);
A.equal(llamadas,0);
// Respuestas.
A.deepEqual((await pide(q)).slice(0,2),[200,{respuesta:'si'}]);
A.equal(enviado.b.messages[0].content,JSON.stringify(q.pregunta));A(enviado.b.system.includes('Eurovisión'));A.equal(enviado.b.model,'m');A.equal(enviado.o.headers['x-api-key'],'k');
api=texto('{"respuesta":"No_valida"}');A.deepEqual((await pide({...q,reto:1}))[1],{respuesta:'no_valida'});A(enviado.b.system.includes('Olímpicos'));
for(const f of [texto('{"resp','max_tokens'),texto('','refusal'),texto('{"respuesta":"quizá"}'),()=>new Response('clave k mala',{status:401})]){api=f;const r=await pide(q);A.equal(r[0],502);A.deepEqual(r[1],{error:'servidor'})}
// Cupos: 6 por jugador y 9 en total.
api=texto('{"respuesta":"no"}');let n=llamadas;
A.equal((await pide(q))[0],429);
for(let i=0;i<3;i++)A.equal((await pide(q,{ip:'2'}))[0],200);
A.equal((await pide(q,{ip:'3'}))[0],429);A.equal(llamadas,n+3);
A(!JSON.stringify(kv).includes('"1"'));
console.log('OK');
