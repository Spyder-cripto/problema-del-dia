// Entiende preguntas libres sin servidor ni IA: busca el tema en el texto y lo traduce a una
// pregunta clara, que se enseña junto a la respuesta para que se vea qué se ha entendido.
// [patrón (minúsculas, sin tildes), pregunta, respuesta reto 1, respuesta reto 2]. Gana la primera que encaja.
const TEMAS=[
[/\btruco\b|\btrampa\b/,'¿Hay truco?','no','no','no','no','no'],
[/septimo arte/,'¿Tiene que ver con el cine?','no','no','si','no','no'],
[/nominad|nominacion/,'¿Cuenta nominaciones?','no','no','no','no','no'],
[/intelectual/,'¿Es algo intelectual?','no','no','no','si','no'],
[/\brodea/,'¿Tiene que ver con lo que rodea al país?','no','no','no','no','si'],
[/^es (algo|un \w+) mundial$/,'¿Es algo mundial?','no','si','si','no','no'],
[/copas? (de )?america/,'¿Es la Copa América?','no','no','no','no','no'],
[/alrededor/,'¿Tiene que ver con lo que hay alrededor?','no','no','no','no','si'],
[/demograf/,'¿Es un dato de población?','no','no','no','no','no'],
[/leo mucho|leer mucho/,'¿Se aprende leyendo?','no','no','no','si','no'],
[/^son (los )?paises$/,'¿El número cuenta países?','no','no','no','no','si'],
[/^es (siempre )?en marzo$|\ben marzo\b/,'¿Suele ser en marzo?','no','no','si','no','no'],
[/cada (unidad|punto|uno) (es|corresponde a|representa) (un |a un )?ano/,'¿Cada unidad es un año?','si','si','si','si','no'],
[/cada (unidad|punto|uno) (es|corresponde a|representa) (un |a un )?(pais|vecino)/,'¿Cada unidad es un país?','no','no','no','no','si'],
[/tiene fechas|hay fechas|con fechas|va con fechas/,'¿Hay fechas detrás?','si','si','si','si','no'],
[/premio (americano|estadounidense|norteamericano)/,'¿Es un premio americano?','no','no','si','no','no'],
[/premio (espanol|de espana)/,'¿Es un premio español?','no','no','no','si','no'],
[/\b(mal[oa]s?|negativ[oa]s?)\b/,'¿Es algo malo?','no','no','no','no','no'],
[/(cuentan?|numero de) (las |los )?personas$/,'¿El número cuenta personas?','no','no','no','si','no'],
[/(cuentan?|numero de) (los )?paises$/,'¿El número cuenta países?','no','no','no','no','si'],
[/alfombra|hollywood/,'¿Tiene que ver con Hollywood?','no','no','si','no','no'],
[/numero fijo|siempre (es )?el mismo numero|numero (que )?nunca cambia/,'¿El número es fijo?','no','no','no','no','si'],
[/paises (de alrededor|vecinos|de al lado)/,'¿Tiene que ver con los países de alrededor?','no','no','no','no','si'],
[/(victorias?|triunfos?|gana\w*|titulos?) .*deport|deport\w* gana/,'¿Cuenta victorias deportivas?','no','no','no','no','no'],
[/(un )?(solo|unico) deporte|deporte (concreto|unico)/,'¿Es un solo deporte concreto?','no','no','no','no','no'],
[/festival(es)? de (rock|jazz|cine|teatro|verano)/,'¿Es un festival de otro tipo?','no','no','no','no','no'],
[/concursos? (de|en) (la )?(tele|television)|musica y (la )?television|musica en directo/,'¿Es un concurso de música en televisión?','si','no','no','no','no'],
[/capital\w* .*cultura/,'¿Tiene que ver con las capitales de la cultura?','no','no','no','no','no'],
[/eurovis/,'¿Tiene que ver con Eurovisión?','si','no','no','no','no'],
[/got talent|concurso de talentos|operacion triunfo|la voz\b.*(programa|concurso)|masterchef/,'¿Es un programa de talentos?','no','no','no','no','no'],
[/aros\b|\banillos? (olimpic|de colores)/,'¿Tiene que ver con unos aros?','no','si','no','no','no'],
[/(suspend|cancel|aplaz)\w* .*guerra/,'¿Se suspendió por una guerra?','no','si','no','no','no'],
[/desde casa|en casa|desde el sofa/,'¿Se puede ver desde casa?','si','si','si','no','no'],
[/represent\w* (a )?(su|cada|un|al) (pais|nacion)|en nombre de su pais/,'¿Los participantes representan a su país?','si','si','si','no','no'],
[/(particip|concurs|compiten|gente)\w* .*(corren|nadan|saltan|lanzan|luchan|pelean)/,'¿Los participantes hacen deporte?','no','si','no','no','no'],
[/(particip|concurs|gente)\w* .*(cantan|actuan|tocan)/,'¿Los participantes cantan?','si','no','no','no','no'],
[/que ver con (una |las |la )?ceremonia|\bgalas?\b/,'¿Hay una ceremonia o una gala?','si','si','si','si','no'],
[/numeros? (son|es) (un )?(anos?|fechas?)$/,'¿Los números son años o fechas?','no','no','no','no','no'],
[/(es|son) (algo )?(de|del) (este siglo|siglo xxi)$/,'¿Empezó en este siglo?','no','no','no','no','no'],
[/periodico deportivo|prensa deportiva|\bmarca\b.*\bas\b|seccion de deportes/,'¿Sale en las páginas de deportes?','no','si','no','no','no'],
[/campeon\w* del mundo|campeonatos? (del mundo|mundial)/,'¿Cuenta mundiales ganados?','no','no','no','no','no'],
[/(gana|ganador|vence)\w* .*(organiza|celebra|acoge).*(siguiente|despues|proxim)|en el pais (que gana|ganador)/,'¿El ganador organiza la siguiente edición?','si','no','no','no','no'],
[/good evening|\bbonsoir|te deum|bezencon|julia varela|tony aguilar|\bauditorio|\bteatro\b.*celebr/,'¿Tiene que ver con una gala de televisión?','si','no','no','no','no'],
[/citius|altius|pebetero|\bllama\b|\bantorcha|paralimpic/,'¿Tiene que ver con una llama y una ceremonia?','no','si','no','no','no'],
[/himno.*(gana|ganador|podio)|(gana|ganador|podio).*himno/,'¿Suena el himno del que gana?','no','si','no','no','no'],
[/(invent|cre[oa]|fund|idea)\w* .*(frances|francia|baron)/,'¿Lo impulsó un francés?','no','si','no','no','no'],
[/\bjunior\b|version (infantil|juvenil|para (ninos|jovenes))/,'¿Existe una versión para jóvenes?','si','si','no','no','no'],
[/version de invierno|(tambien|otro|otros|uno) (de|en) invierno/,'¿Existe otra versión en invierno?','no','si','no','no','no'],
[/discapaci|adaptad[oa]/,'¿Existe una versión para personas con discapacidad?','no','si','no','no','no'],
[/\btrivial\b|pasapalabra|cultura general|saber y ganar|\bexpert[oa]s?\b/,'¿Podría salir en un concurso de preguntas?','si','si','si','si','si'],
[/diccionario/,'¿Hace falta un diccionario?','no','no','no','no','no'],
[/solo (en )?(las )?capital/,'¿Pasa solo en capitales?','no','no','no','no','no'],
[/en junio\b/,'¿Suele ser en junio?','no','no','no','no','no'],
[/\bexitos?\b|\bhonor|privilegio|\bhito|oportunidad|\bproeza|\bhazana/,'¿Es algo bueno para el país?','si','si','si','si','no'],
[/(tienen?|pasa en|ocurre en) todos los paises|todos los paises (del mundo )?(tienen|estan|salen)/,'¿Están en la lista todos los países del mundo?','no','no','no','no','no'],
[/(quieren|querri|gustaria tener|desean|aspiran|intentan)/,'¿Los países quieren tener un número alto?','si','si','si','si','no'],
[/(decid|elig|eleg)\w* .*(comite|federacion|organismo)|\bcomite/,'¿Lo decide un comité?','no','si','no','no','no'],
[/(decid|elig|eleg)\w* .*(publico|gente|espectador|audiencia)/,'¿El público decide parte del resultado?','si','no','no','no','no'],
[/ciudad.* (elig|eleg|decid)\w* .*antes/,'¿La ciudad se elige años antes?','no','si','no','no','no'],
[/obligatori|\bobligad/,'¿Es obligatorio?','no','no','no','no','no'],
[/voluntari|\bpresentarse|\binscrib|apuntarse/,'¿Participa solo quien quiere?','si','si','si','no','no'],
[/\bclasificarse|se clasifican|fase previa|\bpreliminar|\bcribas?\b/,'¿Hay que clasificarse antes?','si','si','si','no','no'],
[/big five|\bbig 5|cinco grandes/,'¿Algunos países pasan directos a la final?','si','no','no','no','no'],
[/\brelevos?\b|\bcombates?\b|\bporter[oa]s?\b|hay (carreras|partidos|goles|bicicletas|ciclistas|barcos|nadadores|gimnastas|saltos)|\bcronometr|\bpiragu|\btrampolin|\btatami|\bdisciplinas|\bmodalidades/,'¿Hay muchas pruebas deportivas distintas?','no','si','no','no','no'],
[/medallero/,'¿Hay un medallero?','no','si','no','no','no'],
[/\bvilla\b|alojamiento para/,'¿Hay una villa para los participantes?','no','si','no','no','no'],
[/fuegos artificiales|\bconfeti|\bpirotecn/,'¿Hay fuegos artificiales?','si','si','no','no','no'],
[/\bhumo\b|\bfocos\b|\bluces\b|\bestribillo|\bcoristas?\b|\bplayback|\bafinar?|\bdesafin|\bbailarin/,'¿Importa la puesta en escena?','si','no','no','no','no'],
[/\bheridos?\b|\bvictimas?\b|\bcatastrof|\bcrisis\b|\bincendio|\bhundi/,'¿Tiene que ver con una desgracia?','no','no','no','no','no'],
[/(vienen|hay|atrae|llegan|trae)\w* .*turis|viaj\w* (para|a) (ver|animar)|\baficionados viajan/,'¿Hay gente que viaja para verlo?','si','si','no','no','no'],
[/constru\w* .*(para|estadio|edificio)|\bobras\b|cambia\w* la ciudad|transform\w* la ciudad/,'¿Se hacen obras en la ciudad para ello?','no','si','no','no','no'],
[/(hacen|hay|cruzan) .*apuesta|se apuesta|casas de apuestas|quiniela/,'¿Hay quien apuesta sobre el resultado?','si','si','si','no','no'],
[/(apto|para) (los |las |todos los )?(nin|publico|familia)|todos los publicos|\bfamiliar\b/,'¿Lo puede ver toda la familia?','si','si','si','no','no'],
[/\bhoras\b.*\bdura|\bdura\w* .*\bhoras/,'¿Dura varias horas?','si','si','si','no','no'],
[/permanente|\bpara siempre|\bcontinu[oa]\b|\bconstante/,'¿Es algo permanente?','no','no','no','no','si'],
[/\bsuceso|\bprograma\b|\bactividad|\bcelebraci|\bcertamen|\bgran cita/,'¿Es un acontecimiento?','si','si','si','no','no'],
[/\bnormas?\b|\breglamento|\bderechos?\b|\bdecreto/,'¿Es una norma, una ley o un derecho?','no','no','no','no','no'],
[/\bferias?\b|\bcongreso|\bconferencia|\bmanifestacion|\bprotesta|\bepidemia|\basignatura|\bconvencion/,'¿Es una feria, un congreso o una protesta?','no','no','no','no','no'],
[/mayor a menor|de mas a menos/,'¿Están ordenados de mayor a menor?','si','si','si','si','si'],
[/alfabetic|orden cronologic/,'¿Están ordenados alfabéticamente o por fecha?','no','no','no','no','no'],
[/elegido est|escogido est|elegid[oa]s (por|al)|\\btruco\\b|\\btrampa\\b/,'¿La elección de estas cinco banderas tiene truco?','no','no','no','no','no'],
[/(antiguo|viejo|anterior).*(television|\btele\b|\bradio)/,'¿Es más antiguo que la televisión?','no','si','no','no','si'],
[/(antiguo|viejo|anterior).*(movil|internet|ordenador|\bmi\b|\byo\b)/,'¿Es más antiguo que internet?','si','si','si','si','si'],
[/dejado de|\bse acabo\b|\bterminado para siempre/,'¿Es solo algo del pasado?','no','no','no','no','no'],
[/qued\w* .*primer|\bprimeros puestos?\b|quedar primer/,'¿Cuenta victorias o títulos?','si','no','si','si','no'],
[/(pas[oa]|ocurr|celebr|hizo|hecho|fue|fueron|organiz|sucedi)\w*.*\balli\b|tuvo lugar|dentro de (esos|cada|sus|su)|en (esos|cada|su|sus) (propios? )?(pais|paises|territorio)|en suelo/,'¿Es algo que ha pasado en esos países?','no','si','no','no','no'],
[/la la la|waterloo|chiki chiki|slo ?mo\b|\beuphoria|vivo cantando|\beres tu\b|bailar pegados|\besa diva|\bzorra\b|puppet on|\bvolare\b|hard rock hallelujah|\bquedate conmigo|\bbandido/,'¿Participó esa canción?','si','no','no','no','no'],
[/asereje|macarena|despacito|naranjito|\bwaka waka|\bla bamba/,'¿Tiene que ver con esa canción o ese personaje?','no','no','no','no','no'],
[/\bmuchos paises|\bbastantes paises|\bvarios paises/,'¿Hay muchos países en la lista?','si','si','si','si','si'],
[/^(\w+ )?(\w+ )?(en el|del) siglo pasado$|^(en el|del) siglo xx$/,'¿Hay fechas del siglo XX?','si','si','si','si','no'],
[/nobiliari|\bcondes?\b|\bduques?\b|\bmarques(es)?\b|\bnobleza|\baristocra/,'¿Tiene que ver con la realeza o la nobleza?','no','no','no','no','no'],
[/cascos azules|\bvetos?\b|naciones unidas/,'¿Tiene que ver con la ONU, la OTAN o algo parecido?','no','no','no','no','no'],
[/qued\w* .*ultim|ultim[oa]s? (puesto|posicion|lugar)/,'¿Cuenta derrotas o últimos puestos?','no','no','no','no','no'],
[/qued\w* .*(segund|tercer)/,'¿Cuenta segundos puestos o podios?','no','no','no','no','no'],
[/mundial(es)? (ganad|de futbol)|ganad\w* mundial/,'¿Tiene que ver con el fútbol?','no','no','no','no','no'],
[/(numero|cantidad) de (equipos|clubes)/,'¿El número cuenta equipos?','no','no','no','no','no'],
[/(numero|cantidad) de (capitales|ciudades)/,'¿El número cuenta ciudades?','no','no','no','no','no'],
[/premio.*(metalico|economico|en dinero)|ganan? dinero|\bcheque\b/,'¿El premio es dinero?','no','no','no','si','no'],
[/ganador\w* .*famos|(hace|hacen) famos/,'¿Quien gana se hace famoso?','si','si','si','si','no'],
[/profesionales/,'¿Participan profesionales?','si','si','si','si','no'],
[/(particip|hay|son) \w*(aficionad|amateur)/,'¿Puede participar gente que no es profesional?','si','si','no','no','no'],
[/cantar? en directo/,'¿Hay que cantar en directo?','si','no','no','no','no'],
[/\bsaber de\b|hay que saber|conocimientos? de|hace falta saber/,'¿Hacen falta conocimientos muy especializados para adivinarlo?','no','no','no','no','no'],
[/ilusion|\bemocion/,'¿Es algo que hace ilusión?','si','si','si','si','no'],
[/verguenza|\btriste|\bpena\b|\blamentable|\bdesgraci|\bdrama|\bllorar/,'¿Es algo triste o vergonzoso?','no','no','no','no','no'],
[/\bnatural(es)?\b|\bliterari|se lee\b|\bleer\b|\bhered|\bgenealog/,'¿Es algo de la naturaleza, de los libros o heredado?','no','no','no','no','no'],
[/que se (celebra|festeja)$/,'¿Es algo que se celebra?','si','si','si','si','no'],
[/que se juega|\bse juega\b|\bjugar\b/,'¿Hay que jugar a algo?','no','si','no','no','no'],
[/que se repite|\bperiodic|con regularidad|\bregular\b/,'¿Se repite con regularidad?','si','si','si','si','no'],
[/una vez (al|por|cada) ano/,'¿Suele ocurrir todos los años?','si','no','si','si','no'],
[/bianual|bienal|trimestr|semestr|quinquen|\btrienal/,'¿Ocurre cada dos, tres, cinco o diez años?','no','no','no','no','no'],
[/\bsabados?\b|fin de semana/,'¿Se decide un sábado?','si','no','no','no','no'],
[/\b(lunes|martes|miercoles|jueves|viernes|domingos?)\b/,'¿Es siempre el mismo día entre lunes y viernes, o en domingo?','no','no','no','no','no'],
[/hay que saltar|\bsaltar\b|hay que lanzar|\blanzar\b/,'¿Hay que saltar o lanzar algo?','no','si','no','no','no'],
[/hay que nadar|\bnadar\b/,'¿Hay quien tiene que nadar?','no','si','no','no','no'],
[/hay que correr|\bcorrer\b/,'¿Hay quien tiene que correr?','no','si','no','no','no'],
[/coca cola|mcdonald|\bvisa\b|\bnike\b|\badidas\b/,'¿Lo patrocinan marcas como Coca-Cola o Visa?','no','si','no','no','no'],
[/pagina web|\bweb\b|\bapp\b|aplicacion/,'¿Tiene página web?','si','si','si','si','no'],
[/occidental|\bprimer mundo|tercer mundo/,'¿Son todos países occidentales?','no','no','no','no','no'],
[/\bjazz\b|musica clasica|flamenco|reguet|\brap\b|bandas? sonoras?|videoclip|\bfolclor|\btambor|\bpiano|\bviolin|himno nacional/,'¿Tiene que ver con un estilo de música o un instrumento concreto?','no','no','no','no','no'],
[/\bespias?\b|\bespionaje|fantasma|\bbruj|extraterrestre|\bovni|\bpirata|\bvampiro|\bzombi|\bmonstruo|\bdragon/,'¿Tiene que ver con misterios, espías o monstruos?','no','no','no','no','no'],
[/aplau|\bvitore|\bovacion/,'¿Tiene público?','si','si','si','si','no'],
[/(son|numero de|cuenta) (los )?(jugador|futbolist|entrenador|deportistas)/,'¿El número cuenta jugadores?','no','no','no','no','no'],
[/celine dion|massiel|\bsalome\b|julio iglesias|\bchanel\b|\braphael\b|rosa lopez|chikilicuatre|loreen|conchita wurst|maneskin|\blena\b|\bnicole\b|johnny logan|sandie shaw|\blulu\b|france gall|toto cutugno|\bnemo\b|\blordi\b|mocedades|\bkarina\b|betty missiego|sobral|\bnetta\b|ruslana|rybak|\bmelody\b|blanca paloma|uribarri|\babba\b|serge gainsbourg|domenico modugno|cliff richard|manuel carrasco|pastora soler|\bruth lorenzo|\bedurne\b|amaia y alfred|miki nunez|tony audio/,'¿Tiene que ver con esa persona o ese grupo?','si','no','no','no','no'],
[/usain|\bbolt\b|phelps|comaneci|\bowens\b|carl lewis|samaranch|coubertin|mireia belmonte|\bbiles\b|\bnadal\b|\bgasol\b|indurain|alcaraz|carolina marin|ledecky|fermin cacho|djokovic|federer|saul craviotto|ona carbonell|gervasio deferr|david cal|\bcobi\b|maradona atleta/,'¿Tiene que ver con esa persona o ese personaje?','no','si','no','no','no'],
[/\bmessi\b|cristiano ronaldo|maradona|\bpele\b|fernando alonso|hamilton|\bmarc marquez|\biniesta|\bcasillas|einstein|\bmarie curie|picasso|\bdali\b|\bgoya\b|napoleon|\bcolon\b|cervantes|shakespeare|\bputin\b|\btrump\b|\bmerkel|\bmacron|\bsanchez\b|\bstalin|\blenin|churchill|\bgandhi|\bmandela|madonna|michael jackson|\bbeatles|taylor swift|shakira|\brosalia\b|bad bunny|papa noel|simpson|harry potter|star wars|\bpokemon/,'¿Tiene que ver con esa persona o ese personaje?','no','no','no','no','no'],
[/\bzeus\b|\bolimpo?\b|\bolimpia\b|\bgriegos antiguos|antigua grecia/,'¿Tiene su origen en la antigua Grecia?','no','si','no','no','no'],
[/\bfifa\b|\buefa\b|\bnba\b|\bfiba\b|\bconmebol/,'¿Lo organiza una federación de un solo deporte?','no','no','no','no','no'],
[/\bcoi\b|comite internacional/,'¿Lo organiza un comité internacional?','no','si','no','no','no'],
[/\buer\b|\bebu\b|union europea de radio|\bcadenas? (publicas?|de television)|\btelevisiones\b/,'¿Lo organizan las televisiones públicas?','si','no','no','no','no'],
[/recinto cerrado|\bbajo techo|\binterior\b|pabellon|\barena\b|en un plato/,'¿Se celebra entero bajo techo?','si','no','si','si','no'],
[/aire libre|al sol\b|en la calle|exterior/,'¿Se celebra en gran parte al aire libre?','no','si','no','no','no'],
[/\blogo\b|logotipo|\blema\b|eslogan|\bcartel/,'¿Tiene logotipo o lema?','si','si','si','si','no'],
[/televoto|doce puntos|\b12 puntos|twelve|douze|\bsms\b|por telefono|por mensaje/,'¿Se vota por teléfono y se dan doce puntos?','si','no','no','no','no'],
[/microfono/,'¿Se usa un micrófono?','si','no','no','no','no'],
[/(acontecimiento|evento|competicion|concurso|fenomeno)s? mundial/,'¿Participan países de todos los continentes?','no','si','si','no','no'],
[/\bhay podio|subir? al podio|suben al podio|\bun podio|(una|la|una gran|ganar?) medalla/,'¿Se dan medallas en un podio?','no','si','no','no','no'],
[/(romp|bat)\w* .*record/,'¿Se suelen batir récords?','no','si','no','no','no'],
[/copa america|copa del rey|\bryder|\bbalon(es)? de oro|copas? de europa|copa del mundo|mundialito|recopa|europa league|copa (de )?africa|\bseis naciones|\bdakar\b|\bmotogp|le mans|\bjabulani|equipos? de futbol/,'¿Tiene que ver con el fútbol u otro deporte suelto?','no','no','no','no','no'],
[/benidorm|san ?remo|\bviva? rock|primavera sound|\btomorrowland|\bfib\b|\bgrammy|\bmtv\b|los 40/,'¿Es otro festival o premio de música?','no','no','no','no','no'],
[/\bexpos?\b|exposicion/,'¿Es una exposición universal?','no','no','no','no','no'],
[/(particip|gana|compit)\w* .*(mujer|chicas)|(mujer|chicas)\w* .*(particip|gana|compit)/,'¿Participan hombres y mujeres?','si','si','si','si','no'],
[/(se usan?|participan?|hay|con|montan) (los )?caballos/,'¿Participan caballos?','no','si','no','no','no'],
[/(se usan?|hay|con|juega\w* con) (un |una |el |la )?(balon|pelota|raqueta|red\b|cancha)/,'¿Se usa un balón o una raqueta?','no','si','no','no','no'],
[/compit\w* (pais|los|entre|por)|(pais|paises) (que )?compit|luchan? por/,'¿Compiten países?','si','si','si','no','no'],
[/compit\w* (las )?ciudades|ciudades (que )?(compit|candidat)/,'¿Compiten ciudades por conseguirlo?','no','si','no','no','no'],
[/(cuenta|numero|anos|veces|cantidad).*(gana|gano|vencido)/,'¿Cuenta victorias o títulos?','si','no','si','si','no'],
[/repetir? (ganador|sede|pais)|puede repetir|volver a (ganar|conseguir|tocar)/,'¿Puede volver a tocarle al mismo país?','si','si','si','si','no'],
[/(mejor|bueno|bien) .*(alto|numero|mas|mucho)|mas alto mejor|cuanto (mas|mayor).*mejor/,'¿Es mejor tener un número alto?','si','si','si','si','no'],
[/\bcero\b/,'¿Puede haber un cero en la lista?','no','no','no','no','no'],
[/(son|numero|cuenta).*\b(millones|miles)\b/,'¿El número son miles o millones?','no','no','no','no','no'],
[/^(son|numero de|cuenta|es el numero de) (los )?(meses|siglos|dias|semanas|decadas)\b/,'¿El número mide tiempo?','no','no','no','no','no'],
[/silaba|\bvocal(es)?\b|consonante|abecedario|alfabeto/,'¿Tiene que ver con el nombre del país?','no','no','no','no','no'],
[/\bmayores de\b|solo (para )?adultos|para mayores/,'¿Es solo para adultos?','no','no','no','no','no'],
[/\baliad|\bcoalicion|\bbloques?\b/,'¿Tiene que ver con alianzas?','no','no','no','no','no'],
[/\bodi(an|o|ar)\b|enemig|enfrentad|\brivales/,'¿Son países enfrentados?','no','no','no','no','no'],
[/refugiad|\bfronteriz|\bvisados?\b|pasaporte|nacionalidad/,'¿Tiene que ver con fronteras o migraciones?','no','no','no','no','si'],
[/canguro|\bkoala|\brenos?\b|\bballena|\bdelfin|\bcaza\b|\bcaracol|\bovejas?\b|\bcerdos?\b|\bgallinas?\b|\babejas?\b|\baraña/,'¿Tiene que ver con animales?','no','no','no','no','no'],
[/piramide|\btorre eiffel|\bestatua|\bcatedrales|sinagoga|\bmaravillas del mundo|\bpalacio|\bmurallas?\b|rascacielos|\btunel|\bfaros?\b/,'¿Tiene que ver con monumentos o edificios?','no','no','no','no','no'],
[/\baurora boreal|\beclipse|\bcometa\b|\bmeteorit|\badn\b|\bgenetic|\bfosil|\batomo|\bbacteria|\btelescopio/,'¿Tiene que ver con la ciencia?','no','no','no','no','no'],
[/\bgoya\b|\bemmy|globos de oro|\bcannes/,'¿Tiene que ver con el cine?','no','no','si','no','no'],
[/(titulo|premio|trofeo)s? deportivo/,'¿Cuenta títulos deportivos?','no','no','no','no','no'],
[/millones de (persona|espectador)|\bmucha gente|\b(algo|muy) (famos|conocid)/,'¿Es algo conocido por mucha gente?','si','si','si','si','si'],
[/(idioma|lengua)\w* oficial/,'¿Tiene que ver con el idioma?','no','no','si','si','no'],
[/(es|son) (una )?organizacion(es)?\b/,'¿Es una organización a la que pertenecen?','no','no','no','no','no'],
[/\bdura\w* .*(\bmes|\bano)/,'¿Dura un mes o más?','no','no','no','no','no'],
[/piscina/,'¿Hace falta una piscina?','no','si','no','no','no'],
[/\bpresentador/,'¿Tiene presentadores?','si','no','si','no','no'],
[/\bsubmarin|portaaviones|\btanques?\b|\bbases?\b/,'¿Tiene que ver con guerras?','no','no','no','no','no'],
[/\bhotel|vacaciones|\bcrucero/,'¿Tiene que ver con el turismo?','no','no','no','no','no'],
[/\b(en|por) grupos?\b/,'¿Se puede hacer en grupo?','si','si','si','no','no'],
[/(ocurr|celebr|pasa|hace)\w* (siempre |solo )?en europa/,'¿Se celebra siempre en Europa?','no','no','no','no','no'],
[/\b(hay|existen?) (un |una |algun |varios )?(ganador|vencedor)|\balguien gana/,'¿Hay ganadores?','si','si','si','si','no'],
[/\bhay (algun )?perdedor|alguien pierde/,'¿Hay perdedores?','si','si','si','no','no'],
[/\bhay (varios )?finalista/,'¿Hay finales?','si','si','si','no','no'],
[/\b(se dan|dan|hay|reparten|se ganan|entregan) medallas/,'¿Se dan medallas?','no','si','no','no','no'],
[/participan? .*famos/,'¿Participan famosos?','si','si','si','si','no'],
[/\ben (un|los|algun) libros?/,'¿Se puede encontrar en libros?','si','si','si','si','si'],
[/del pasado|ya (acabo|termino|paso)|ya no se (hace|celebra)/,'¿Es solo algo del pasado?','no','no','no','no','no'],
[/\boficial/,'¿Es algo oficial?','si','si','si','si','si'],
[/reality|operacion triunfo|gran hermano|masterchef|supervivientes|telenovela|netflix|\bhbo\b/,'¿Es un programa de telerrealidad o una serie?','no','no','no','no','no'],
[/\bdavis\b|libertadores|\btours?\b|\bgiros?\b|roland garros|wimbledon|superbowl|super bowl|\bnba\b|\beurobasket|gran(des)? premios?/,'¿Es un solo deporte concreto?','no','no','no','no','no'],
[/\bvecin/,'¿Tiene que ver con la geografía?','no','no','no','no','si'],
[/(ya )?no exist|desaparec/,'¿Hay algún país que ya no existe?','si','si','si','no','no'],
[/\b(es|son|muy) famos|(conoce|sabe)\w* todo el mundo|\bconocid/,'¿Es algo conocido por mucha gente?','si','si','si','si','si'],
[/\bbaj(a|ar|an|ara)\b|disminu|\breduc/,'¿El número puede bajar?','no','no','no','no','no'],
[/no se ven\b|mas banderas|paises ocultos|faltan paises|\bcompleta\b/,'¿Hay más países que los que se ven?','si','si','si','si','si'],
[/aleatori|al azar/,'¿Los números están puestos al azar?','no','no','no','no','no'],
[/covid|coronavirus|pandemia/,'¿Le afectó la pandemia de covid?','si','si','si','si','no'],
[/cancel|suspend|interrump|aplaz/,'¿Se ha suspendido alguna vez?','si','si','no','no','no'],
[/boicot|polemic|escandal|controver|critic/,'¿Ha tenido polémicas?','si','si','si','si','si'],
[/dopaj|doping/,'¿Ha habido casos de dopaje?','no','si','no','no','no'],
[/antorcha|\bllama\b|\baros\b|\banillos/,'¿Tiene una antorcha o unos aros?','no','si','no','no','no'],
[/mascota/,'¿Suele tener mascota?','no','si','no','no','no'],
[/inaugura|ceremonia|desfile/,'¿Es famosa su ceremonia de inauguración?','no','si','no','no','no'],
[/\bempat|mismo ano|compart/,'¿Algún año les tocó a varios países a la vez?','si','no','no','si','no'],
[/mismo numero|igual numero|numeros iguales/,'¿Hay países con el mismo número?','si','si','si','si','si'],
[/en directo|\ben vivo/,'¿Se emite en directo?','si','si','si','si','no'],
[/\bradio\b/,'¿Se puede seguir por la radio?','si','si','si','si','no'],
[/redes sociales|youtube|instagram|tiktok|twitter|facebook|\bviral|\bmemes?\b/,'¿Se comenta en las redes sociales?','si','si','si','si','no'],
[/primavera|\bmayo\b|\babril\b/,'¿Suele ser en primavera?','si','no','no','si','no'],
[/\botono\b|septiembre|octubre|noviembre/,'¿Suele ser en otoño?','no','no','no','si','no'],
[/navidad|nochevieja|\benero\b|febrero|diciembre|semana santa|carnaval|halloween/,'¿Tiene que ver con la Navidad u otra fiesta del calendario?','no','no','no','no','no'],
[/\bjulio\b|\bagosto\b/,'¿Suele ser en verano?','no','si','no','no','no'],
[/\bun solo dia|\b(una|sola|la|de) noche\b|nocturn|un solo dia|en un dia\b/,'¿Se decide en una sola noche?','si','no','si','no','no'],
[/\bdura\b|\bduran\b|duracion|\bsemanas?\b/,'¿Dura más de una semana?','no','si','no','no','no'],
[/patrocin|publicidad|\banuncio/,'¿Tiene patrocinadores?','si','si','si','no','no'],
[/\bentradas\b|taquilla|\bvenden/,'¿Se venden entradas para verlo?','si','si','si','no','no'],
[/\bestadio/,'¿Hace falta un estadio?','no','si','no','no','no'],
[/coreograf|\bescenario|vestuario|disfra[zc]|purpurina|escenograf|puesta en escena|extravagan|\bhortera|\bfriki|\bkitsch/,'¿Importa la puesta en escena?','si','no','si','no','no'],
[/escuch|\boir\b|\boye\b|\bsonido|\bsuena|\boido/,'¿Lo importante es escucharlo?','si','no','no','no','no'],
[/\bgratis|gratuit/,'¿Se puede ver gratis?','si','si','no','no','no'],
[/\bcuesta|necesit\w* .*dinero|\bcar[oa]s?\b|\bgast[aeo]|\bgastos|presupuesto|inversion|\bcostos/,'¿Cuesta mucho dinero hacerlo?','si','si','si','no','no'],
[/unico ganador|solo ganador|\bun ganador/,'¿Suele haber un único ganador?','si','no','si','si','no'],
[/subcampeon|segundos? puesto|quedar? segund|\bpodio|finalista|tercer puesto/,'¿Cuenta segundos puestos o podios?','no','no','no','no','no'],
[/derrota|\bperd|\bpierd|fracas|ultimo puesto|\bquedar? ultim|cero puntos/,'¿Cuenta derrotas o últimos puestos?','no','no','no','no','no'],
[/(numero|cuenta|son|cantidad).*\b(puntos|goles)\b/,'¿El número son puntos o goles?','no','no','no','no','no'],
[/\bpuntos\b|puntua/,'¿Se dan puntos?','si','si','no','no','no'],
[/semifinal|\bfinal(es)?\b|eliminatoria/,'¿Hay finales?','si','si','si','no','no'],
[/\barbitr|\bjuez\b|\bjueces\b|\bjurados?\b/,'¿Hay jueces o jurado?','si','si','si','si','no'],
[/\benvia|\brepresentante|\brepresentar|delegacion|candidat/,'¿Cada país envía a alguien que lo representa?','si','si','si','no','no'],
[/todos los continentes|todo el mundo|nivel mundial|mundialmente|cinco continentes|cualquier pais/,'¿Participan países de todos los continentes?','no','si','si','no','no'],
[/(nacio|origen|surgio|invent|crea|empez|comenz)\w*.*europ|europ\w*.*(nacio|origen|surgio)/,'¿Nació en Europa?','si','si','no','si','no'],
[/gimnasi|\bcorrer|\bcarreras?\b|maraton|\bnadar|nadador|\bjudo|karate|esgrima|\bremo\b|\bhipica|hockey|voleibol|balonmano|beisbol|\bpadel|\bsurf|patinaje|\bbolos\b|waterpolo|\bvela\b|halterofilia|badminton|escalada|\bsaltos?\b|\bcricket|triatlon|motociclis|\bbasket/,'¿Es un solo deporte concreto?','no','no','no','no','no'],
[/\bequipos?\b/,'¿Participan equipos?','no','si','no','no','no'],
[/\bentren|\besfuerzo fisico|en forma\b|\bmuscul|\bsudar/,'¿Hace falta estar en forma?','no','si','no','no','no'],
[/talento|habilidad|destreza/,'¿Hace falta talento?','si','si','si','si','no'],
[/individual|solistas?\b/,'¿Pueden participar personas por su cuenta, sin equipo?','si','si','no','si','no'],
[/videojuego|ajedrez|\bcartas\b|poker|parchis|\bbingo|loteria|casino|apuesta|\bsuerte\b|juegos? de mesa|\bdados\b|crucigrama|sudoku/,'¿Tiene que ver con juegos de mesa, videojuegos o azar?','no','no','no','no','no'],
[/juguete|muneca|\bmueble|herramienta|\bmaquina|\bsellos?\b|coleccion/,'¿Es un objeto?','no','no','no','no','no'],
[/\bnin[oa]s?\b|infantil|juvenil|\bjoven|adolescen|\bbebes?\b/,'¿Es solo para niños o jóvenes?','no','no','no','no','no'],
[/\bedad (media|antigua)|medieval|\broman[oa]s\b|prehistor|antes de cristo|antiguedad|siglo (xviii|xvii|xvi|xv|18|17|16|15)\b|\bvikingo|\bfaraon/,'¿Las fechas son anteriores a 1800?','no','no','no','no','no'],
[/\bedad\b/,'¿Tiene que ver con la edad?','no','no','no','no','no'],
[/\bsexo|sexual|erotic|porno|prostitu/,'¿Tiene que ver con el sexo?','no','no','no','no','no'],
[/\bgays?\b|lgtb|lgbt|homosexual|dia del orgullo/,'¿Cuenta algo sobre derechos LGTB?','no','no','no','no','no'],
[/feminis|\bigualdad|discrimina|racis|derechos humanos/,'¿Tiene que ver con los derechos o la igualdad?','no','no','no','no','no'],
[/\bamor\b|matrimoni|\bbodas?\b|divorci|\bparejas?\b|natalidad|nacimiento|\bhij[oa]s?\b|\bfamilia|\bherman[oa]s?\b/,'¿Tiene que ver con parejas, bodas o nacimientos?','no','no','no','no','no'],
[/asesin|terroris|atentado|\bdrogas?\b|\bmafia|\brob[oa]|\bpresos?\b|\bprision|ilegal|prohibid|corrupcion|\bpolicia|tribunal|\bjuicio/,'¿Tiene que ver con las leyes o el crimen?','no','no','no','no','no'],
[/\barmas?\b|\bbombas?\b|\bmisil|soldado|\bpaz\b|\bmili\b/,'¿Tiene que ver con guerras?','no','no','no','no','no'],
[/esperanza de vida|felicidad|mortalidad|estadistic|porcentaje|por ciento|\bindices?\b|\btasa\b|promedio|\bmedia\b/,'¿Es una estadística, un porcentaje o un índice?','no','no','no','no','no'],
[/temperatura|\blluvi|\bgrados\b|meteorolog|huracan|tsunami|inundacion|\bfrio|\bcalor|\bsequia/,'¿Tiene que ver con el clima o el tiempo?','no','no','no','no','no'],
[/\bhoras?\b|\bhorari|\breloj|\bminutos?\b|\bsegundos\b/,'¿El número son horas, minutos o segundos?','no','no','no','no','no'],
[/distancia|kilometr|\bkm\b|\bmetros\b|\baltura|altitud|longitud|\bpeso\b|\bpesa|\bkilos?\b|\blitros?\b|toneladas|\bmedidas?\b|\bmide/,'¿El número es una medida?','no','no','no','no','no'],
[/telefon|prefijo|\bcodigo|\bpostal|\bdominio|matricula/,'¿El número es un código o un prefijo?','no','no','no','no','no'],
[/independen|constitucion|aniversario|fundacion del pais|fiesta nacional/,'¿Tiene que ver con la independencia o la fundación del país?','no','no','no','no','no'],
[/\bcoloni|\bimperi|conquist|revolucion|dictadur|\bdictador|golpes? de estado|franquis|\bnazi|hitler|guerra fria|muro de berlin/,'¿Tiene que ver con la historia política?','no','no','no','no','no'],
[/\btratados?\b|\bacuerdos?\b|\bpactos?\b|\bcumbres?\b|diploma[ct]|embajad/,'¿Tiene que ver con tratados, cumbres o embajadas?','no','no','no','no','no'],
[/parlament|diputad|senador|\bministr|partidos? politico|democraci|\bprincip[ea]|\bprincesa|corona\b|referendum|\bizquierda|\bderecha/,'¿Tiene que ver con la política?','no','no','no','no','no'],
[/\bpartidos?\b/,'¿El número cuenta partidos?','no','no','no','no','no'],
[/provincia|\bregion(es)?\b|\bestados\b|comunidades autonomas|municipio|\bpueblos\b|territorio/,'¿El número cuenta regiones o provincias?','no','no','no','no','no'],
[/\bimpuesto|\bdeuda|\bsalari|\bsueldo|\bparo\b|desempleo|\bbolsa\b|inflacion|bitcoin|millonari|\bdolar|\boro\b|\bplata\b|\bpobre|\bprecio/,'¿Tiene que ver con el dinero?','no','no','no','no','no'],
[/dibujos animados|\bcomics?\b|superheroe|\bseries?\b|netflix|\bficcion|personajes?\b|\bdisney|\banime\b|\bleyenda|mitolog|\bcuentos?\b/,'¿Tiene que ver con series, cómics o personajes de ficción?','no','no','no','no','no'],
[/\bteatro|\bopera\b|\bcirco|\bmagia|\bmagos?\b|marioneta/,'¿Tiene que ver con el teatro, la ópera o el circo?','no','no','no','no','no'],
[/\bhumor|\bchiste|gracios|comedia|\bcomico/,'¿Es algo de humor?','no','no','no','no','no'],
[/\bnovela|\bpoesia|\bpoeta|\bpoema|filosof|escultur|arquitect|\bcuadros?\b|fotograf/,'¿Tiene que ver con libros, pintura o fotografía?','no','no','no','si','no'],
[/ordenador|informatic|\brobot|inteligencia artificial|\bmoviles\b|\bsatelite|\bplaneta|\bluna\b|\bcohete|\bnasa\b|\bquimic|biolog|\bespacio\b|descubri|\bestrellas?\b|\bpatentes?\b|astronom/,'¿Tiene que ver con la ciencia?','no','no','no','no','no'],
[/\bjamon|\bpan\b|\bpizza|\bpaella|\bcafe\b|chocolate|\bdulces?\b|\bfrutas?\b|verdura|\baceite|\bcarne|\bpescado|\bbebid|\bbeber?\b|alcohol|\bwhisky|\brecetas?\b|\bplatos?\b|\bchef|\btapas\b|\bhambre|aliment|\bsopa\b|\bpasta\b|\barroz|\bpostres?\b|\bdesayun|\bhuevos?\b|\bpatata/,'¿Tiene que ver con la comida?','no','no','no','no','no'],
[/\bropa\b|\bmoda\b|\bmodelos?\b|\bzapat|\btrajes?\b|\bperfume|\bjoyas?\b|diamante|\btatuaj|\bpeinado/,'¿Tiene que ver con la moda?','no','no','no','no','no'],
[/\bgatos?\b|\bleon(es)?\b|\baguila|elefante|\bpajaro|\baves?\b|\bpez\b|\bpeces\b|insecto|\blobos?\b|\bosos?\b|\bvacas?\b|\bzoo|dinosaur|\bfauna|\bserpiente|\btiburon/,'¿Tiene que ver con animales?','no','no','no','no','no'],
[/\bbarcos?\b|\bnaval|bicicleta|carretera|autopista|\bpuertos?\b|\bmetro\b|\bcamion|transporte|\btrafico|\bvuel[ao]s?\b|\bvehiculo|\bestacion(es)?\b/,'¿Tiene que ver con los transportes?','no','no','no','no','no'],
[/\bdios(es)?\b|\bbiblia|\bbudis|cristian|\bmisas?\b|\bcatedral|mezquita|\btemplos?\b|\bfe\b|\bperegrin/,'¿Tiene que ver con la religión?','no','no','no','no','no'],
[/agricul|ganader|\bpesca\b|\bcultiv|\btrigo|\bcampo\b|\bcosecha/,'¿Tiene que ver con la agricultura o la pesca?','no','no','no','no','no'],
[/contamina|recicla|ecologi|medio ?ambient|\bco2\b|calentamiento|\bbasura/,'¿Tiene que ver con el medio ambiente?','no','no','no','no','no'],
[/\blagos?\b|\bdesiert|\bplayas?\b|oceano|cordillera|\bpicos?\b|\bagua\b|\blatitud|\bmeridiano|\bcoordenad/,'¿Tiene que ver con la geografía?','no','no','no','no','si'],
[/\bflor(es)?\b|\barbol|\bselva|\bjardin|\bpaisaje/,'¿Tiene que ver con la naturaleza?','no','no','no','no','no'],
[/profesion|\boficios?\b|bombero|abogad|\bmedicos\b|profesor|\bempleo|\bobrero|\bhuelga|\bsindicato/,'¿Tiene que ver con profesiones o con el trabajo?','no','no','no','si','no'],
[/\bvacuna|\bvirus|\bcancer|\bdeporte y salud|\bobes|\bsangre|\bcuerpo\b/,'¿Tiene que ver con la salud?','no','no','no','no','no'],
[/\bcomprar|\bcompra\b|\bvender|\bventas?\b|\btiendas?\b|supermercado/,'¿Es algo que se compra o se vende?','no','no','no','no','no'],
[/peligros|violen|\briesgo|\bmiedo/,'¿Es algo peligroso?','no','no','no','no','no'],
[/abstract|\bconcepto|sentimiento|\bemocion/,'¿Es algo abstracto?','no','no','no','no','no'],
[/vida diaria|dia a dia|cotidian|todos los dias|cada dia|a diario|\bdiari[oa]/,'¿Es algo de todos los días?','no','no','no','no','no'],
[/cada mes|mensual|cada semana|semanal|todos los meses/,'¿Ocurre cada semana o cada mes?','no','no','no','no','no'],
[/tradicion|costumbre|\bclasico\b/,'¿Es una tradición?','si','si','si','si','no'],
[/\bedicion(es)?\b/,'¿Tiene ediciones?','si','si','si','si','no'],
[/(numero|cuenta|son|cantidad|suma).*\banos\b/,'¿Cada unidad del número corresponde a un año concreto?','si','si','si','si','no'],
[/atenas|\bparis\b|san luis|londres|estocolmo|amberes|amsterdam|los angeles|\bberlin\b|helsinki|melbourne|\broma\b|\btokio|munich|montreal|\bmoscu|\bseul\b|barcelona|atlanta|s[iy]dn[e]?y|\bpekin|rio de janeiro/,'¿Es algo por lo que se recuerda a esa ciudad?','no','si','no','no','no'],
[/\bmadrid|sevilla|valencia|lisboa|\bviena|\bginebra|copenhague|nueva york|jerusalen|estambul|\bkiev|\bmilan\b|\bturin|\boslo|dublin/,'¿Es algo por lo que se recuerda a esa ciudad?','no','no','no','no','no'],
[/\bmapas?\b|\batlas\b|globo terraqueo/,'¿Se puede averiguar mirando un mapa?','no','no','no','no','si'],
[/internet|google|wikipedia|enciclopedia|\bbuscar|\bbusco|consult/,'¿Se puede encontrar buscando en internet?','si','si','si','si','si'],
[/calcul|matematic|\bsumar?\b|\bsuman\b|\brestar?\b|multiplic|formula matematica|operacion/,'¿Hay que hacer cálculos?','no','no','no','no','no'],
[/cultura general|\bconocid|\bsabe mucha gente/,'¿Es de cultura general?','si','si','si','si','si'],
[/futbol/,'¿Tiene que ver con el fútbol?','no','no','no','no','no'],
[/medalla/,'¿Son medallas ganadas?','no','no','no','no','no'],
[/eurocopa|champions|\bliga\b/,'¿Tiene que ver con el fútbol?','no','no','no','no','no'],
[/guerras? mundial/,'¿Tiene que ver con guerras?','no','no','no','no','no'],
[/\bmundial(es)?\b/,'¿Es un Mundial?','no','no','no','no','no'],
[/invierno|nieve|esqui/,'¿Tiene que ver con el invierno?','no','no','no','no','no'],
[/verano/,'¿Tiene que ver con el verano?','no','si','no','no','no'],
[/belleza|\bmiss\b|guap/,'¿Es un concurso de belleza?','no','no','no','no','no'],
[/\bcine|pelicula|\boscar|actor|actriz/,'¿Tiene que ver con el cine?','no','no','si','no','no'],
[/\btele(vision|visiv\w*)?\b|retransmi/,'¿Se ve por televisión?','si','si','si','no','no'],
[/music|cancion|\bcant(?!idad)|himno|melodia|\bpop\b|\brock\b|\bdiscos?\b|\bvoz\b|\bvoces\b|compositor|\bletra de|instrumento|guitarra|orquesta|\bcoros?\b|\bbandas?\b/,'¿Tiene que ver con la música?','si','no','no','no','no'],
[/festival/,'¿Es un festival?','si','no','no','no','no'],
[/\bbail|danza/,'¿Tiene que ver con el baile?','no','no','no','no','no'],
[/tenis|baloncesto|ciclis|formula 1|\bmoto|rugby|boxeo|golf|natacion/,'¿Es un solo deporte concreto?','no','no','no','no','no'],
[/deport|atlet|\bpistas?\b/,'¿Tiene que ver con el deporte?','no','si','no','no','no'],
[/\bjuegos?\b/,'¿Tiene que ver con juegos?','no','si','no','no','no'],
[/guerra|batalla|ejercito|militar|invasion|invadi|conflicto/,'¿Tiene que ver con guerras?','no','no','no','no','no'],
[/politic|gobierno|president|elecciones|\brey|\breina|\brealeza|monarqu|republica/,'¿Tiene que ver con la política?','no','no','no','no','no'],
[/nobel/,'¿Son premios Nobel?','no','no','no','no','no'],
[/cienci|cientific|invent|espacial|astronaut|tecnolog/,'¿Tiene que ver con la ciencia?','no','no','no','no','no'],
[/comida|\bcenan?\b|\bcenar|\brestaurant|\bcomen?\b|\bcomer\b|\bcomid|cocina|gastronom|\bvino|cerveza|restaurante|michelin|queso/,'¿Tiene que ver con la comida?','no','no','no','no','no'],
[/religi|iglesia|\bpapas?\b|catolic|\bsantos?\b/,'¿Tiene que ver con la religión?','no','no','no','no','no'],
[/animal|\bperros?\b|\btoros?\b|caballo/,'¿Tiene que ver con animales?','no','no','no','no','no'],
[/\bcoches?\b|automovil|\btren|\bavion/,'¿Tiene que ver con los transportes?','no','no','no','no','no'],
[/\bmujer|\bhombres?\b/,'¿Es solo de hombres o solo de mujeres?','no','no','no','no','no'],
[/dinero|desarrollad|\bfiscal|econom|riqueza|\bric[oa]s?\b|\bpib\b|\beuros?\b|moneda|banco/,'¿Tiene que ver con el dinero?','no','no','no','no','no'],
[/poblacion|habitante/,'¿Depende de la población?','no','no','no','no','no'],
[/tamano|superficie|extension|\bgrandes?\b|\bpequen/,'¿Importa el tamaño del país?','no','no','no','no','no'],
[/idioma|lengua|\bhabla/,'¿Tiene que ver con el idioma?','no','no','si','si','no'],
[/color|franja|escudo|diseno|bandera/,'¿Importan los colores de las banderas?','no','no','no','no','no'],
[/frontera|geograf|\bmar\b|\bcosta|\brios?\b|montan|\bislas?\b|\bclima/,'¿Tiene que ver con la geografía?','no','no','no','no','si'],
[/turis|monumento|unesco|patrimonio/,'¿Tiene que ver con el turismo?','no','no','no','no','no'],
[/literatura|\blibro|escritor|pintor|pintura|museo/,'¿Tiene que ver con libros o pintura?','no','no','no','si','no'],
[/accidente|\bsufr|desastre|muert|terremoto|tragedia/,'¿Tiene que ver con una desgracia?','no','no','no','no','no'],
[/\bletras?\b|nombre/,'¿Tiene que ver con el nombre del país?','no','no','no','no','no'],
[/\bvot|jurado|\belig[ei]|\belegi/,'¿Hay votaciones?','si','si','si','si','no'],
[/ciudad|capital/,'¿Tiene que ver con las ciudades?','no','si','no','no','no'],
[/organizacion internacional/,'¿Tiene que ver con la ONU, la OTAN o algo parecido?','no','no','no','no','no'],
[/organiz|\bsedes?\b|hospeda|\banfitri|anfitri|\bacog|celebra|alberg/,'¿Cuenta cuántas veces han sido sede?','no','si','no','no','no'],
[/particip/,'¿Basta con participar para estar en la lista?','no','no','no','no','no'],
[/puesto|ranking|posicion|clasificacion/,'¿El número es un puesto en una clasificación?','no','no','no','no','no'],
[/\bgana|\bgano\b|venc|victori|triunf|campeon|titulo|premio|galardon|trofeo|\bcopa/,'¿Cuenta victorias o títulos?','si','no','si','si','no'],
[/concurs|compet|compit|torneo/,'¿Hay una competición?','si','si','si','no','no'],
[/cada (cuatro|4)/,'¿Suele ocurrir cada cuatro años?','no','si','no','no','no'],
[/cada (dos|2|tres|3|cinco|5|diez|10)\b/,'¿Ocurre cada dos, tres, cinco o diez años?','no','no','no','no','no'],
[/cada ano|todos los anos|\banual/,'¿Suele ocurrir todos los años?','si','no','si','si','no'],
[/\botan\b|\bonu\b|\bg ?(7|20)\b|\balianza/,'¿Tiene que ver con la ONU, la OTAN o algo parecido?','no','no','no','no','no'],
[/existe|desaparec/,'¿Existen todos hoy en día?','no','no','no','si','si'],
[/cultur/,'¿Tiene que ver con la cultura?','si','no','si','si','no'],
[/espectacul|\bshow\b|escenario|entreten/,'¿Es un espectáculo?','si','si','si','no','no'],
[/\bevento|acontecimiento/,'¿Es un evento?','si','si','si','no','no'],
[/\bpasado en|\bocurrido en|\bpaso en/,'¿Es algo que ha pasado en esos países?','no','si','no','no','no'],
[/\brecord/,'¿El número es un récord?','no','no','no','no','no'],
[/\barte\b|artist/,'¿Es algo artístico?','si','no','si','si','no'],
[/\botros? pais|nuevos? pais|pais(es)? nuevo|\bentrar\b/,'¿Podría entrar otro país en la lista?','si','si','si','si','no'],
[/\bsub(e|en|ir|ira)\b|aument|cambi|crec/,'¿El número puede subir con los años?','si','si','si','si','no'],
[/\bveces\b|\bcuenta\b|cantidad/,'¿El número cuenta veces?','si','si','si','si','no'],
[/consegu|logr|merito/,'¿Es algo que han conseguido?','si','si','si','si','no'],
[/\bsigue|actualidad|actualmente|todavia|\bhoy\b/,'¿Sigue ocurriendo hoy?','si','si','si','si','si'],
[/histori/,'¿Tiene que ver con hechos históricos, como guerras o revoluciones?','no','no','no','no','no'],
[/antigu/,'¿Empezó antes de 1900?','no','si','no','no','no'],
[/siglo (xix|19)\b/,'¿Empezó en el siglo XIX?','no','si','no','no','no'],
[/siglo (xx|20)\b/,'¿Empezó en el siglo XX?','si','no','si','si','no'],
[/(es|empezo|nacio) (de|en) este (siglo|milenio)/,'¿Empezó en este siglo?','no','no','no','no','no'],
[/este siglo|este milenio|siglo (xxi|21)\b|recient|ultimos anos/,'¿Ha ocurrido también en este siglo?','si','si','si','si','no'],
[/noticia|telediario|periodico|\bprensa/,'¿Sale en las noticias?','si','si','si','si','no'],
[/\borden\b|ordenad/,'¿Importa el orden de las banderas?','no','no','no','no','no'],
[/\bobjeto|\btocar\b|\bcosa fisica/,'¿Es un objeto?','no','no','no','no','no'],
[/edificio|constru|\btorres?\b|castillo|puente/,'¿Cuenta edificios o construcciones?','no','no','no','no','no'],
[/lugar|\bsitios?\b/,'¿El número cuenta lugares?','no','no','no','no','no'],
[/salud|enferm|medic|hospital|pandemia/,'¿Tiene que ver con la salud?','no','no','no','no','no'],
[/\bley(es)?\b|justicia|delito|crimen|carcel|\bpena de/,'¿Tiene que ver con las leyes o el crimen?','no','no','no','no','no'],
[/escuela|colegio|universidad|educaci|estudi/,'¿Tiene que ver con la educación?','no','no','no','no','si'],
[/empresa|\bmarcas?\b|fabric|producto|export|comercio|industria|\btrabajo/,'¿Tiene que ver con empresas o productos?','no','no','no','no','no'],
[/energia|petroleo|nuclear|electricidad|\bminas?\b/,'¿Tiene que ver con la energía?','no','no','no','no','no'],
[/viaj|aeropuerto|emigr|inmigr/,'¿Tiene que ver con los viajes?','no','no','no','no','no'],
[/naturaleza|\bplantas?\b|bosque|volcan|parques?/,'¿Tiene que ver con la naturaleza?','no','no','no','no','no'],
[/internacional/,'¿Es algo internacional?','si','si','si','si','si'],
[/publico|espectador|audiencia|que se ve\b|para ver\b/,'¿Tiene público?','si','si','si','si','no'],
[/divert|diversion|\bocio\b/,'¿Es algo para divertirse?','si','si','si','no','no'],
[/\bpersonas?\b|\bfamos/,'¿El número cuenta personas?','no','no','no','si','no'],
[/\b(buen|mal|positiv|negativ)[oa]s?\b/,'¿Es algo bueno para el país?','si','si','si','si','no'],
[/\bmodern/,'¿Empezó en el siglo XX o después?','si','no','si','si','no'],
[/\bimportante|relevan|\bpopular|prestigi|\bfama\b/,'¿Es algo conocido por mucha gente?','si','si','si','si','no'],
[/\bconcierto|\bactuacion|\bactuan|\bgala\b/,'¿Hay actuaciones?','si','si','si','no','no'],
[/emocionante|\bbonito|\balegr|\bfeliz|\bfiestas?\b|celebracion/,'¿Es algo festivo?','si','si','si','no','no'],
[/orgullo|presum/,'¿Es algo bueno para el país?','si','si','si','si','no'],
[/\bgente\b|\bhuman[oa]s?\b|participantes/,'¿Participan personas?','si','si','si','si','no'],
[/\breal\b|\bverdad\b|\bhechos?\b/,'¿Son hechos reales?','si','si','si','si','si'],
[/\bfechas?\b|\bdias?\b/,'¿El número es una fecha?','no','no','no','no','no'],
[/\bgrupos? de paises|asociacion|\bmiembros?\b|pertenec|\bcomunidad\b/,'¿Es una organización a la que pertenecen?','no','no','no','no','no']];
// Temas propios de cada reto, por delante de TEMAS (solo valen en su reto): [regex, 'si'|'no', 1 si vale aunque se cite un país].
const PROPIOS=[[],[],[
[/(lo|los|se) (dan?|entregan?|celebran?) en (espana|suecia|francia|italia|alemania|reino unido|inglaterra|suiza|europa)/,'no',1],
[/metalico|en dinero|premio (espanol|europeo|frances|italiano|de espana)/,'no'],
[/premio (americano|estadounidense|norteamericano)/,'si'],
[/\bplaneta\b|literari|toda (una |la |su )?(vida|carrera)|honorific/,'no'],
[/(son|numero de|cuentan?) .*(idiomas|lenguas|dialectos)/,'no'],
[/ceremonia/,'si'],
[/(celebra|entrega|\bda|organiza|concede)\w* (siempre )?(en )?espana\b/,'no',1],
[/(particip|asist|hay|salen|van)\w* .*(actor|actri)/,'si'],
[/\bgoyas?\b|globos? de oro|\bcannes|\bvenecia|berlinale|oso de oro|\bbafta|\bemmy|leon de oro|palma de oro|festival|\bseries?\b|telenovela/,'no'],
[/\bactor|\bactri[zc]|\bguion|\bfotografia|banda sonora|\befectos|maquillaje|\bmontaje|cortometraje|\bcortos\b|documental|\banimacion|animad[oa]|\bdibujos|mejor director/,'no'],
[/nominad|nominacion|candidatur/,'no'],
[/peliculas? .*(rodad|filmad|grabad|producid|estrenad|taquill)|salas? de cine|numero de (cines|peliculas)$|taquilla|\bfamosos nacidos/,'no'],
[/(peliculas?|cine|hablad[oa]s?|rodad[oa]s?) (de |en )?(ingles|inglesa|americana|estadounidense)|peliculas? (musical|de (terror|risa|guerra|accion|miedo|amor))/,'no'],
[/(premio|galardon)\w* .*(nobel|music|liter|deport|cient|\bpaz\b|teatro|television)/,'no'],
[/extranjer|habla no|otr[oa]s? (idioma|lengua)|version original|subtitul|no (sea|es|este|son) .*ingles|doblad/,'si'],
[/(celebra|entrega|organiza|nacio|ocurre|\bes\b|\bda\b|\bdan\b|decide)\w* (siempre )?en (estados unidos|eeuu|usa|los angeles|hollywood|california|america)\b/,'si',1],
[/\bcine|pelicula|\bfilm|largometraje|hollywood|\bdirector|\bacademia|alfombra roja|estatuilla|gran pantalla|\boscar|los angeles|\bcalifornia|septimo arte/,'si'],
[/almodovar|\bgarci\b|\btrueba|amenabar|fellini|\bde sica|bergman|bunuel|truffaut|\bbong\b|farhadi|cuaron|campanella|sorrentino|benigni|tornatore|kurosawa|haneke|vinterberg|\btrier\b|\bang lee|salvatores|parasit|belle epoque|mar adentro|volver a empezar|todo sobre mi madre|la vida es bella|cinema paradiso|secreto de sus ojos|historia oficial|otra ronda|festin de babette|tigre y dragon|la gran belleza|amarcord|vida de los otros|valor sentimental|drive my car/,'si'],
[/spielberg|tarantino|scorsese|berlanga|\bbardem|penelope|banderas antonio|dicaprio|titanic|avatar|padrino|laberinto del fauno/,'no'],
[/\bpremios?\b|galardon|reconocimiento/,'si'],
[/\bmarzo\b/,'si'],[/\bfebrero\b|\binvierno\b|\bprimavera\b/,'no'],[/\bdomingos?\b/,'si'],
],[
[/\bactor|\bactri|premio (americano|estadounidense|norteamericano|europeo|frances|ingles)/,'no'],
[/\bpalabras\b/,'si'],
[/(son|numero de|cuentan?) .*(idiomas|lenguas|dialectos)/,'no'],
[/ceremonia/,'si'],
[/nobel|\bplaneta\b|\bnadal\b|(princesa|principe) de asturias|alfaguara|booker|pulitzer|herralde|romulo gallegos|premio nacional/,'no'],
[/letras? (del|de su|de cada|que tiene)|(numero|cuantas) (de )?letras|empieza por/,'no'],
[/quijote|sancho panza|alcala de henares|23 de abril|dia del libro|paraninfo/,'si'],
[/borges|onetti|sabato|octavio paz|carlos fuentes|bioy casares|carpentier|roa bastos|vargas llosa|cabrera infante|loynaz|\bmutis\b|jorge edwards|gonzalo rojas|\bpitol\b|gelman|\bpacheco\b|nicanor parra|poniatowska|del paso|sergio ramirez|ida vitale|peri rossi|cadenas\b|celorio|jorge guillen|damaso alonso|gerardo diego|luis rosales|\balberti|torrente ballester|buero vallejo|zambrano|\bayala\b|delibes|\bcela\b|jose hierro|\bumbral\b|jimenez lozano|ferlosio|gamoneda|\bmarse\b|ana maria matute|caballero bonald|goytisolo|\bmendoza\b|margarit|brines|mateo diez|\bpombo\b|fernandez cubas/,'si'],
[/garcia marquez|cortazar|neruda|gabriela mistral|isabel allende|benedetti|\blorca\b|machado|galdos|unamuno|\brulfo\b|bolano|galeano|reverte|ruiz zafon|marias\b|shakespeare/,'no'],
[/(premio|galardon)\w* .*(music|cine|deport|cient|\bpaz\b|teatro|television|periodis)/,'no'],
[/hablantes|bibliotec|libreri|editorial|libros? (vendid|publicad|leid|por |mas )|\bventas\b|mas vendid|numero de (libros|novelas|obras)$/,'no'],
[/pintor|pintura|\bpintar|\bcuadros?\b|escultur|arquitect|fotograf|museo/,'no'],
[/un solo libro|por un libro|(obra|novela|libro) concret|mejor (libro|novela|obra)|novela del ano/,'no'],
[/(toda|conjunto) .*(vida|obra|carrera)|trayectoria|carrera literaria/,'si'],
[/traduc|otr[oa]s? (idioma|lengua)|(idioma|lengua|habla)\w* (en )?(ingles|frances|portugues)/,'no'],
[/(idioma|lengua|habl)\w* .*(espanol|castellan)|en (espanol|castellano)|hispanohabl|habla hispana|castellan|lengua espanola|(idioma|lengua) comun|mism[oa] (idioma|lengua)|hispanidad/,'si'],
[/literat|literari|escritor|\bautor|\blibro|\bnovel|\bpoe(t|s|m)|\bletras\b|\bleer\b|lectura|\blectores|\bescrib|\bescrit|\bensayo|\bcuentos?\b|\bcuentistas?|narrativ|filolog|humanidades|intelectual/,'si'],
[/(entrega|da|concede|celebra|organiza|convoca|otorga|nacio|decide)\w* (siempre )?(en )?espana\b|espana (lo|los) (da|entrega|concede|organiza|otorga)|\brey de espana|gobierno (de espana|espanol)/,'si',1],
[/(entrega|da) .*\brey(es)?\b|\bministerio|\bmadrid\b/,'si'],
[/\bpremios?\b|galardon|reconocimiento|condecora/,'si'],
[/\babril\b|\bnoviembre\b/,'si'],
[/\b(mayores|ancian|viej)[oa]?s?\b.*(gana|premi|recib)|(gana|premi|recib)\w* .*(mayores|ancian|viej)/,'si'],
[/(numero|cuenta|son) .*\bpersonas\b/,'si'],
],[
[/\bclima/,'no'],
[/educacion/,'no'],
[/\bcopas?\b|\bmundial|torneo/,'no'],
[/paises .*(visit|coloni|invad|conquist|pertenec|miembro|enemig|aliad)|\b(fronteras?|limites?) maritim/,'no'],
[/\b(rios?|lagos?|montanas?|islas?|volcan\w*|desiertos?|playas?|costas?|cordilleras?|andes|selvas?|amazon\w*|kilometros?|longitud|km|superficie|extension|tamano|altitud|altura|hectareas|puertos?|latitud|ecuador terrestre)\b/,'no'],
[/\bmapas?\b|\batlas\b|globo terraqueo|google maps|satelite/,'si'],
[/geograf|\bsituacion|\bposicion|\bubicacion|localizacion|donde (esta|estan)\b|\bcercan|proximidad|alrededor|\bal lado|\bjuntos\b|\bpegad|\btocan|\brode|terrestre|territori|\bcontiguo|\bperimetro/,'si'],
[/\bmar\b|maritim|oceano/,'no'],
[/(depende|relacion|que ver) .*(otros|demas|entre) paises|\botros paises\b|\bentre paises|paises de al lado/,'si'],
[/(numero|cuentan?|cantidad)\b.* (paises|naciones|territorios)$/,'si'],
[/\bfij[oa]s?\b|siempre (es |ha sido |sera )?(el |lo )?(mismo|igual)|permanente|\bestable/,'si'],
[/colegio|escuela|\bclase\b|asignatura|\bsociales\b|\baprend|\bestudia/,'si'],
[/\bfronter|\blimit(a|an|es|rofes)\b|\bcolind|\blind(a|an|e)\b/,'si'],
]];
// Próxima vez que toca (0: no es algo que ocurra), si es anual y cuántas ediciones ha habido.
const AGENDA=[[2027,1,70],[2028,0,30],[2027,1,70],[2027,1,51],[0,0,0]];
// Grupos de países: [patrón, cómo se dice, países de las listas que pertenecen]. La respuesta se calcula con la lista.
const GRUPOS=[
[/sudameric|suramerica|america del sur/,'de Sudamérica','Brasil,Argentina,Chile,Uruguay,Paraguay,Perú,Colombia,Venezuela,Bolivia,Ecuador,Guyana,Surinam'],
[/hispanoameric/,'de Hispanoamérica','México,Argentina,Chile,Uruguay,Paraguay,Perú,Colombia,Venezuela,Bolivia,Ecuador,Cuba,Nicaragua'],
[/latin|iberoameric/,'de Latinoamérica','México,Brasil,Argentina,Chile,Uruguay,Paraguay,Perú,Colombia,Venezuela,Bolivia,Ecuador,Cuba,Nicaragua'],
[/norteameric|america del norte/,'de Norteamérica','Estados Unidos,México,Canadá'],
[/centroameric|caribe/,'de Centroamérica o el Caribe','Cuba,Nicaragua'],
[/americ/,'de América','Estados Unidos,México,Canadá,Brasil,Argentina,Chile,Uruguay,Paraguay,Perú,Colombia,Venezuela,Bolivia,Ecuador,Guyana,Surinam,Cuba,Nicaragua'],
[/african?/,'de África','Argelia,Costa de Marfil,Sudáfrica'],
[/oriente (medio|proximo)/,'de Oriente Medio','Israel,Turquía,Irán'],
[/\basia/,'de Asia','Israel,Turquía,Azerbaiyán,Japón,Corea del Sur,China,Irán,Taiwán'],
[/oceania/,'de Oceanía','Australia'],
[/escandinav/,'escandinavos','Suecia,Noruega,Dinamarca'],
[/nordic|norte de europa|europa del norte/,'nórdicos','Suecia,Noruega,Dinamarca,Finlandia'],
[/\bbaltic/,'bálticos','Estonia,Letonia'],
[/balcan/,'de los Balcanes','Grecia,Serbia,Bulgaria,Yugoslavia,Bosnia'],
[/mediterrane/,'con costa mediterránea','España,Francia,Italia,Mónaco,Grecia,Turquía,Israel,Yugoslavia,Argelia,Bosnia'],
[/europa del este|este de europa|europa oriental/,'del este de Europa','Ucrania,Estonia,Letonia,Serbia,Rusia,Bulgaria,Yugoslavia,Unión Soviética,Checoslovaquia,Chequia,Hungría,Polonia,Bosnia'],
[/europa del sur|sur de europa/,'del sur de Europa','España,Italia,Grecia,Portugal,Mónaco,Serbia,Bulgaria,Yugoslavia,Bosnia'],
[/sovietic/,'de la antigua Unión Soviética','Ucrania,Estonia,Letonia,Rusia,Azerbaiyán,Unión Soviética'],
[/comunis/,'que han sido comunistas','Ucrania,Estonia,Letonia,Serbia,Rusia,Azerbaiyán,Bulgaria,Yugoslavia,Unión Soviética,China,Checoslovaquia,Chequia,Hungría,Polonia,Bosnia,Cuba'],
[/\barabes?\b/,'árabes','Argelia'],
[/musulman|islam/,'de mayoría musulmana','Turquía,Azerbaiyán,Argelia,Irán,Bosnia'],
[/hispanohablante|habla hispana|castellanohablante|(habl|idioma|lengua).*(espanol|castellano)/,'donde se habla español','España,México,Argentina,Chile,Uruguay,Paraguay,Perú,Colombia,Venezuela,Bolivia,Ecuador,Cuba,Nicaragua'],
[/angloparlante|anglosajon|anglofon|(habl|idioma|lengua).*ingles/,'de habla inglesa','Irlanda,Reino Unido,Estados Unidos,Australia,Canadá,Sudáfrica,Guyana'],
[/francofon|(habl|idioma|lengua).*frances/,'donde el francés es lengua oficial','Francia,Bélgica,Luxemburgo,Suiza,Mónaco,Canadá,Costa de Marfil'],
[/(habl|idioma|lengua).*aleman/,'donde el alemán es lengua oficial','Alemania,Austria,Suiza,Luxemburgo,Bélgica'],
[/monarqui|\b(tienen|con|hay) (algun )?(un )?(rey|reyes)\b/,'con monarquía','Suecia,Países Bajos,Luxemburgo,Reino Unido,Dinamarca,Noruega,España,Mónaco,Bélgica,Japón,Australia,Canadá'],
[/microestado|pais(es)? (muy |mas )?(pequen|diminut)/,'muy pequeños','Mónaco,Luxemburgo'],
[/(usa|tiene|zona|moneda)\w* .*\beuro\b|eurozona/,'que usan el euro','Irlanda,Países Bajos,Francia,Luxemburgo,Italia,Austria,España,Alemania,Mónaco,Bélgica,Estonia,Letonia,Grecia,Finlandia,Portugal,Bulgaria'],
[/(son|hay|algun\w*|paises?) (una |unas )?islas?\b|insular/,'que son islas','Irlanda,Reino Unido,Japón,Australia,Cuba,Taiwán'],
[/hemisferio sur/,'del hemisferio sur','Australia,Brasil,Argentina,Chile,Uruguay,Paraguay,Perú,Bolivia,Ecuador,Sudáfrica'],
[/hemisferio norte/,'del hemisferio norte','!Australia,Brasil,Argentina,Chile,Uruguay,Paraguay,Perú,Bolivia,Ecuador,Sudáfrica'],
[/(con|tiene\w*) (salida al |acceso al )?(mar|costa|playa)/,'con salida al mar','!Luxemburgo,Suiza,Austria,Serbia,Azerbaiyán,Checoslovaquia,Chequia,Hungría,Paraguay,Bolivia'],
[/(hay|son|paises|todos|todas) (\w+ )?republicas?/,'que son repúblicas','!Suecia,Países Bajos,Luxemburgo,Reino Unido,Dinamarca,Noruega,España,Mónaco,Bélgica,Japón,Australia,Canadá'],
[/sin (salida al )?(mar|costa)/,'sin salida al mar','Luxemburgo,Suiza,Austria,Serbia,Azerbaiyán,Checoslovaquia,Chequia,Hungría,Paraguay,Bolivia'],
[/(son|estan en|miembros?|paises|pertenec)\b.*\botan\b/,'de la OTAN','Países Bajos,Francia,Luxemburgo,Reino Unido,Dinamarca,Italia,Noruega,España,Alemania,Bélgica,Estonia,Letonia,Turquía,Grecia,Finlandia,Suecia,Portugal,Bulgaria,Estados Unidos,Canadá,Chequia,Hungría,Polonia'],
[/union europea|\bue\b|comunitari/,'de la Unión Europea','Irlanda,Suecia,Países Bajos,Francia,Luxemburgo,Dinamarca,Italia,Austria,España,Alemania,Bélgica,Estonia,Letonia,Grecia,Finlandia,Portugal,Bulgaria,Chequia,Hungría,Polonia',1],
[/europ/,'de Europa','Irlanda,Suecia,Países Bajos,Francia,Luxemburgo,Reino Unido,Suiza,Dinamarca,Italia,Austria,Noruega,Ucrania,España,Alemania,Mónaco,Bélgica,Yugoslavia,Estonia,Letonia,Grecia,Finlandia,Serbia,Rusia,Portugal,Bulgaria,Unión Soviética,Checoslovaquia,Chequia,Hungría,Polonia,Bosnia',1]];
const OTROS='Polonia,Marruecos,Argentina,Rumanía,Croacia,Hungría,Chequia,Checoslovaquia,Islandia,Malta,Chipre,Andorra,Egipto,Sudáfrica,India,Colombia,Chile,Cuba,Albania,Eslovenia,Eslovaquia,San Marino,Liechtenstein,Nueva Zelanda,Perú,Venezuela,Uruguay,Paraguay,Bolivia,Ecuador,Panamá,Costa Rica,Nicaragua,Honduras,El Salvador,Guatemala,República Dominicana,Haití,Jamaica,Puerto Rico,Bahamas,Trinidad y Tobago,Georgia,Armenia,Moldavia,Bielorrusia,Lituania,Bosnia,Macedonia,Montenegro,Kosovo,Vaticano,Escocia,Gales,Argelia,Túnez,Libia,Sudán,Etiopía,Somalia,Kenia,Uganda,Tanzania,Ruanda,Congo,Camerún,Nigeria,Níger,Ghana,Costa de Marfil,Senegal,Mali,Mauritania,Gambia,Guinea,Angola,Mozambique,Zambia,Zimbabue,Namibia,Botsuana,Madagascar,Cabo Verde,Irán,Irak,Siria,Líbano,Jordania,Palestina,Arabia Saudí,Yemen,Omán,Qatar,Kuwait,Baréin,Emiratos Árabes,Afganistán,Pakistán,Bangladés,Nepal,Sri Lanka,Birmania,Tailandia,Vietnam,Camboya,Laos,Malasia,Singapur,Indonesia,Filipinas,Taiwán,Mongolia,Corea del Norte,Kazajistán,Uzbekistán,Turkmenistán,Kirguistán,Groenlandia,Fiyi'.split(',');
const ALIAS={inglaterra:'Reino Unido','gran bretana':'Reino Unido',holanda:'Países Bajos',eeuu:'Estados Unidos','ee uu':'Estados Unidos',usa:'Estados Unidos',corea:'Corea del Sur',urss:'Unión Soviética','emiratos arabes unidos':'Emiratos Árabes','guayana francesa':'Guayana Francesa',guayana:'Guyana',suriname:'Surinam','republica checa':'Chequia',checos:'Chequia',hungaros:'Hungría',chilenos:'Chile',uruguayos:'Uruguay',paraguayos:'Paraguay',peruanos:'Perú',colombianos:'Colombia',nicaraguenses:'Nicaragua',venezolanos:'Venezuela',bolivianos:'Bolivia',ecuatorianos:'Ecuador',cubanos:'Cuba',iranies:'Irán',surcoreanos:'Corea del Sur',taiwaneses:'Taiwán',sudafricanos:'Sudáfrica',argelinos:'Argelia',
ingleses:'Reino Unido',britanicos:'Reino Unido',irlandeses:'Irlanda',suecos:'Suecia',holandeses:'Países Bajos',franceses:'Francia',suizos:'Suiza',daneses:'Dinamarca',italianos:'Italia',austriacos:'Austria',noruegos:'Noruega',ucranianos:'Ucrania',espanoles:'España',alemanes:'Alemania',belgas:'Bélgica',turcos:'Turquía',griegos:'Grecia',finlandeses:'Finlandia',serbios:'Serbia',rusos:'Rusia',portugueses:'Portugal',bulgaros:'Bulgaria',estadounidenses:'Estados Unidos',australianos:'Australia',japoneses:'Japón',mexicanos:'México',canadienses:'Canadá',coreanos:'Corea del Sur',chinos:'China',brasilenos:'Brasil',argentinos:'Argentina',polacos:'Polonia',marroquies:'Marruecos'};
const CIFRAS={una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,quince:15,veinte:20,veinticinco:25,treinta:30,cuarenta:40,cincuenta:50,cien:100};
const DECADAS={veinte:20,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90};
const plano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
// ¿Se diferencian como mucho en una letra (cambiada, de más, de menos o dos seguidas intercambiadas)?
function parecidas(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  const x=a.slice(i),y=b.slice(i);
  return a.length>6&&x.slice(1)===y.slice(1)&&a[0]===b[0]||x.slice(1)===y||x===y.slice(1)||x.length>1&&x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2);
}
const COMUNES=/^(entre|sobre|otr[oa]s|tienen?|estan?|haber|haya[ns]?|puede[ns]?|donde|hacer|hacen|mucho|muchos|varios|siempre|nunca|tanto|menos|mayor|menor|parte|cosas?|forma|solos?|algun[oa]?s?|ellos|ellas|estos|estas|desde|hasta|ahora|antes|luego|primer[oa]?|segund[oa]|persona|numero|lista|tengo|pasar?|pasan?|gusta|visto|abuel[oa]|sabria|cosas|manera|normal|mejor|peor|sueno|ventana|jugador|jugadores|camino|cambia|quien|quiere|seria|igual|pensar|junto|juntos|llama|pagar|paga)$/;
let RAICES;
// Corrige erratas: cambia cada palabra larga desconocida por la raíz de TEMAS o GRUPOS o el país que más se le parece.
function corrige(t,paises){
  RAICES??=[...new Set([...TEMAS,...GRUPOS].flatMap(x=>x[0].source.replace(/\\[bw]/g,' ').split(/[^a-z]+/)).filter(x=>x.length>4))];
  return t.split(' ').map(w=>{
    if(w.length<5||COMUNES.test(w)||RAICES.some(r=>w.startsWith(r)))return w;
    const p=paises.find(n=>n.length>4&&parecidas(w,n));if(p)return p;
    return RAICES.find(r=>r.length>5&&w.length<=r.length+3?[0,1,-1].some(d=>w.length>=r.length+d&&parecidas(w.slice(0,r.length+d),r)):w.length<=r.length+2&&(parecidas(w,r)||parecidas(w.slice(0,r.length),r)))||w;
  }).join(' ');
}
// Devuelve [pregunta entendida, 'si'|'no'], 'abierta' si no es de sí o no, 'doble' si mezcla dos cosas, o 'negada' si pregunta en negativo, o null si no la entiende.
function entiende(texto,retos,k){
  const t=plano(texto).replace(/\bq\b/g,'que').replace(/^(y|pero|entonces|oye|a ver|acaso) (?=.)/,'').replace(/\b(?:estamos |estais )?habl(?:amos|ando|ais|an) de\b/g,'tiene que ver con').replace(/\b(?:es )?anterior(?:es)? al?\b/,'antes de').replace(/\b(?:es )?posterior(?:es)? al?\b/,'despues de').replace(/\btras (?=la |\d)/,'despues de ').replace(/(antes de|despues de) la guerra$/,(_,a)=>a+(a==='antes de'?' 1936':' 1945')).replace(/\blos dos mil\b/,'los 2000').replace(/(antes de|despues de|desde) la (primera|segunda) guerra mundial/,(_,a,b)=>a+' '+(b==='primera'?a==='antes de'?1914:1918:a==='antes de'?1939:1945));
  if(/^(hola|adios|gracias|si|no|vale|ok|buen[oa]s (dias|tardes|noches))$|^(eres|me quieres|te gusta|sabes|estas)\b|te llamas/.test(t))return null;
  // Negaciones: un «no» se entendería de dos maneras; se pide la pregunta en afirmativo.
  if(!/no .*\bingles/.test(t)&&/^(no|nunca|jamas|ningun[oa]?|nada|tampoco)\b(?! se)|^no se\b|\b(que|pais|paises) (no|nunca) (es|son|se|esta|estan|tiene|tienen|ha|han|hay)\b(?! ?existe)|\bsin (ninguna )?(relacion|nada)/.test(t)||new RegExp('^('+[...retos[0].lista,...retos[1].lista].map(x=>plano(x[1])).concat(OTROS.map(plano),Object.keys(ALIAS)).join('|')+') (no|nunca|jamas|tampoco)\\b').test(t))return 'negada';
  // «¿Lo ganó Fulano?»: solo cuenta quién es, no que sea algo que se gana.
  const quien=/\b(?:gan[oó]|ganad[oa]|ganaron)\s+((?:(?:el|la|los|las)\s+)?[A-ZÁÉÍÓÚÑ].*?)[\s?!.]*$/.exec(texto);
  if(quien){
    const f=plano(quien[1]),pais=[...retos.flatMap(r=>r.lista.map(x=>x[1])),...OTROS].map(plano).concat(Object.keys(ALIAS)).some(n=>new RegExp('\\b'+n+'\\b').test(f));
    if(!pais){const a=PROPIOS[k].find(x=>x[0].test(f)),b=TEMAS.find(x=>x[0].test(f));return ['¿Lo ganó '+quien[1]+'?',a?a[1]:b?b[2+k]:'no']}
  }
  let x=interpreta(t,retos,k);
  if(x)return x;
  const paises=[...retos.flatMap(r=>r.lista.map(y=>y[1])),...OTROS].map(plano),c=corrige(t,paises);
  if(c!==t&&(x=interpreta(c,retos,k)))return x;
  // «¿Tiene que ver con X?» con un tema que no está en ninguna lista: lo relacionado con los retos ya está en TEMAS, así que no.
  const es=/^\W*(?:son|es)\s+(?:un|una|unos|unas)\s+([^?¿!.,;]{3,50}?)\W*$/i.exec(texto),vagas=/^(algo|cosas?|pais|paises|persona|lista|numero|numeros|dato|tema|tipo|forma|especie|clase|manera|verdad|mentira|respuesta|secreto|hecho|poco|gran|mucho|buen|buena|mal|mala|reto|que|no|si)$/;
  if(es&&!/ o | y /.test(es[1])&&!plano(es[1]).split(' ').some(w=>vagas.test(w)))return [texto.replace(/^[\s¿¡]*/,'¿').replace(/[\s?!.]*$/,'?').replace(/^¿(.)/,(_,a)=>'¿'+a.toUpperCase()),'no'];
  const m=/(?:que ver con|relacionad[oa]s? con|relaci[oó]n con|(?:n[uú]mero|cantidad) de|cuentan?|trata(?:n)? (?:de|del|sobre)|\bva(?:n)? (?:de|del|sobre))\s+([^?¿!.,;]{3,60})/i.exec(texto);
  if(!m||/ o | y /.test(m[1])||plano(m[1]).split(' ').some(w=>/^(algo|alguien|alguna?|algun|cosas?|esto|eso|ellos?|ellas?|paises?|numeros?|lista|respuesta|mundo|gente|vida|historia|pasado|futuro|mismo|todos?|todas?|nada|otr[oa]s?|que|lo)$/.test(w)))return null;
  return [`¿Tiene que ver con ${m[1].trim()}?`,'no'];
}
function interpreta(t,retos,k){
  if(/\bpistas?\b.*\b(dar|das|dame|quiero|necesito)|\b(dar|das|dame|quiero|necesito)\b.*\bpistas?\b|estoy cerca|voy (bien|mal|por)|buen camino|me ayudas|ayudame|me rindo/.test(t))return 'abierta';
  let aparte='';t=t.replace(/ (?:ademas de|aparte de|sin contar(?: a| con)?|quitando(?: a)?) (.+)$/,(_,a)=>{aparte=retos[k].lista.map(x=>x[1]).find(n=>a.includes(plano(n)))||'';return ''});
  const suyo=PROPIOS[k].find(x=>x[0].test(t));
  const lista=retos[k].lista,sn=b=>b?'si':'no',filas=lista.map(x=>[x[1],x[2].split(',').map(Number)]);
  if(!/^cuanto (mas|mayor)\b/.test(t)&&/^((en|de|a|con|por|desde|hasta|para) )?(que|cual|cuales|cuant[oa]s?|quien|quienes|donde|cuando|como|por que)\b/.test(t)&&!/^que (tiene|tienen) que ver|^(quien|el que) (mas tiene|tiene mas) (es|esta)\b/.test(t)||/^(dime|dame|explica|cuentame)\b/.test(t))return 'abierta';
  // Qué cuenta el número: si es otra cosa que veces, victorias, premios o sedes, no.
  const eurov=/eurovis/.test(t),cosa=/\b(?:numero|cantidad) (?:total )?de ([a-z]+)/.exec(t);
  if(!suyo&&!eurov&&/\b(gan\w*|vencid\w*|campeon\w*)\b/.test(t)&&/^(son|es el numero|es la cantidad|cuentan?|el numero|los numeros|numero|indica|tiene\w* que ver con (el numero|la cantidad|las veces)|cada numero)\b/.test(t)&&/\b(partidos?|futbol|champions|mundial(es)?|tours?|copas?|davis|baloncesto|guerras?|batallas?|elecciones|nobel|oscars?|medallas?|eurocopas?|ligas?|tenis|rugby|ciclis\w*|formula|motos|vueltas?|giros?|olimpi\w*|juegos|ajedrez|balonmano|carreras?|premios? de cine)\b/.test(t))return ['¿El número cuenta victorias en otra cosa?','no'];
  if(cosa&&!suyo&&!eurov&&!/ganador|premiad|galardonad/.test(t)&&!/^(veces|ocasiones|victorias?|triunfos?|titulos?|premios?|galardones|trofeos?|concursos?|certamenes|competiciones|campeonatos|ediciones|sedes|organizaciones|celebraciones|anos|exitos|logros|juegos|olimpiadas|eventos|acontecimientos|algo|paises|banderas|cosas|unidades|cada|la|el|los|las|esta|este|una|un|espana|francia|alemania|suiza|monaco|luxemburgo|grecia|australia|belgica|finlandia)$/.test(cosa[1]))return ['¿El número cuenta '+cosa[1]+'?','no'];
  if(cosa&&cosa[1]==='anos'&&/\b(lleva\w*|guerra|paz|sin|vida|antiguedad|independ\w*|gobierno|que tienen?)\b/.test(t))return ['¿El número mide tiempo?','no'];
  if(/^son festivales (organizad|celebrad)/.test(t))return ['¿Cuenta festivales organizados?','no'];
  if(/gana\w* .*mas (rapido|fuerte|alto|lejos)/.test(t))return ['¿Gana quien es más rápido o más fuerte?',k===1?'si':'no'];
  const nombres={...ALIAS};for(const n of [...retos.flatMap(r=>r.lista.map(x=>x[1])),...OTROS])nombres[plano(n)]=n;
  // Países citados, por orden de aparición; se quitan del texto para que no se confundan con temas.
  let sin=t;const citados=[];
  for(const n of Object.keys(nombres).sort((a,b)=>b.length-a.length)){const m=new RegExp('\\b'+n+'\\b').exec(sin);if(m){citados.push([m.index,nombres[n]]);sin=sin.replace(m[0],'#'.repeat(n.length))}}
  const cit=[...new Set(citados.sort((a,b)=>a[0]-b[0]).map(x=>x[1]))],pais=cit[0];
  sin=sin.replace(/#+/g,' ').replace(/\s+/g,' ').trim();
  const de=p=>filas.find(x=>x[0]===p)?.[1]||[],anos=de(pais),todos=filas.flatMap(x=>x[1]),primero=Math.min(...todos),ultimo=Math.max(...todos),tope=Math.max(...filas.map(x=>x[1].length));
  const temas=[...(suyo?[[suyo[0],'¿Tema propio?',...Array(k),suyo[1]]]:[]),...TEMAS.filter(x=>x[0].test(sin))],tema=temas[0],grupo=!/premio (americano|europeo)|good evening|\b(copas?|ligas?|torneos?) (de )?(america|africa|asia|europa)/.test(t)&&GRUPOS.find(x=>x[0].test(t));
  if(!k&&cit.length===1&&pais==='Grecia'&&/que ver|relacion/.test(t))return ['¿Tiene que ver con Grecia en especial?','no'];
  if(suyo?.[2])return ['¿Tema propio?',suyo[1]];
  // «¿X limita con Y?» en el reto de los vecinos.
  if(k===4&&cit.length&&/limit|fronter|vecin|colind|al lado|junto a/.test(t)&&!/\d|\bmas de|\bmenos de/.test(t)){
    const toca=(a,b)=>lista.some(x=>x[1]===a&&x[2].includes(b)||x[1]===b&&x[2].includes(a));
    if(cit.length===2)return [`¿${cit[0]} limita con ${cit[1]}?`,sn(toca(...cit))];
    if(cit.length===1){const o=lista.map(x=>x[1]).filter(x=>x!==pais);return [`¿Limitan con ${pais}?`,sn(/\b(hay|algun\w*)\b/.test(t)?o.some(x=>toca(x,pais)):o.every(x=>toca(x,pais)))]}
  }
  if(k!==4&&cit.length===2&&/\blimita|fronter/.test(t))return ['¿Tiene que ver con fronteras?','no'];
  // El que más tiene.
  if(!cit.length&&/\b(el|la|quien|pais) (que |con )?(mas|tiene mas|mas tiene)( tiene)?\b/.test(t)&&!/\d/.test(t)){
    const jefe=filas.find(f=>f[1].length===tope)[0],v=retos[k].visibles.map(c=>lista.find(x=>x[0]===c)[1]);
    if(/\b(cinco|visible|se ve|a la vista|pantalla)/.test(t))return ['¿El que más tiene está entre los cinco que se ven?',sn(v.includes(jefe))];
    if(grupo){const no=grupo[2][0]==='!',s=grupo[2].replace('!','').split(',');return [`¿El que más tiene es de los países ${grupo[1]}?`,sn(s.includes(jefe)!==no)]}
  }
  if(cit.length>1){
    if(cit.length>2)return 'doble';
    const [a,b]=cit,na=de(a).length,nb=de(b).length;
    if(/\bmas\b.*\bque\b|supera/.test(t))return [`¿${a} tiene un número más alto que ${b}?`,sn(na>nb)];
    if(/\bmenos\b.*\bque\b/.test(t))return [`¿${a} tiene un número más bajo que ${b}?`,sn(na<nb)];
    if(/por delante|por encima/.test(t))return [`¿${a} tiene un número más alto que ${b}?`,sn(na>nb)];
    if(/por detras|por debajo/.test(t))return [`¿${a} tiene un número más bajo que ${b}?`,sn(na<nb)];
    if(/mism[oa]|igual|empat/.test(t))return [`¿${a} y ${b} tienen el mismo número?`,sn(na&&na===nb)];
    if(/ y /.test(t)&&(!tema||/\blista\b|\baparece|\bsalen?\b/.test(t)))return [`¿Están ${a} y ${b} en la lista completa?`,sn(na&&nb)];
    return 'doble';
  }
  if(/ o /.test(t)&&!/victorias o titulos|hombres o|mas o menos|uno o|una o/.test(t)&&new Set(temas.map(x=>x[1])).size+(grupo?1:0)>1)return 'doble';
  if(suyo&&!cit.length&&!grupo&&!/\d/.test(t))return ['¿Tema propio?',suyo[1]];
  // Solo las cinco banderas que se ven.
  if(/\b(l[oa]s|est[oa]s) (cinco|5)\b|\bque (se ven|veo|vemos|salen|aparecen|se muestran|ensen\w*)\b|\best[oa]s (paises|banderas)\b/.test(t)&&grupo){
    const no=grupo[2][0]==='!',s=grupo[2].replace('!','').split(','),v=retos[k].visibles.map(c=>lista.find(x=>x[0]===c)[1]),n=v.filter(f=>s.includes(f)!==no).length;
    return /\b(hay|algun\w*)\b/.test(t)?[`Entre los cinco que se ven, ¿hay países ${grupo[1]}?`,sn(n>0)]:[`¿Los cinco que se ven son países ${grupo[1]}?`,sn(n===5)];
  }
  // Años seguidos.
  if(/\bseguid[oa]s?\b|consecutiv/.test(t)){
    const c=/\b(dos|tres|cuatro|cinco|\d)\b/.exec(t),n=c?CIFRAS[c[1]]??+c[1]:2,racha=a=>a.some(x=>[...Array(n).keys()].every(i=>a.includes(x+i)));
    return [`¿${pais||'Algún país'} lo consiguió ${n===2?'dos':n} años seguidos?`,sn(pais?racha(anos):filas.some(f=>racha(f[1])))];
  }
  // Cifras y años que aparecen en la pregunta.
  const Y='(1[5-9]\\d\\d|20\\d\\d)',entre=new RegExp('\\bentre (?:el )?'+Y+' y (?:el )?'+Y+'\\b').exec(t),
    q=new RegExp('\\b(antes|despues|a partir|desde) (?:de |del )?(?:ano )?'+Y+'\\b').exec(t),y=new RegExp('\\b'+Y+'\\b').exec(t),
    dec=!/\bhace\b/.test(t)&&/\b(?:anos|decada de(?: los)?|en los) (\d0|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)\b(?! (?:pais|bander|ultim))/.exec(t),
    hoy=/\bano que viene|proximo ano|ano proximo|siguiente ano\b/.test(t)?new Date().getFullYear()+1:/\beste ano\b/.test(t)?new Date().getFullYear():/\bano pasado\b/.test(t)?new Date().getFullYear()-1:0,
    c=/\b(una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|veinticinco|treinta|cuarenta|cincuenta|cien|\d{1,3})\b/.exec(t),num=c&&(CIFRAS[c[1]]??+c[1]),
    mas=c&&new RegExp('\\b(?:mas|mayor(?:es)?|supera\\w*|pasan?)(?: (?:de|que|del|a|los|las))* '+c[1]+'\\b').test(t),menos=c&&new RegExp('\\b(?:menos|menor(?:es)?)(?: (?:de|que|del|a))* '+c[1]+'\\b').test(t),alMenos=c&&new RegExp('(?:al menos|minimo) (?:de )?'+c[1]+'\\b').test(t);
  const quien=pais?`A ${pais} le tocó alguna vez`:'Ocurrió alguna vez',fechas=pais?anos:todos;
  if(entre)return [`¿${quien} entre ${entre[1]} y ${entre[2]}?`,sn(fechas.some(a=>a>=+entre[1]&&a<=+entre[2]))];
  const siglo21=/\b(?:los|anos|decada de(?: los)?) (20[012]0)\b/.exec(t);
  if(siglo21){const d=+siglo21[1];return [`¿${quien} entre ${d} y ${d+9}?`,sn(fechas.some(a=>a>=d&&a<d+10))]}
  if(dec&&!pais&&/empez|empiez|nacio|comenz|primer/.test(t)){const d=1900+(DECADAS[dec[1]]??+dec[1]);return [`¿Empezó en los años ${d-1900}?`,sn(primero>=d&&primero<d+10)]}
  if(dec){const d=1900+(DECADAS[dec[1]]??+dec[1]);if(d>=1920)return [`¿${quien} en los años ${d-1900}?`,sn(fechas.some(a=>a>=d&&a<d+10))]}
  if(pais){
    const fila=anos.length>0,otro=/\b(?:algun\w*|alguien|otro|hay)\b.* (mas|menos) que\b/.exec(t);
    if(otro&&fila)return [`¿Algún país tiene un número más ${otro[1]==='mas'?'alto':'bajo'} que ${pais}?`,sn(filas.some(f=>otro[1]==='mas'?f[1].length>anos.length:f[1].length<anos.length))];
    if(pais==='España'&&/franco\b|franquis|dictadura/.test(t))return ['¿A España le tocó durante el franquismo?',sn(anos.some(a=>a>=1939&&a<=1975))];
    if(pais==='España'&&/democracia/.test(t))return ['¿A España le tocó en democracia?',sn(anos.some(a=>a>=1978))];
    if(tema&&tema[2+k]==='no'&&/^(es|son) /.test(t)&&!/\blista\b|que mas/.test(t)&&!/ tiene/.test(t)&&!/\d/.test(t))return [tema[1],'no'];
    if(/este (siglo|milenio)|siglo xxi\b|siglo 21/.test(t))return ['¿'+pais+' tiene alguna fecha de este siglo?',sn(anos.some(a=>a>2000))];
    if(/siglo pasado|siglo xx\b|siglo 20/.test(t))return ['¿'+pais+' tiene alguna fecha del siglo XX?',sn(anos.some(a=>a>1900&&a<2001))];
    if(q){const antes=q[1]==='antes',inc=/partir|desde/.test(q[1]);return [`¿${pais} tiene alguna fecha ${antes?'antes de':inc?'a partir de':'después de'} ${q[2]}?`,sn(anos.some(a=>antes?a<+q[2]:inc?a>=+q[2]:a>+q[2]))]}
    const e=y?+y[1]:hoy;
    if(e)return e===2028&&k===1&&pais==='Estados Unidos'?['¿A Estados Unidos le toca en 2028?','si']:e>2026?null:['¿A '+pais+' le tocó en '+e+'?',sn(anos.includes(e))];
    const puesto=/\bel (segundo|tercero)\b/.exec(t);if(puesto&&fila){const o=[...new Set(filas.map(f=>f[1].length))].sort((a,b)=>b-a);return [`¿${pais} es ${puesto[0]}?`,sn(anos.length===o[puesto[1]==='segundo'?1:2])]}
    if(/primer/.test(t))return ['¿'+pais+' fue el primero?',sn(anos.includes(primero))];
    if(/\bultim[oa]\b/.test(t)&&!/ultimo puesto|quedar? ultim/.test(t))return [`¿${pais} es el último de la lista al que le ha tocado?`,sn(anos.includes(ultimo))];
    if(/\b(el|la|los|las|pais) (que|de|con) mas\b|\bel maximo\b|\bmas que (nadie|ningun|todos|el resto|los demas)|\brecord|\blider|encabeza|numero mas alto|\bmas veces\b/.test(t))return [`¿${pais} tiene el número más alto?`,sn(anos.length===tope)];
    const tramo=/\bentre (?:el )?(\d{1,2}) y (?:el )?(\d{1,2})\b/.exec(t);
    if(tramo)return [`¿El número de ${pais} está entre ${tramo[1]} y ${tramo[2]}?`,sn(anos.length>=+tramo[1]&&anos.length<=+tramo[2])];
    if(num!=null&&(/^(y )?( ?(solo|tiene|son|solamente|unicamente))* ?(una|uno|dos|tres|cuatro|cinco|seis|siete|\d)( veces| vez)?$/.test(sin)||/\b(vez|veces|numero|tiene|menos|mas|gan\w*|consig\w*|titulos|victorias|un|el)\b/.test(t))){
      if(alMenos)return [`¿El número de ${pais} es ${num} o más?`,sn(anos.length>=num)];
      if(mas)return [`¿El número de ${pais} es mayor que ${num}?`,sn(anos.length>num)];
      if(menos)return [`¿El número de ${pais} es menor que ${num}?`,sn(anos.length<num)];
      return ['¿El número de '+pais+' es '+num+'?',sn(anos.length===num)];
    }
    if(!tema||/\blista\b|\bparticip|\baparece|\bsale\b|\bfalta\b|\bestaria\b|\bestan?\b/.test(t)||tema[2+k]==='si'&&/\bgan|\bvenc|consig|consegu|logr|organi|\bsede|\bacog|celebr|\bveces\b/.test(sin))return ['¿Está '+pais+' en la lista completa?',sn(fila)];
    return [tema[1],tema[2+k]];
  }
  const siglos=/\bmas de un siglo\b|\bmas de cien anos\b/.test(t)&&/^(es|existe|tiene|lleva|viene)\b/.test(t);
  if(siglos)return ['¿Existe desde hace más de 100 años?',sn(new Date().getFullYear()-primero>100)];
  const edad=/\btienen? (mas|menos) de (\d+|un|dos|veinte|treinta|cuarenta|cincuenta|cien) (anos|siglos?)\b/.exec(t);
  if(edad){const n=(edad[2]==='un'?1:CIFRAS[edad[2]]??+edad[2])*(edad[3]==='anos'?1:100),viejo=new Date().getFullYear()-primero;return [`¿Existe desde hace ${edad[1]==='mas'?'más':'menos'} de ${n} años?`,sn(edad[1]==='mas'?viejo>n:viejo<n)]}
  if(/empez|comenz|nacio|inici/.test(t)&&/siglo pasado/.test(t))return ['¿Empezó en el siglo XX?',sn(primero>1900&&primero<2001)];
  if(q){const antes=q[1]==='antes';return antes||!/desde|partir/.test(q[1])?[`¿Empezó ${antes?'antes':'después'} de ${q[2]}?`,sn(antes?primero<+q[2]:primero>+q[2])]:[`¿Empezó en ${q[2]} o después?`,sn(primero>=+q[2])]}
  // Hace tanto tiempo.
  const yaHoy=new Date().getFullYear(),ulti=/\bultim[oa]s (\d+|\w+) anos\b/.exec(t),hace=/\bhace (mas|menos) de (\d+|\w+) (anos|siglos?)\b/.exec(t),cifra=x=>/^\d+$/.test(x)?+x:CIFRAS[x];
  if(ulti&&cifra(ulti[1]))return [`¿Ha ocurrido en los últimos ${cifra(ulti[1])} años?`,sn(todos.some(a=>a>=yaHoy-cifra(ulti[1])))];
  if(hace&&cifra(hace[2])&&!/empez|comenz|nacio|invent/.test(t)){const n=cifra(hace[2])*(hace[3]==='anos'?1:100);return [`¿Ocurrió alguna vez hace ${hace[1]==='mas'?'más':'menos'} de ${n} años?`,sn(todos.some(a=>hace[1]==='mas'?a<yaHoy-n:a>yaHoy-n))]}
  const corto=/\b(?:en|del) (?:el )?(\d\d)$/.exec(t);
  if(corto){const s=+corto[1],a=s<=26?2000+s:1900+s;return [`¿Hay algún país con el año ${a}?`,sn(todos.includes(a))]}
  if(/entre (las )?(dos )?guerras|periodo de entreguerras/.test(t))return ['¿Ocurrió alguna vez entre 1919 y 1938?',sn(todos.some(a=>a>1918&&a<1939))];
  if(/posguerra/.test(t))return ['¿Ocurrió alguna vez entre 1946 y 1959?',sn(todos.some(a=>a>1945&&a<1960))];
  const e=y?+y[1]:hoy;
  if(e){
    if(/primer|empez|comenz|empiez|nacio|inici/.test(t))return [`¿Empezó en ${e}?`,sn(primero===e)];
    if(/eurocopa|mundial|\bexpo|futbol|champions|\bliga\b/.test(sin)&&tema)return [tema[1],tema[2+k]];
    if(e>2026){
      if(e>2040)return null;
      if(/proxim|siguiente/.test(t)&&y)return [`¿La próxima vez será en ${e}?`,sn(e===AGENDA[k][0])];
      return [`¿Está previsto que haya otro en ${e}?`,sn(!!AGENDA[k][0]&&(!!AGENDA[k][1]||e%4===0))];
    }
    if(/ultim/.test(t))return [`¿La última vez de la lista es ${e}?`,sn(ultimo===e)];
    return [`¿Hay algún país con el año ${e}?`,sn(todos.includes(e))];
  }
  const ini=/\b(?:empie[cz]\w*|comien[cz]\w*) (?:por|con) (?:la )?(?:letra )?([a-z])\b/.exec(t);
  if(ini)return [`¿Algún país de la lista empieza por ${ini[1].toUpperCase()}?`,sn(filas.some(f=>plano(f[0])[0]===ini[1]))];
  if(/bisiesto/.test(t))return ['¿Ocurre solo en años bisiestos?',sn(todos.every(a=>a%4===0&&(a%100||a%400===0)))];
  if(/anos? pares?/.test(t))return ['¿Ocurre solo en años pares?',sn(todos.every(a=>a%2===0))];
  if(/anos? impares?/.test(t))return ['¿Ocurre solo en años impares?',sn(todos.every(a=>a%2))];
  if(/\bpares\b/.test(t))return ['¿Todos los números son pares?',sn(filas.every(f=>f[1].length%2===0))];
  if(/\bimpares\b/.test(t))return ['¿Todos los números son impares?',sn(filas.every(f=>f[1].length%2))];
  if(!cit.length){
    const siempre=/siempre/.test(t),con=n=>filas.filter(f=>f[1].length===n).length,top=con(tope),orden=filas.map(f=>f[1].length).sort((a,b)=>b-a);
    if(/empat/.test(t)&&/\b(arriba|primer\w*|cabeza|mas alto|lider\w*|maximo)\b/.test(t))return ['¿Hay empate en el número más alto?',sn(top>1)];
    if(!siempre&&/\b(hay|algun\w*|tienen)\b.*\bempat|(?<!todos .*)mismo numero/.test(t))return ['¿Hay países con el mismo número?',sn(new Set(orden).size<orden.length)];
    if(/todos .*mismo continente|mismo continente.*todos/.test(t))return ['¿Están todos en el mismo continente?',sn(k===4)];
    if(/mism[oa] (idioma|lengua)/.test(t))return ['¿Todos hablan el mismo idioma?',sn(k===3)];
    const uno=/\b(?:algun\w*|hay) (?:hay |alguno |alguna )?con (?:solo )?(?:un )?(uno|una|1)$/.test(t);if(uno)return ['¿Hay alguno con 1?',sn(con(1)>0)];
    if(/(se ven|estan|salen|aparecen) (los|el) que mas/.test(t))return ['¿Se ve el país con el número más alto?',sn(retos[k].visibles.some(c=>lista.find(x=>x[0]===c)[2].split(',').length===tope))];
  }
  if(/\b(minimo|mas bajo|menor numero|numero menor|mas pequeno)\b/.test(t)&&num!=null&&!alMenos)return [`¿El número más bajo es ${num}?`,sn(Math.min(...filas.map(f=>f[1].length))===num)];
  if(/(de|en) (cada continente|(todos )?los (cinco )?continentes)/.test(t))return ['¿Hay países de los cinco continentes?','no'];
  if(/(mas de un|varios|distintos|diferentes) continente/.test(t))return ['¿Hay países de más de un continente?',sn(k!==4)];
  const conN=/\b(solo|mas de un|un unico|varios|algun|dos|tres) ?(?:hay )?(?:un )?(?:pais|paises) (?:con|que tienen?) (?:un |una |exactamente )?(\w+)$/.exec(t);
  if(conN&&(CIFRAS[conN[2]]||/^\d+$/.test(conN[2]))){
    const v=CIFRAS[conN[2]]??+conN[2],h=filas.filter(f=>f[1].length===v).length,m=conN[1];
    return [`¿Hay ${m} país con ${v}?`,sn(/solo|unico/.test(m)?h===1:/mas|varios/.test(m)?h>1:m==='dos'?h===2:m==='tres'?h===3:h>0)];
  }
  const seg=/\bel segundo (?:pais )?(?:tiene|es) (?:un )?(\w+)$/.exec(t),vs=seg&&(CIFRAS[seg[1]]??+seg[1]);
  if(vs)return [`¿El segundo número más alto es ${vs}?`,sn(filas.map(f=>f[1].length).sort((a,b)=>b-a)[1]===vs)];
  if(num!=null&&!/\baros\b|\bcada\b|\bhace\b|g ?\d|una sola|siglo|formula/.test(t)){
    const n=lista.length,compara=(v,que)=>[`¿${que} ${mas?'más de ':menos?'menos de ':alMenos?'al menos ':'exactamente '}${num}?`,sn(mas?v>num:menos?v<num:alMenos?v>=num:v===num)];
    if(/\btodos\b/.test(t)&&!/\bsuma|total/.test(t)&&(mas||menos||alMenos))return [`¿Todos los números son ${alMenos?'como mínimo':mas?'mayores que':'menores que'} ${num}?`,sn(filas.every(f=>alMenos?f[1].length>=num:mas?f[1].length>num:f[1].length<num))];
    if(/mayoria|mas de la mitad/.test(t))return [`¿La mayoría de los países tiene un ${num}?`,sn(filas.filter(f=>f[1].length===num).length*2>filas.length)];
    if(/\bsuma\w*\b|\ben total\b|todos juntos|\btotal\b/.test(t))return compara(todos.length,'Los números de toda la lista suman');
    if(/\bse (ha|han) \w+|edicion/.test(t)&&/\bveces\b|edicion/.test(t)&&!/\b(algun\w*|pais)\b/.test(t))return compara(AGENDA[k][2],'El número de ediciones celebradas es');
    if(/\blista\b/.test(t)&&!/^(una|uno)$/.test(c[1])&&!/\b(algun\w*|alguien|numeros?|veces|vez|con)\b/.test(t))return compara(n,'El número de países de la lista es');
    if(tema&&/esa ciudad|un solo deporte|esa persona/.test(tema[1]))return [tema[1],tema[2+k]];
    if(/\b(pais|paises|banderas|naciones)\b/.test(t)&&!/\b(algun|tiene|tienen|numero|veces|vez|con)\b/.test(t)&&num>1){
      if(alMenos)return [`¿Hay ${num} países o más en la lista?`,sn(n>=num)];
      return mas?[`¿Hay más de ${num} países en la lista?`,sn(n>num)]:menos?[`¿Hay menos de ${num} países en la lista?`,sn(n<num)]:[`¿Hay exactamente ${num} países en la lista?`,sn(n===num)];
    }
    if(/\b(algun|alguno|alguien|numeros?|veces|vez|tienen?|hay|maximo|llega\w*)\b/.test(t)&&!(tema&&/^(una|uno)$/.test(c[1])&&!/vez/.test(t))){
      if(/maximo|mas alto|mayor numero/.test(t))return [`¿El número más alto es ${num}?`,sn(tope===num)];
      if(alMenos||/\bllega/.test(t))return [`¿Algún país llega a ${num}?`,sn(tope>=num)];
      if(mas)return [`¿Algún país tiene un número mayor que ${num}?`,sn(tope>num)];
      if(menos)return [`¿Algún país tiene un número menor que ${num}?`,sn(filas.some(f=>f[1].length<num))];
      if(/\bvez\b|\bveces\b|algun|numero|\bcon\b/.test(t)&&!/^(una|uno)$/.test(c[1])||/(solo|unica) (una )?vez/.test(t))return [`¿Algún país tiene un ${num}?`,sn(filas.some(f=>f[1].length===num))];
    }
  }
  if(/todos .*mismo numero|todos .*igual/.test(t))return ['¿Todos los países tienen el mismo número?',sn(filas.every(f=>f[1].length===tope))];
  if(/\brepet|\brepit|varias veces/.test(t))return ['¿Algún país tiene un número mayor que 1?',sn(tope>1)];
  if(grupo&&!(tema&&/que ver|relacion/.test(t))&&!(tema&&TEMAS.indexOf(tema)<TEMAS.findIndex(x=>x[1]==='¿Nació en Europa?')+1&&/Europa/.test(tema[1]))){
    const no=grupo[2][0]==='!',s=grupo[2].replace('!','').split(','),n=filas.filter(f=>f[0]!==aparte&&s.includes(f[0])!==no).length;
    if(/mayoria|mas de la mitad|casi todos/.test(t))return [`¿La mayoría de los países de la lista son ${grupo[1].replace(/^(donde|que|con|sin)/,'países $1')}?`,sn(n*2>filas.length)];
    const alguno=/\b(hay|algun\w*|aparecen?|salen?|incluye|estan?)\b/.test(t)&&!/\b(todos|solo|solamente)\b/.test(t);
    if(!alguno&&(grupo[3]||/\b(todos|solo|solamente|unicamente|son|exclusiv\w*)\b/.test(t)))return [`¿Son todos países ${grupo[1]}?`,sn(n===filas.length)];
    return [`¿Hay algún país ${/^\d/.test(grupo[1])?'':grupo[1].replace('nórdicos','nórdico').replace('escandinavos','escandinavo').replace('bálticos','báltico').replace('árabes','árabe').replace('que han sido comunistas','que haya sido comunista').replace('muy pequeños','muy pequeño').replace('que son islas','que sea una isla').replace('que usan','que use').replace('que son repúblicas','que sea una república')} en la lista?`,sn(n>0)];
  }
  return tema?[tema[1],tema[2+k]]:null;
}
