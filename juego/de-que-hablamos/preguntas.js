// Entiende preguntas libres sin servidor ni IA: busca el tema en el texto y lo traduce a una
// pregunta clara, que se enseña junto a la respuesta para que se vea qué se ha entendido.
// [patrón (minúsculas, sin tildes), pregunta, respuesta reto 1, respuesta reto 2]. Gana la primera que encaja.
const TEMAS=[
[/\bmapas?\b|\batlas\b|globo terraqueo/,'¿Se puede averiguar mirando un mapa?','no','no'],
[/internet|google|wikipedia|enciclopedia|\bbuscar|\bbusco|consult/,'¿Se puede encontrar buscando en internet?','si','si'],
[/calcul|matematic|\bsumar?\b|\bsuman\b|\brestar?\b|multiplic|formula matematica|operacion/,'¿Hay que hacer cálculos?','no','no'],
[/cultura general|\bconocid|\bsabe mucha gente/,'¿Es de cultura general?','si','si'],
[/futbol/,'¿Tiene que ver con el fútbol?','no','no'],
[/medalla/,'¿Son medallas ganadas?','no','no'],
[/eurocopa|champions|\bliga\b/,'¿Tiene que ver con el fútbol?','no','no'],
[/africa/,'¿Hay algún país de África en la lista?','no','no'],
[/americ/,'¿Hay algún país de América en la lista?','no','si'],
[/\basia/,'¿Hay algún país de Asia en la lista?','si','si'],
[/oceania/,'¿Hay algún país de Oceanía en la lista?','no','si'],
[/guerras? mundial/,'¿Tiene que ver con guerras?','no','no'],
[/\bmundial(es)?\b/,'¿Es un Mundial?','no','no'],
[/invierno|nieve|esqui/,'¿Tiene que ver con el invierno?','no','no'],
[/verano/,'¿Tiene que ver con el verano?','no','si'],
[/belleza|\bmiss\b|guap/,'¿Es un concurso de belleza?','no','no'],
[/\bcine|pelicula|\boscar|actor|actriz/,'¿Tiene que ver con el cine?','no','no'],
[/\btele(vision|visiv\w*)?\b|retransmi/,'¿Se ve por televisión?','si','si'],
[/music|cancion|\bcant|himno/,'¿Tiene que ver con la música?','si','no'],
[/festival/,'¿Es un festival?','si','no'],
[/\bbail|danza/,'¿Tiene que ver con el baile?','no','no'],
[/tenis|baloncesto|ciclis|formula 1|\bmoto|rugby|boxeo|golf|natacion/,'¿Es un solo deporte concreto?','no','no'],
[/deport|atlet/,'¿Tiene que ver con el deporte?','no','si'],
[/\bjuegos?\b/,'¿Tiene que ver con juegos?','no','si'],
[/guerra|batalla|ejercito|militar|invasion|invadi|conflicto/,'¿Tiene que ver con guerras?','no','no'],
[/politic|gobierno|president|elecciones|\brey|\breina|\brealeza|monarqu|republica/,'¿Tiene que ver con la política?','no','no'],
[/nobel/,'¿Son premios Nobel?','no','no'],
[/cienci|cientific|invento|espacial|astronaut|tecnolog/,'¿Tiene que ver con la ciencia?','no','no'],
[/comida|\bcome|cocina|gastronom|\bvino|cerveza|restaurante|michelin|queso/,'¿Tiene que ver con la comida?','no','no'],
[/religi|iglesia|\bpapas?\b|catolic|\bsantos?\b/,'¿Tiene que ver con la religión?','no','no'],
[/animal|\bperros?\b|\btoros?\b|caballo/,'¿Tiene que ver con animales?','no','no'],
[/\bcoches?\b|automovil|\btren|\bavion/,'¿Tiene que ver con los transportes?','no','no'],
[/\bmujer|\bhombres?\b/,'¿Es solo de hombres o solo de mujeres?','no','no'],
[/dinero|econom|riqueza|\bric[oa]s?\b|\bpib\b|\beuros?\b|moneda|banco/,'¿Tiene que ver con el dinero?','no','no'],
[/poblacion|habitante/,'¿Depende de la población?','no','no'],
[/tamano|superficie|extension|\bgrandes?\b|\bpequen/,'¿Importa el tamaño del país?','no','no'],
[/idioma|lengua|\bhabla/,'¿Tiene que ver con el idioma?','no','no'],
[/color|franja|escudo|diseno|bandera/,'¿Importan los colores de las banderas?','no','no'],
[/frontera|geograf|\bmar\b|\bcosta|\brios?\b|montan|\bislas?\b|\bclima/,'¿Tiene que ver con la geografía?','no','no'],
[/turis|monumento|unesco|patrimonio/,'¿Tiene que ver con el turismo?','no','no'],
[/literatura|\blibro|escritor|pintor|pintura|museo/,'¿Tiene que ver con libros o pintura?','no','no'],
[/accidente|desastre|muert|terremoto|tragedia/,'¿Tiene que ver con una desgracia?','no','no'],
[/\bletras?\b|nombre/,'¿Tiene que ver con el nombre del país?','no','no'],
[/\bvot|jurado/,'¿Hay votaciones?','si','si'],
[/ciudad|capital/,'¿Tiene que ver con las ciudades?','no','si'],
[/organiz|\bsedes?\b|anfitri|\bacog|celebra|alberg/,'¿Cuenta cuántas veces han sido sede?','no','si'],
[/particip/,'¿Basta con participar para estar en la lista?','no','no'],
[/puesto|ranking|posicion|clasificacion/,'¿El número es un puesto en una clasificación?','no','no'],
[/\bgana|\bgano\b|venc|victori|triunf|campeon|titulo|premio|trofeo|\bcopa/,'¿Cuenta victorias o títulos?','si','no'],
[/concurs|compet|torneo/,'¿Hay una competición?','si','si'],
[/cada (cuatro|4)/,'¿Suele ocurrir cada cuatro años?','no','si'],
[/cada (dos|2|tres|3|cinco|5|diez|10)\b/,'¿Ocurre cada dos, tres, cinco o diez años?','no','no'],
[/cada ano|todos los anos|\banual/,'¿Suele ocurrir todos los años?','si','no'],
[/union europea|\bue\b/,'¿Son todos de la Unión Europea?','no','no'],
[/\botan\b|\bonu\b|\bg ?(7|20)\b|\balianza/,'¿Tiene que ver con la ONU, la OTAN o algo parecido?','no','no'],
[/europ/,'¿Están todos en Europa?','no','no'],
[/existe|desaparec/,'¿Existen todos hoy en día?','no','no'],
[/cultur/,'¿Tiene que ver con la cultura?','si','no'],
[/espectacul|\bshow\b|escenario|entreten/,'¿Es un espectáculo?','si','si'],
[/\bevento|acontecimiento/,'¿Es un evento?','si','si'],
[/\bpasado en|\bocurrido en|\bpaso en/,'¿Es algo que ha pasado en esos países?','no','si'],
[/\brecord/,'¿El número es un récord?','no','no'],
[/\barte\b|artist/,'¿Es algo artístico?','si','no'],
[/\botros? pais|nuevos? pais|pais(es)? nuevo|\bentrar\b/,'¿Podría entrar otro país en la lista?','si','si'],
[/\bsub(e|en|ir|ira)\b|aument|cambi|crec/,'¿El número puede subir con los años?','si','si'],
[/\bveces\b|\bcuenta\b|cantidad/,'¿El número cuenta veces?','si','si'],
[/consegu|logr|merito/,'¿Es algo que han conseguido?','si','si'],
[/\bsigue|actualidad|actualmente|todavia|\bhoy\b/,'¿Sigue ocurriendo hoy?','si','si'],
[/histori|antigu/,'¿Empezó antes de 1900?','no','si'],
[/siglo (xix|19)\b/,'¿Empezó en el siglo XIX?','no','si'],
[/siglo (xx|20)\b/,'¿Empezó en el siglo XX?','si','no'],
[/este siglo|siglo (xxi|21)\b|recient|ultimos anos/,'¿Ha ocurrido también en este siglo?','si','si'],
[/noticia|periodico|\bprensa/,'¿Sale en las noticias?','si','si'],
[/\borden\b|ordenad/,'¿Importa el orden de las banderas?','no','no'],
[/\bobjeto|\btocar\b|\bcosa fisica/,'¿Es un objeto?','no','no'],
[/edificio|construc|construi|\btorres?\b|castillo|puente/,'¿Cuenta edificios o construcciones?','no','no'],
[/lugar|\bsitios?\b/,'¿El número cuenta lugares?','no','no'],
[/salud|enferm|medic|hospital|pandemia/,'¿Tiene que ver con la salud?','no','no'],
[/\bley(es)?\b|justicia|delito|crimen|carcel|\bpena de/,'¿Tiene que ver con las leyes o el crimen?','no','no'],
[/escuela|colegio|universidad|educaci|estudi/,'¿Tiene que ver con la educación?','no','no'],
[/empresa|\bmarcas?\b|fabric|producto|export|comercio|industria|\btrabajo/,'¿Tiene que ver con empresas o productos?','no','no'],
[/energia|petroleo|nuclear|electricidad|\bminas?\b/,'¿Tiene que ver con la energía?','no','no'],
[/viaj|aeropuerto|emigr|inmigr/,'¿Tiene que ver con los viajes?','no','no'],
[/naturaleza|\bplantas?\b|bosque|volcan|parques?/,'¿Tiene que ver con la naturaleza?','no','no'],
[/internacional/,'¿Es algo internacional?','si','si'],
[/publico|espectador|audiencia/,'¿Tiene público?','si','si'],
[/divert|diversion|\bocio\b/,'¿Es algo para divertirse?','si','si'],
[/\bpersonas?\b|\bfamos/,'¿El número cuenta personas?','no','no'],
[/\b(buen|mal|positiv|negativ)[oa]s?\b/,'¿Es algo bueno para el país?','si','si']];
const OTROS='Polonia,Marruecos,Argentina,Rumanía,Croacia,Hungría,Chequia,Islandia,Malta,Chipre,Andorra,Egipto,Sudáfrica,India,Colombia,Chile,Cuba,Albania,Eslovenia,Eslovaquia,San Marino,Liechtenstein,Nueva Zelanda,Perú,Venezuela,Uruguay,Georgia,Armenia,Moldavia,Bielorrusia,Lituania,Bosnia,Macedonia,Montenegro'.split(',');
const ALIAS={inglaterra:'Reino Unido','gran bretana':'Reino Unido',holanda:'Países Bajos',eeuu:'Estados Unidos','ee uu':'Estados Unidos',usa:'Estados Unidos',corea:'Corea del Sur',urss:'Unión Soviética'};
const CIFRAS={una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7};
const plano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
// Devuelve [pregunta entendida, 'si'|'no'], 'abierta' si no es de sí o no, 'doble' si mezcla dos cosas, o null si no la entiende.
function entiende(texto,retos,k){
  const t=plano(texto),lista=retos[k].lista,sn=b=>b?'si':'no';
  if(/^(que|cual|cuales|cuant[oa]s?|quien|quienes|donde|cuando|como|por que)\b/.test(t)&&!/^que (tiene|tienen) que ver/.test(t))return 'abierta';
  const nombres={...ALIAS};for(const n of [...retos.flatMap(r=>r.lista.map(x=>x[1])),...OTROS])nombres[plano(n)]=n;
  const c=Object.keys(nombres).sort((a,b)=>b.length-a.length).find(n=>new RegExp('\\b'+n+'\\b').test(t));
  const pais=c&&nombres[c],fila=pais&&lista.find(x=>x[1]===pais),anos=fila?fila[2].split(',').map(Number):[];
  const primero=Math.min(...lista.flatMap(x=>x[2].split(',').map(Number)));
  const temas=TEMAS.filter(x=>x[0].test(t)),tema=temas[0];
  if(/ o /.test(t)&&!/victorias o titulos|hombres o/.test(t)&&new Set(temas.map(x=>x[1])).size>1)return 'doble';
  if(c&&Object.keys(nombres).some(n=>nombres[n]!==pais&&!plano(pais).includes(n)&&new RegExp('\\b'+n+'\\b').test(t)))return 'doble';
  if(pais){
    if(/este siglo|siglo xxi|siglo 21/.test(t))return ['¿'+pais+' tiene alguna fecha de este siglo?',sn(anos.some(a=>a>2000))];
    const y=/\b(1[89]\d\d|20\d\d)\b/.exec(t);
    if(y&&!/antes|despues/.test(t))return y[1]==='2028'&&k===1&&pais==='Estados Unidos'?['¿A Estados Unidos le toca en 2028?','si']:+y[1]>2026?null: ['¿A '+pais+' le tocó en '+y[1]+'?',sn(anos.includes(+y[1]))];
    const q=/\b(antes|despues) (?:de|del)(?: ano)? (1[5-9]\d\d|20\d\d)\b/.exec(t);
    if(q)return ['¿'+pais+' tiene alguna fecha '+(q[1]==='antes'?'antes':'después')+' de '+q[2]+'?',sn(anos.some(a=>q[1]==='antes'?a<+q[2]:a>+q[2]))];
    if(/primer/.test(t))return ['¿'+pais+' fue el primero?',sn(anos.includes(primero))];
    const v=/\b(una|uno|dos|tres|cuatro|cinco|seis|siete|\d)\b/.exec(t);
    if(v&&/\b(vez|veces|numero|tiene)\b/.test(t)){const n=CIFRAS[v[1]]||+v[1];return ['¿El número de '+pais+' es '+n+'?',sn(anos.length===n)]}
    if(!tema||/\blista\b|\baparece|\bsale\b|\bfalta\b|\bestaria\b/.test(t))return ['¿Está '+pais+' en la lista completa?',sn(fila)];
  }
  const y=/\b(antes|despues) (?:de|del)(?: ano)? (1[5-9]\d\d|20\d\d)\b/.exec(t);
  if(y)return ['¿Empezó '+(y[1]==='antes'?'antes':'después')+' de '+y[2]+'?',sn(y[1]==='antes'?primero<+y[2]:primero>+y[2])];
  return tema?[tema[1],tema[2+k]]:null;
}
