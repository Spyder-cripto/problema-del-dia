// node juego/de-que-hablamos/test.mjs — respuestas a las preguntas libres.
import {readFileSync} from 'node:fs';import assert from 'node:assert';
const {TEMAS,entiende}=new Function(readFileSync(new URL('./preguntas.js',import.meta.url),'utf8')+';return {TEMAS,entiende}')();
const h=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const RETOS=new Function(h.slice(h.indexOf('const RETOS='),h.indexOf('const TEXTO='))+';return RETOS')();
let fallos=0;const mira=(q,a,b)=>[a,b].forEach((e,k)=>{const x=entiende(q,RETOS,k),v=Array.isArray(x)?x[1]:x;if(v!==e){fallos++;console.log('reto',k+1,q,'→',x,'esperado',e)}});
// Preguntas sueltas de cada reto.
const SUELTAS=[[["¿Están todos en Europa?","no"],
["¿Son todos de la Unión Europea?","no"],
["¿Existen todos hoy en día?","no"],
["¿Importan los colores de las banderas?","no"],
["¿Importa el tamaño del país?","no"],
["¿Tiene que ver con el idioma?","no"],
["¿El número cuenta veces?","si"],
["¿Es algo que han conseguido?","si"],
["¿El número puede subir con los años?","si"],
["¿Tiene que ver con guerras?","no"],
["¿Es un deporte?","no"],
["¿Tiene que ver con la ciencia?","no"],
["¿Tiene que ver con la comida?","no"],
["¿Podría entrar otro país en la lista?","si"],
["¿España lo ha conseguido en este siglo?","no"],
["¿Empezó antes de 1950?","no"],
["¿Es un espectáculo?","si"],
["¿Se ve por televisión?","si"],
["¿Tiene que ver con el cine?","no"],
["¿Es un concurso de belleza?","no"],
["¿Hay votaciones?","si"],
["¿Basta con participar para estar en la lista?","no"],
["¿Entró un país nuevo en 2026?","si"],
["¿Tiene que ver con la música?","si"]],
[["¿Están todos en Europa?","no"],
["¿Existen todos hoy en día?","no"],
["¿Importan los colores de las banderas?","no"],
["¿Tiene que ver con el idioma?","no"],
["¿Importa el tamaño del país?","no"],
["¿El número cuenta veces?","si"],
["¿Cuenta victorias o títulos?","no"],
["¿Es algo que ha pasado en esos países?","si"],
["¿Tiene que ver con guerras?","no"],
["¿Tiene que ver con la música?","no"],
["¿Tiene que ver con la ciencia?","no"],
["¿Ocurre todos los años?","no"],
["¿Podría entrar otro país en la lista?","si"],
["¿Empezó antes de 1900?","si"],
["¿Grecia fue el primero?","si"],
["¿A España le tocó en este siglo?","no"],
["¿Tiene que ver con el deporte?","si"],
["¿Tiene que ver con el fútbol?","no"],
["¿Son medallas ganadas?","no"],
["¿Se elige una ciudad cada vez?","si"],
["¿Suele ocurrir cada cuatro años?","si"],
["¿Hay que organizar algo?","si"],
["¿Le toca otra vez a Estados Unidos en 2028?","si"],
["¿Tiene que ver con el invierno?","no"]]];
SUELTAS.forEach((l,k)=>l.forEach(([q,a])=>{const x=entiende(q,RETOS,k);if(!x||x[1]!==a){fallos++;console.log('suelta, reto',k+1,q,a,'→',x)}}));
for(const [q,a,b] of [
['¿es un deporte?','no','si'],['tiene que ver con canciones','si','no'],['¿Han ganado algo?','si','no'],['es una guerra','no','no'],
['¿Está Italia?','si','si'],['¿Aparece Portugal en la lista?','si','no'],['¿Está Marruecos en la lista?','no','no'],['¿está Inglaterra?','si','si'],
['¿Estados Unidos está?','no','si'],['¿Irlanda tiene siete?','si','no'],['¿España lo ganó en 1968?','si','no'],['¿Le tocó a España en 1992?','no','si'],
['¿Empezó antes de 1950?','no','si'],['¿empezó después de 1900?','si','no'],['¿ocurre cada 4 años?','no','si'],['¿Es anual?','si','no'],
['¿son países de Europa?','no','no'],['¿Tiene que ver con la guerra de Ucrania?','no','no'],['¿Cuál es la respuesta?','abierta','abierta'],
['¿Alemania lo ha conseguido en este siglo?','si','no'],['¿Tiene que ver con el idioma?','no','no'],['asdf',null,null],['si consulto un mapa puedo encontrar la respuesta?','no','no'],['¿Puedo buscarlo en internet?','si','si'],['¿Es algo que sale en Wikipedia?','si','si'],['¿Empezó en el siglo XX?','si','no'],['¿Hay que sumar los números?','no','no'],['¿Está en un atlas?','no','no'],['¿Suiza lo consiguió en este siglo?','si','no'],['¿Importa el orden?','no','no'],['¿Hay países de América?','no','si'],['¿Hay algún país africano?','no','no'],['¿Es política o música?','doble','doble'],['¿Francia tiene más que España?','si','si'],['¿Está Italia, España o Francia?','doble','doble'],['¿Mónaco ganó antes de 1980?','si','no'],['¿Son títulos de Eurocopa?','no','no'],['¿Está Corea del Sur?','no','si'],['¿Es una guerra mundial?','no','no'],['¿No es un deporte?','negada','negada'],['¿Es de comida?','no','no'],['¿Se celebra en una ciudad?','no','si']
])mira(q,a,b);
// Batería de preguntas de jugadores: pregunta|reto 1|reto 2 («?»: no se comprueba).
readFileSync(new URL('./preguntas-prueba.txt',import.meta.url),'utf8').trim().split('\n').forEach(l=>{const [q,...e]=l.split('|');e.forEach((s,k)=>{const x=entiende(q,RETOS,k);if(s!=='?'&&(Array.isArray(x)?x[1]:x)!==s){fallos++;console.log('batería, reto',k+1,q,'→',x,'esperado',s)}})});
assert(TEMAS.every(t=>t.length===2+RETOS.length&&t.slice(2).every(x=>/^(si|no)$/.test(x))));console.log(fallos?fallos+' fallos':'OK');process.exit(fallos?1:0);
