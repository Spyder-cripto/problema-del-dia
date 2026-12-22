// Entiende preguntas libres sin servidor ni IA: busca el tema en el texto y lo traduce a una
// pregunta clara, que se enseña junto a la respuesta para que se vea qué se ha entendido.
// [patrón (minúsculas, sin tildes), pregunta, respuesta reto 1, respuesta reto 2]. Gana la primera que encaja.
const TEMAS=[
[/(victorias?|triunfos?|gana\w*|titulos?) .*deport|deport\w* gana/,'¿Cuenta victorias deportivas?','no','no'],
[/(un )?(solo|unico) deporte|deporte (concreto|unico)/,'¿Es un solo deporte concreto?','no','no'],
[/festival(es)? de (rock|jazz|cine|teatro|verano)/,'¿Es un festival de otro tipo?','no','no'],
[/concursos? (de|en) (la )?(tele|television)|musica y (la )?television|musica en directo/,'¿Es un concurso de música en televisión?','si','no'],
[/capital\w* .*cultura/,'¿Tiene que ver con las capitales de la cultura?','no','no'],
[/eurovis/,'¿Tiene que ver con Eurovisión?','si','no'],
[/got talent|concurso de talentos|operacion triunfo|la voz\b.*(programa|concurso)|masterchef/,'¿Es un programa de talentos?','no','no'],
[/aros\b|\banillos? (olimpic|de colores)/,'¿Tiene que ver con unos aros?','no','si'],
[/(suspend|cancel|aplaz)\w* .*guerra/,'¿Se suspendió por una guerra?','no','si'],
[/desde casa|en casa|desde el sofa/,'¿Se puede ver desde casa?','si','si'],
[/represent\w* (a )?(su|cada|un|al) (pais|nacion)|en nombre de su pais/,'¿Los participantes representan a su país?','si','si'],
[/(particip|concurs|compiten|gente)\w* .*(corren|nadan|saltan|lanzan|luchan|pelean)/,'¿Los participantes hacen deporte?','no','si'],
[/(particip|concurs|gente)\w* .*(cantan|actuan|tocan)/,'¿Los participantes cantan?','si','no'],
[/que ver con (una |las |la )?ceremonia|\bgalas?\b/,'¿Hay una ceremonia o una gala?','si','si'],
[/numeros? (son|es) (un )?(anos?|fechas?)$/,'¿Los números son años o fechas?','no','no'],
[/(es|son) (algo )?(de|del) (este siglo|siglo xxi)$/,'¿Empezó en este siglo?','no','no'],
[/periodico deportivo|prensa deportiva|\bmarca\b.*\bas\b|seccion de deportes/,'¿Sale en las páginas de deportes?','no','si'],
[/campeon\w* del mundo|campeonatos? (del mundo|mundial)/,'¿Cuenta mundiales ganados?','no','no'],
[/(gana|ganador|vence)\w* .*(organiza|celebra|acoge).*(siguiente|despues|proxim)|en el pais (que gana|ganador)/,'¿El ganador organiza la siguiente edición?','si','no'],
[/good evening|\bbonsoir|te deum|bezencon|julia varela|tony aguilar|\bauditorio|\bteatro\b.*celebr/,'¿Tiene que ver con una gala de televisión?','si','no'],
[/citius|altius|pebetero|\bllama\b|\bantorcha|paralimpic/,'¿Tiene que ver con una llama y una ceremonia?','no','si'],
[/himno.*(gana|ganador|podio)|(gana|ganador|podio).*himno/,'¿Suena el himno del que gana?','no','si'],
[/(invent|cre[oa]|fund|idea)\w* .*(frances|francia|baron)/,'¿Lo impulsó un francés?','no','si'],
[/\bjunior\b|version (infantil|juvenil|para (ninos|jovenes))/,'¿Existe una versión para jóvenes?','si','si'],
[/version de invierno|(tambien|otro|otros|uno) (de|en) invierno/,'¿Existe otra versión en invierno?','no','si'],
[/discapaci|adaptad[oa]/,'¿Existe una versión para personas con discapacidad?','no','si'],
[/\btrivial\b|pasapalabra|cultura general|saber y ganar|\bexpert[oa]s?\b/,'¿Podría salir en un concurso de preguntas?','si','si'],
[/diccionario/,'¿Hace falta un diccionario?','no','no'],
[/solo (en )?(las )?capital/,'¿Pasa solo en capitales?','no','no'],
[/en junio\b/,'¿Suele ser en junio?','no','no'],
[/\bexitos?\b|\bhonor|privilegio|\bhito|oportunidad|\bproeza|\bhazana/,'¿Es algo bueno para el país?','si','si'],
[/(tienen?|pasa en|ocurre en) todos los paises|todos los paises (del mundo )?(tienen|estan|salen)/,'¿Están en la lista todos los países del mundo?','no','no'],
[/(quieren|querri|gustaria tener|desean|aspiran|intentan)/,'¿Los países quieren tener un número alto?','si','si'],
[/(decid|elig|eleg)\w* .*(comite|federacion|organismo)|\bcomite/,'¿Lo decide un comité?','no','si'],
[/(decid|elig|eleg)\w* .*(publico|gente|espectador|audiencia)/,'¿El público decide parte del resultado?','si','no'],
[/ciudad.* (elig|eleg|decid)\w* .*antes/,'¿La ciudad se elige años antes?','no','si'],
[/obligatori|\bobligad/,'¿Es obligatorio?','no','no'],
[/voluntari|\bpresentarse|\binscrib|apuntarse/,'¿Participa solo quien quiere?','si','si'],
[/\bclasificarse|se clasifican|fase previa|\bpreliminar|\bcribas?\b/,'¿Hay que clasificarse antes?','si','si'],
[/big five|\bbig 5|cinco grandes/,'¿Algunos países pasan directos a la final?','si','no'],
[/\brelevos?\b|\bcombates?\b|\bporter[oa]s?\b|hay (carreras|partidos|goles|bicicletas|ciclistas|barcos|nadadores|gimnastas|saltos)|\bcronometr|\bpiragu|\btrampolin|\btatami|\bdisciplinas|\bmodalidades/,'¿Hay muchas pruebas deportivas distintas?','no','si'],
[/medallero/,'¿Hay un medallero?','no','si'],
[/\bvilla\b|alojamiento para/,'¿Hay una villa para los participantes?','no','si'],
[/fuegos artificiales|\bconfeti|\bpirotecn/,'¿Hay fuegos artificiales?','si','si'],
[/\bhumo\b|\bfocos\b|\bluces\b|\bestribillo|\bcoristas?\b|\bplayback|\bafinar?|\bdesafin|\bbailarin/,'¿Importa la puesta en escena?','si','no'],
[/\bheridos?\b|\bvictimas?\b|\bcatastrof|\bcrisis\b|\bincendio|\bhundi/,'¿Tiene que ver con una desgracia?','no','no'],
[/(vienen|hay|atrae|llegan|trae)\w* .*turis|viaj\w* (para|a) (ver|animar)|\baficionados viajan/,'¿Hay gente que viaja para verlo?','si','si'],
[/constru\w* .*(para|estadio|edificio)|\bobras\b|cambia\w* la ciudad|transform\w* la ciudad/,'¿Se hacen obras en la ciudad para ello?','no','si'],
[/(hacen|hay|cruzan) .*apuesta|se apuesta|casas de apuestas|quiniela/,'¿Hay quien apuesta sobre el resultado?','si','si'],
[/(apto|para) (los |las |todos los )?(nin|publico|familia)|todos los publicos|\bfamiliar\b/,'¿Lo puede ver toda la familia?','si','si'],
[/\bhoras\b.*\bdura|\bdura\w* .*\bhoras/,'¿Dura varias horas?','si','si'],
[/permanente|\bpara siempre|\bcontinu[oa]\b|\bconstante/,'¿Es algo permanente?','no','no'],
[/\bsuceso|\bprograma\b|\bactividad|\bcelebraci|\bcertamen|\bgran cita/,'¿Es un acontecimiento?','si','si'],
[/\bnormas?\b|\breglamento|\bderechos?\b|\bdecreto/,'¿Es una norma, una ley o un derecho?','no','no'],
[/\bferias?\b|\bcongreso|\bconferencia|\bmanifestacion|\bprotesta|\bepidemia|\basignatura|\bconvencion/,'¿Es una feria, un congreso o una protesta?','no','no'],
[/mayor a menor|de mas a menos/,'¿Están ordenados de mayor a menor?','si','si'],
[/alfabetic|orden cronologic/,'¿Están ordenados alfabéticamente o por fecha?','no','no'],
[/elegido est|escogido est|elegid[oa]s (por|al)|\\btruco\\b|\\btrampa\\b/,'¿La elección de estas cinco banderas tiene truco?','no','no'],
[/(antiguo|viejo|anterior).*(television|\btele\b|\bradio)/,'¿Es más antiguo que la televisión?','no','si'],
[/(antiguo|viejo|anterior).*(movil|internet|ordenador|\bmi\b|\byo\b)/,'¿Es más antiguo que internet?','si','si'],
[/dejado de|\bse acabo\b|\bterminado para siempre/,'¿Es solo algo del pasado?','no','no'],
[/qued\w* .*primer|\bprimeros puestos?\b|quedar primer/,'¿Cuenta victorias o títulos?','si','no'],
[/(pas[oa]|ocurr|celebr|hizo|hecho|fue|fueron|organiz|sucedi)\w*.*\balli\b|tuvo lugar|dentro de (esos|cada|sus|su)|en (esos|cada|su|sus) (propios? )?(pais|paises|territorio)|en suelo/,'¿Es algo que ha pasado en esos países?','no','si'],
[/la la la|waterloo|chiki chiki|slo ?mo\b|\beuphoria|vivo cantando|\beres tu\b|bailar pegados|\besa diva|\bzorra\b|puppet on|\bvolare\b|hard rock hallelujah|\bquedate conmigo|\bbandido/,'¿Participó esa canción?','si','no'],
[/asereje|macarena|despacito|naranjito|\bwaka waka|\bla bamba/,'¿Tiene que ver con esa canción o ese personaje?','no','no'],
[/\bmuchos paises|\bbastantes paises|\bvarios paises/,'¿Hay muchos países en la lista?','si','si'],
[/^(\w+ )?(\w+ )?(en el|del) siglo pasado$|^(en el|del) siglo xx$/,'¿Hay fechas del siglo XX?','si','si'],
[/nobiliari|\bcondes?\b|\bduques?\b|\bmarques(es)?\b|\bnobleza|\baristocra/,'¿Tiene que ver con la realeza o la nobleza?','no','no'],
[/cascos azules|\bvetos?\b|naciones unidas/,'¿Tiene que ver con la ONU, la OTAN o algo parecido?','no','no'],
[/qued\w* .*ultim|ultim[oa]s? (puesto|posicion|lugar)/,'¿Cuenta derrotas o últimos puestos?','no','no'],
[/qued\w* .*(segund|tercer)/,'¿Cuenta segundos puestos o podios?','no','no'],
[/mundial(es)? (ganad|de futbol)|ganad\w* mundial/,'¿Tiene que ver con el fútbol?','no','no'],
[/(numero|cantidad) de (equipos|clubes)/,'¿El número cuenta equipos?','no','no'],
[/(numero|cantidad) de (capitales|ciudades)/,'¿El número cuenta ciudades?','no','no'],
[/premio.*(metalico|economico|en dinero)|ganan? dinero|\bcheque\b/,'¿El premio es dinero?','no','no'],
[/ganador\w* .*famos|(hace|hacen) famos/,'¿Quien gana se hace famoso?','si','si'],
[/profesionales/,'¿Participan profesionales?','si','si'],
[/(particip|hay|son) \w*(aficionad|amateur)/,'¿Puede participar gente que no es profesional?','si','si'],
[/cantar? en directo/,'¿Hay que cantar en directo?','si','no'],
[/\bsaber de\b|hay que saber|conocimientos? de|hace falta saber/,'¿Hacen falta conocimientos muy especializados para adivinarlo?','no','no'],
[/ilusion|\bemocion/,'¿Es algo que hace ilusión?','si','si'],
[/verguenza|\btriste|\bpena\b|\blamentable|\bdesgraci|\bdrama|\bllorar/,'¿Es algo triste o vergonzoso?','no','no'],
[/\bnatural(es)?\b|\bliterari|se lee\b|\bleer\b|\bhered|\bgenealog/,'¿Es algo de la naturaleza, de los libros o heredado?','no','no'],
[/que se (celebra|festeja)$/,'¿Es algo que se celebra?','si','si'],
[/que se juega|\bse juega\b|\bjugar\b/,'¿Hay que jugar a algo?','no','si'],
[/que se repite|\bperiodic|con regularidad|\bregular\b/,'¿Se repite con regularidad?','si','si'],
[/una vez (al|por|cada) ano/,'¿Suele ocurrir todos los años?','si','no'],
[/bianual|bienal|trimestr|semestr|quinquen|\btrienal/,'¿Ocurre cada dos, tres, cinco o diez años?','no','no'],
[/\bsabados?\b|fin de semana/,'¿Se decide un sábado?','si','no'],
[/\b(lunes|martes|miercoles|jueves|viernes|domingos?)\b/,'¿Es siempre el mismo día entre lunes y viernes, o en domingo?','no','no'],
[/hay que saltar|\bsaltar\b|hay que lanzar|\blanzar\b/,'¿Hay que saltar o lanzar algo?','no','si'],
[/hay que nadar|\bnadar\b/,'¿Hay quien tiene que nadar?','no','si'],
[/hay que correr|\bcorrer\b/,'¿Hay quien tiene que correr?','no','si'],
[/coca cola|mcdonald|\bvisa\b|\bnike\b|\badidas\b/,'¿Lo patrocinan marcas como Coca-Cola o Visa?','no','si'],
[/pagina web|\bweb\b|\bapp\b|aplicacion/,'¿Tiene página web?','si','si'],
[/occidental|\bprimer mundo|tercer mundo/,'¿Son todos países occidentales?','no','no'],
[/\bjazz\b|musica clasica|flamenco|reguet|\brap\b|bandas? sonoras?|videoclip|\bfolclor|\btambor|\bpiano|\bviolin|himno nacional/,'¿Tiene que ver con un estilo de música o un instrumento concreto?','no','no'],
[/\bespias?\b|\bespionaje|fantasma|\bbruj|extraterrestre|\bovni|\bpirata|\bvampiro|\bzombi|\bmonstruo|\bdragon/,'¿Tiene que ver con misterios, espías o monstruos?','no','no'],
[/aplau|\bvitore|\bovacion/,'¿Tiene público?','si','si'],
[/(son|numero de|cuenta) (los )?(jugador|futbolist|entrenador|deportistas)/,'¿El número cuenta jugadores?','no','no'],
[/celine dion|massiel|\bsalome\b|julio iglesias|\bchanel\b|\braphael\b|rosa lopez|chikilicuatre|loreen|conchita wurst|maneskin|\blena\b|\bnicole\b|johnny logan|sandie shaw|\blulu\b|france gall|toto cutugno|\bnemo\b|\blordi\b|mocedades|\bkarina\b|betty missiego|sobral|\bnetta\b|ruslana|rybak|\bmelody\b|blanca paloma|uribarri|\babba\b|serge gainsbourg|domenico modugno|cliff richard|manuel carrasco|pastora soler|\bruth lorenzo|\bedurne\b|amaia y alfred|miki nunez|tony audio/,'¿Tiene que ver con esa persona o ese grupo?','si','no'],
[/usain|\bbolt\b|phelps|comaneci|\bowens\b|carl lewis|samaranch|coubertin|mireia belmonte|\bbiles\b|\bnadal\b|\bgasol\b|indurain|alcaraz|carolina marin|ledecky|fermin cacho|djokovic|federer|saul craviotto|ona carbonell|gervasio deferr|david cal|\bcobi\b|maradona atleta/,'¿Tiene que ver con esa persona o ese personaje?','no','si'],
[/\bmessi\b|cristiano ronaldo|maradona|\bpele\b|fernando alonso|hamilton|\bmarc marquez|\biniesta|\bcasillas|einstein|\bmarie curie|picasso|\bdali\b|\bgoya\b|napoleon|\bcolon\b|cervantes|shakespeare|\bputin\b|\btrump\b|\bmerkel|\bmacron|\bsanchez\b|\bstalin|\blenin|churchill|\bgandhi|\bmandela|madonna|michael jackson|\bbeatles|taylor swift|shakira|\brosalia\b|bad bunny|papa noel|simpson|harry potter|star wars|\bpokemon/,'¿Tiene que ver con esa persona o ese personaje?','no','no'],
[/\bzeus\b|\bolimpo?\b|\bolimpia\b|\bgriegos antiguos|antigua grecia/,'¿Tiene su origen en la antigua Grecia?','no','si'],
[/\bfifa\b|\buefa\b|\bnba\b|\bfiba\b|\bconmebol/,'¿Lo organiza una federación de un solo deporte?','no','no'],
[/\bcoi\b|comite internacional/,'¿Lo organiza un comité internacional?','no','si'],
[/\buer\b|\bebu\b|union europea de radio|\bcadenas? (publicas?|de television)|\btelevisiones\b/,'¿Lo organizan las televisiones públicas?','si','no'],
[/recinto cerrado|\bbajo techo|\binterior\b|pabellon|\barena\b|en un plato/,'¿Se celebra entero bajo techo?','si','no'],
[/aire libre|al sol\b|en la calle|exterior/,'¿Se celebra en gran parte al aire libre?','no','si'],
[/\blogo\b|logotipo|\blema\b|eslogan|\bcartel/,'¿Tiene logotipo o lema?','si','si'],
[/televoto|doce puntos|\b12 puntos|twelve|douze|\bsms\b|por telefono|por mensaje/,'¿Se vota por teléfono y se dan doce puntos?','si','no'],
[/microfono/,'¿Se usa un micrófono?','si','no'],
[/(acontecimiento|evento|competicion|concurso|fenomeno)s? mundial/,'¿Participan países de todos los continentes?','no','si'],
[/\bhay podio|subir? al podio|suben al podio|\bun podio|(una|la|una gran|ganar?) medalla/,'¿Se dan medallas en un podio?','no','si'],
[/(romp|bat)\w* .*record/,'¿Se suelen batir récords?','no','si'],
[/copa america|copa del rey|\bryder|\bbalon(es)? de oro|copas? de europa|copa del mundo|mundialito|recopa|europa league|copa (de )?africa|\bseis naciones|\bdakar\b|\bmotogp|le mans|\bjabulani|equipos? de futbol/,'¿Tiene que ver con el fútbol u otro deporte suelto?','no','no'],
[/benidorm|san ?remo|\bviva? rock|primavera sound|\btomorrowland|\bfib\b|\bgrammy|\bmtv\b|los 40/,'¿Es otro festival o premio de música?','no','no'],
[/\bexpos?\b|exposicion/,'¿Es una exposición universal?','no','no'],
[/(particip|gana|compit)\w* .*(mujer|chicas)|(mujer|chicas)\w* .*(particip|gana|compit)/,'¿Participan hombres y mujeres?','si','si'],
[/(se usan?|participan?|hay|con|montan) (los )?caballos/,'¿Participan caballos?','no','si'],
[/(se usan?|hay|con|juega\w* con) (un |una |el |la )?(balon|pelota|raqueta|red\b|cancha)/,'¿Se usa un balón o una raqueta?','no','si'],
[/compit\w* (pais|los|entre|por)|(pais|paises) (que )?compit|luchan? por/,'¿Compiten países?','si','si'],
[/compit\w* (las )?ciudades|ciudades (que )?(compit|candidat)/,'¿Compiten ciudades por conseguirlo?','no','si'],
[/(cuenta|numero|anos|veces|cantidad).*(gana|gano|vencido)/,'¿Cuenta victorias o títulos?','si','no'],
[/repetir? (ganador|sede|pais)|puede repetir|volver a (ganar|conseguir|tocar)/,'¿Puede volver a tocarle al mismo país?','si','si'],
[/(mejor|bueno|bien) .*(alto|numero|mas|mucho)|mas alto mejor|cuanto (mas|mayor).*mejor/,'¿Es mejor tener un número alto?','si','si'],
[/\bcero\b/,'¿Puede haber un cero en la lista?','no','no'],
[/(son|numero|cuenta).*\b(millones|miles)\b/,'¿El número son miles o millones?','no','no'],
[/^(son|numero de|cuenta|es el numero de) (los )?(meses|siglos|dias|semanas|decadas)\b/,'¿El número mide tiempo?','no','no'],
[/silaba|\bvocal(es)?\b|consonante|abecedario|alfabeto/,'¿Tiene que ver con el nombre del país?','no','no'],
[/\bmayores de\b|solo (para )?adultos|para mayores/,'¿Es solo para adultos?','no','no'],
[/\baliad|\bcoalicion|\bbloques?\b/,'¿Tiene que ver con alianzas?','no','no'],
[/\bodi(an|o|ar)\b|enemig|enfrentad|\brivales/,'¿Son países enfrentados?','no','no'],
[/refugiad|\bfronteriz|\bvisados?\b|pasaporte|nacionalidad/,'¿Tiene que ver con fronteras o migraciones?','no','no'],
[/canguro|\bkoala|\brenos?\b|\bballena|\bdelfin|\bcaza\b|\bcaracol|\bovejas?\b|\bcerdos?\b|\bgallinas?\b|\babejas?\b|\baraña/,'¿Tiene que ver con animales?','no','no'],
[/piramide|\btorre eiffel|\bestatua|\bcatedrales|sinagoga|\bmaravillas del mundo|\bpalacio|\bmurallas?\b|rascacielos|\btunel|\bfaros?\b/,'¿Tiene que ver con monumentos o edificios?','no','no'],
[/\baurora boreal|\beclipse|\bcometa\b|\bmeteorit|\badn\b|\bgenetic|\bfosil|\batomo|\bbacteria|\btelescopio/,'¿Tiene que ver con la ciencia?','no','no'],
[/\bgoya\b|\bemmy|globos de oro|\bcannes/,'¿Tiene que ver con el cine?','no','no'],
[/(titulo|premio|trofeo)s? deportivo/,'¿Cuenta títulos deportivos?','no','no'],
[/millones de (persona|espectador)|\bmucha gente|\b(algo|muy) (famos|conocid)/,'¿Es algo conocido por mucha gente?','si','si'],
[/(idioma|lengua)\w* oficial/,'¿Tiene que ver con el idioma?','no','no'],
[/(es|son) (una )?organizacion(es)?\b/,'¿Es una organización a la que pertenecen?','no','no'],
[/\bdura\w* .*(\bmes|\bano)/,'¿Dura un mes o más?','no','no'],
[/piscina/,'¿Hace falta una piscina?','no','si'],
[/\bpresentador/,'¿Tiene presentadores?','si','no'],
[/\bsubmarin|portaaviones|\btanques?\b|\bbases?\b/,'¿Tiene que ver con guerras?','no','no'],
[/\bhotel|vacaciones|\bcrucero/,'¿Tiene que ver con el turismo?','no','no'],
[/\b(en|por) grupos?\b/,'¿Se puede hacer en grupo?','si','si'],
[/(ocurr|celebr|pasa|hace)\w* (siempre |solo )?en europa/,'¿Se celebra siempre en Europa?','no','no'],
[/\b(hay|existen?) (un |una |algun |varios )?(ganador|vencedor)|\balguien gana/,'¿Hay ganadores?','si','si'],
[/\bhay (algun )?perdedor|alguien pierde/,'¿Hay perdedores?','si','si'],
[/\bhay (varios )?finalista/,'¿Hay finales?','si','si'],
[/\b(se dan|dan|hay|reparten|se ganan|entregan) medallas/,'¿Se dan medallas?','no','si'],
[/participan? .*famos/,'¿Participan famosos?','si','si'],
[/\ben (un|los|algun) libros?/,'¿Se puede encontrar en libros?','si','si'],
[/del pasado|ya (acabo|termino|paso)|ya no se (hace|celebra)/,'¿Es solo algo del pasado?','no','no'],
[/\boficial/,'¿Es algo oficial?','si','si'],
[/reality|operacion triunfo|gran hermano|masterchef|supervivientes|telenovela|netflix|\bhbo\b/,'¿Es un programa de telerrealidad o una serie?','no','no'],
[/\bdavis\b|libertadores|\btours?\b|\bgiros?\b|roland garros|wimbledon|superbowl|super bowl|\bnba\b|\beurobasket|gran(des)? premios?/,'¿Es un solo deporte concreto?','no','no'],
[/\bvecin/,'¿Tiene que ver con la geografía?','no','no'],
[/(ya )?no exist|desaparec/,'¿Hay algún país que ya no existe?','si','si'],
[/\b(es|son|muy) famos|(conoce|sabe)\w* todo el mundo|\bconocid/,'¿Es algo conocido por mucha gente?','si','si'],
[/\bbaj(a|ar|an|ara)\b|disminu|\breduc/,'¿El número puede bajar?','no','no'],
[/no se ven\b|mas banderas|paises ocultos|faltan paises|\bcompleta\b/,'¿Hay más países que los que se ven?','si','si'],
[/aleatori|al azar/,'¿Los números están puestos al azar?','no','no'],
[/covid|coronavirus|pandemia/,'¿Le afectó la pandemia de covid?','si','si'],
[/cancel|suspend|interrump|aplaz/,'¿Se ha suspendido alguna vez?','si','si'],
[/boicot|polemic|escandal|controver|critic/,'¿Ha tenido polémicas?','si','si'],
[/dopaj|doping/,'¿Ha habido casos de dopaje?','no','si'],
[/antorcha|\bllama\b|\baros\b|\banillos/,'¿Tiene una antorcha o unos aros?','no','si'],
[/mascota/,'¿Suele tener mascota?','no','si'],
[/inaugura|ceremonia|desfile/,'¿Es famosa su ceremonia de inauguración?','no','si'],
[/\bempat|mismo ano|compart/,'¿Algún año les tocó a varios países a la vez?','si','no'],
[/mismo numero|igual numero|numeros iguales/,'¿Hay países con el mismo número?','si','si'],
[/en directo|\ben vivo/,'¿Se emite en directo?','si','si'],
[/\bradio\b/,'¿Se puede seguir por la radio?','si','si'],
[/redes sociales|youtube|instagram|tiktok|twitter|facebook|\bviral|\bmemes?\b/,'¿Se comenta en las redes sociales?','si','si'],
[/primavera|\bmayo\b|\babril\b/,'¿Suele ser en primavera?','si','no'],
[/\botono\b|septiembre|octubre|noviembre/,'¿Suele ser en otoño?','no','no'],
[/navidad|nochevieja|\benero\b|febrero|diciembre|semana santa|carnaval|halloween/,'¿Tiene que ver con la Navidad u otra fiesta del calendario?','no','no'],
[/\bjulio\b|\bagosto\b/,'¿Suele ser en verano?','no','si'],
[/\bun solo dia|\b(una|sola|la|de) noche\b|nocturn|un solo dia|en un dia\b/,'¿Se decide en una sola noche?','si','no'],
[/\bdura\b|\bduran\b|duracion|\bsemanas?\b/,'¿Dura más de una semana?','no','si'],
[/patrocin|publicidad|\banuncio/,'¿Tiene patrocinadores?','si','si'],
[/\bentradas\b|taquilla|\bvenden/,'¿Se venden entradas para verlo?','si','si'],
[/\bestadio/,'¿Hace falta un estadio?','no','si'],
[/coreograf|\bescenario|vestuario|disfra[zc]|purpurina|escenograf|puesta en escena|extravagan|\bhortera|\bfriki|\bkitsch/,'¿Importa la puesta en escena?','si','no'],
[/escuch|\boir\b|\boye\b|\bsonido|\bsuena|\boido/,'¿Lo importante es escucharlo?','si','no'],
[/\bgratis|gratuit/,'¿Se puede ver gratis?','si','si'],
[/\bcuesta|necesit\w* .*dinero|\bcar[oa]s?\b|\bgast[aeo]|\bgastos|presupuesto|inversion|\bcostos/,'¿Cuesta mucho dinero hacerlo?','si','si'],
[/unico ganador|solo ganador|\bun ganador/,'¿Suele haber un único ganador?','si','no'],
[/subcampeon|segundos? puesto|quedar? segund|\bpodio|finalista|tercer puesto/,'¿Cuenta segundos puestos o podios?','no','no'],
[/derrota|\bperd|\bpierd|fracas|ultimo puesto|\bquedar? ultim|cero puntos/,'¿Cuenta derrotas o últimos puestos?','no','no'],
[/(numero|cuenta|son|cantidad).*\b(puntos|goles)\b/,'¿El número son puntos o goles?','no','no'],
[/\bpuntos\b|puntua/,'¿Se dan puntos?','si','si'],
[/semifinal|\bfinal(es)?\b|eliminatoria/,'¿Hay finales?','si','si'],
[/\barbitr|\bjuez\b|\bjueces\b|\bjurados?\b/,'¿Hay jueces o jurado?','si','si'],
[/\benvia|\brepresentante|\brepresentar|delegacion|candidat/,'¿Cada país envía a alguien que lo representa?','si','si'],
[/todos los continentes|todo el mundo|nivel mundial|mundialmente|cinco continentes|cualquier pais/,'¿Participan países de todos los continentes?','no','si'],
[/(nacio|origen|surgio|invent|crea|empez|comenz)\w*.*europ|europ\w*.*(nacio|origen|surgio)/,'¿Nació en Europa?','si','si'],
[/gimnasi|\bcorrer|\bcarreras?\b|maraton|\bnadar|nadador|\bjudo|karate|esgrima|\bremo\b|\bhipica|hockey|voleibol|balonmano|beisbol|\bpadel|\bsurf|patinaje|\bbolos\b|waterpolo|\bvela\b|halterofilia|badminton|escalada|\bsaltos?\b|\bcricket|triatlon|motociclis|\bbasket/,'¿Es un solo deporte concreto?','no','no'],
[/\bequipos?\b/,'¿Participan equipos?','no','si'],
[/\bentren|\besfuerzo fisico|en forma\b|\bmuscul|\bsudar/,'¿Hace falta estar en forma?','no','si'],
[/talento|habilidad|destreza/,'¿Hace falta talento?','si','si'],
[/individual|solistas?\b/,'¿Pueden participar personas por su cuenta, sin equipo?','si','si'],
[/videojuego|ajedrez|\bcartas\b|poker|parchis|\bbingo|loteria|casino|apuesta|\bsuerte\b|juegos? de mesa|\bdados\b|crucigrama|sudoku/,'¿Tiene que ver con juegos de mesa, videojuegos o azar?','no','no'],
[/juguete|muneca|\bmueble|herramienta|\bmaquina|\bsellos?\b|coleccion/,'¿Es un objeto?','no','no'],
[/\bnin[oa]s?\b|infantil|juvenil|\bjoven|adolescen|\bbebes?\b/,'¿Es solo para niños o jóvenes?','no','no'],
[/\bedad (media|antigua)|medieval|\broman[oa]s\b|prehistor|antes de cristo|antiguedad|siglo (xviii|xvii|xvi|xv|18|17|16|15)\b|\bvikingo|\bfaraon/,'¿Las fechas son anteriores a 1800?','no','no'],
[/\bedad\b/,'¿Tiene que ver con la edad?','no','no'],
[/\bsexo|sexual|erotic|porno|prostitu/,'¿Tiene que ver con el sexo?','no','no'],
[/\bgays?\b|lgtb|lgbt|homosexual|dia del orgullo/,'¿Cuenta algo sobre derechos LGTB?','no','no'],
[/feminis|\bigualdad|discrimina|racis|derechos humanos/,'¿Tiene que ver con los derechos o la igualdad?','no','no'],
[/\bamor\b|matrimoni|\bbodas?\b|divorci|\bparejas?\b|natalidad|nacimiento|\bhij[oa]s?\b|\bfamilia|\bherman[oa]s?\b/,'¿Tiene que ver con parejas, bodas o nacimientos?','no','no'],
[/asesin|terroris|atentado|\bdrogas?\b|\bmafia|\brob[oa]|\bpresos?\b|\bprision|ilegal|prohibid|corrupcion|\bpolicia|tribunal|\bjuicio/,'¿Tiene que ver con las leyes o el crimen?','no','no'],
[/\barmas?\b|\bbombas?\b|\bmisil|soldado|\bpaz\b|\bmili\b/,'¿Tiene que ver con guerras?','no','no'],
[/esperanza de vida|felicidad|mortalidad|estadistic|porcentaje|por ciento|\bindices?\b|\btasa\b|promedio|\bmedia\b/,'¿Es una estadística, un porcentaje o un índice?','no','no'],
[/temperatura|\blluvi|\bgrados\b|meteorolog|huracan|tsunami|inundacion|\bfrio|\bcalor|\bsequia/,'¿Tiene que ver con el clima o el tiempo?','no','no'],
[/\bhoras?\b|\bhorari|\breloj|\bminutos?\b|\bsegundos\b/,'¿El número son horas, minutos o segundos?','no','no'],
[/distancia|kilometr|\bkm\b|\bmetros\b|\baltura|altitud|longitud|\bpeso\b|\bpesa|\bkilos?\b|\blitros?\b|toneladas|\bmedidas?\b|\bmide/,'¿El número es una medida?','no','no'],
[/telefon|prefijo|\bcodigo|\bpostal|\bdominio|matricula/,'¿El número es un código o un prefijo?','no','no'],
[/independen|constitucion|aniversario|fundacion del pais|fiesta nacional/,'¿Tiene que ver con la independencia o la fundación del país?','no','no'],
[/\bcoloni|\bimperi|conquist|revolucion|dictadur|\bdictador|golpes? de estado|franquis|\bnazi|hitler|guerra fria|muro de berlin/,'¿Tiene que ver con la historia política?','no','no'],
[/\btratados?\b|\bacuerdos?\b|\bpactos?\b|\bcumbres?\b|diploma[ct]|embajad/,'¿Tiene que ver con tratados, cumbres o embajadas?','no','no'],
[/parlament|diputad|senador|\bministr|partidos? politico|democraci|\bprincip[ea]|\bprincesa|corona\b|referendum|\bizquierda|\bderecha/,'¿Tiene que ver con la política?','no','no'],
[/\bpartidos?\b/,'¿El número cuenta partidos?','no','no'],
[/provincia|\bregion(es)?\b|\bestados\b|comunidades autonomas|municipio|\bpueblos\b|territorio/,'¿El número cuenta regiones o provincias?','no','no'],
[/\bimpuesto|\bdeuda|\bsalari|\bsueldo|\bparo\b|desempleo|\bbolsa\b|inflacion|bitcoin|millonari|\bdolar|\boro\b|\bplata\b|\bpobre|\bprecio/,'¿Tiene que ver con el dinero?','no','no'],
[/dibujos animados|\bcomics?\b|superheroe|\bseries?\b|netflix|\bficcion|personajes?\b|\bdisney|\banime\b|\bleyenda|mitolog|\bcuentos?\b/,'¿Tiene que ver con series, cómics o personajes de ficción?','no','no'],
[/\bteatro|\bopera\b|\bcirco|\bmagia|\bmagos?\b|marioneta/,'¿Tiene que ver con el teatro, la ópera o el circo?','no','no'],
[/\bhumor|\bchiste|gracios|comedia|\bcomico/,'¿Es algo de humor?','no','no'],
[/\bnovela|\bpoesia|\bpoeta|\bpoema|filosof|escultur|arquitect|\bcuadros?\b|fotograf/,'¿Tiene que ver con libros, pintura o fotografía?','no','no'],
[/ordenador|informatic|\brobot|inteligencia artificial|\bmoviles\b|\bsatelite|\bplaneta|\bluna\b|\bcohete|\bnasa\b|\bquimic|biolog|\bespacio\b|descubri|\bestrellas?\b|\bpatentes?\b|astronom/,'¿Tiene que ver con la ciencia?','no','no'],
[/\bjamon|\bpan\b|\bpizza|\bpaella|\bcafe\b|chocolate|\bdulces?\b|\bfrutas?\b|verdura|\baceite|\bcarne|\bpescado|\bbebid|\bbeber?\b|alcohol|\bwhisky|\brecetas?\b|\bplatos?\b|\bchef|\btapas\b|\bhambre|aliment|\bsopa\b|\bpasta\b|\barroz|\bpostres?\b|\bdesayun|\bhuevos?\b|\bpatata/,'¿Tiene que ver con la comida?','no','no'],
[/\bropa\b|\bmoda\b|\bmodelos?\b|\bzapat|\btrajes?\b|\bperfume|\bjoyas?\b|diamante|\btatuaj|\bpeinado/,'¿Tiene que ver con la moda?','no','no'],
[/\bgatos?\b|\bleon(es)?\b|\baguila|elefante|\bpajaro|\baves?\b|\bpez\b|\bpeces\b|insecto|\blobos?\b|\bosos?\b|\bvacas?\b|\bzoo|dinosaur|\bfauna|\bserpiente|\btiburon/,'¿Tiene que ver con animales?','no','no'],
[/\bbarcos?\b|\bnaval|bicicleta|carretera|autopista|\bpuertos?\b|\bmetro\b|\bcamion|transporte|\btrafico|\bvuel[ao]s?\b|\bvehiculo|\bestacion(es)?\b/,'¿Tiene que ver con los transportes?','no','no'],
[/\bdios(es)?\b|\bbiblia|\bbudis|cristian|\bmisas?\b|\bcatedral|mezquita|\btemplos?\b|\bfe\b|\bperegrin/,'¿Tiene que ver con la religión?','no','no'],
[/agricul|ganader|\bpesca\b|\bcultiv|\btrigo|\bcampo\b|\bcosecha/,'¿Tiene que ver con la agricultura o la pesca?','no','no'],
[/contamina|recicla|ecologi|medio ?ambient|\bco2\b|calentamiento|\bbasura/,'¿Tiene que ver con el medio ambiente?','no','no'],
[/\blagos?\b|\bdesiert|\bplayas?\b|oceano|cordillera|\bpicos?\b|\bagua\b|\blatitud|\bmeridiano|\bcoordenad/,'¿Tiene que ver con la geografía?','no','no'],
[/\bflor(es)?\b|\barbol|\bselva|\bjardin|\bpaisaje/,'¿Tiene que ver con la naturaleza?','no','no'],
[/profesion|\boficios?\b|bombero|abogad|\bmedicos\b|profesor|\bempleo|\bobrero|\bhuelga|\bsindicato/,'¿Tiene que ver con profesiones o con el trabajo?','no','no'],
[/\bvacuna|\bvirus|\bcancer|\bdeporte y salud|\bobes|\bsangre|\bcuerpo\b/,'¿Tiene que ver con la salud?','no','no'],
[/\bcomprar|\bcompra\b|\bvender|\bventas?\b|\btiendas?\b|supermercado/,'¿Es algo que se compra o se vende?','no','no'],
[/peligros|violen|\briesgo|\bmiedo/,'¿Es algo peligroso?','no','no'],
[/abstract|\bconcepto|sentimiento|\bemocion/,'¿Es algo abstracto?','no','no'],
[/vida diaria|dia a dia|cotidian|todos los dias|cada dia|a diario|\bdiari[oa]/,'¿Es algo de todos los días?','no','no'],
[/cada mes|mensual|cada semana|semanal|todos los meses/,'¿Ocurre cada semana o cada mes?','no','no'],
[/tradicion|costumbre|\bclasico\b/,'¿Es una tradición?','si','si'],
[/\bedicion(es)?\b/,'¿Tiene ediciones?','si','si'],
[/(numero|cuenta|son|cantidad|suma).*\banos\b/,'¿Cada unidad del número corresponde a un año concreto?','si','si'],
[/atenas|\bparis\b|san luis|londres|estocolmo|amberes|amsterdam|los angeles|\bberlin\b|helsinki|melbourne|\broma\b|\btokio|munich|montreal|\bmoscu|\bseul\b|barcelona|atlanta|s[iy]dn[e]?y|\bpekin|rio de janeiro/,'¿Es algo por lo que se recuerda a esa ciudad?','no','si'],
[/\bmadrid|sevilla|valencia|lisboa|\bviena|\bginebra|copenhague|nueva york|jerusalen|estambul|\bkiev|\bmilan\b|\bturin|\boslo|dublin/,'¿Es algo por lo que se recuerda a esa ciudad?','no','no'],
[/\bmapas?\b|\batlas\b|globo terraqueo/,'¿Se puede averiguar mirando un mapa?','no','no'],
[/internet|google|wikipedia|enciclopedia|\bbuscar|\bbusco|consult/,'¿Se puede encontrar buscando en internet?','si','si'],
[/calcul|matematic|\bsumar?\b|\bsuman\b|\brestar?\b|multiplic|formula matematica|operacion/,'¿Hay que hacer cálculos?','no','no'],
[/cultura general|\bconocid|\bsabe mucha gente/,'¿Es de cultura general?','si','si'],
[/futbol/,'¿Tiene que ver con el fútbol?','no','no'],
[/medalla/,'¿Son medallas ganadas?','no','no'],
[/eurocopa|champions|\bliga\b/,'¿Tiene que ver con el fútbol?','no','no'],
[/guerras? mundial/,'¿Tiene que ver con guerras?','no','no'],
[/\bmundial(es)?\b/,'¿Es un Mundial?','no','no'],
[/invierno|nieve|esqui/,'¿Tiene que ver con el invierno?','no','no'],
[/verano/,'¿Tiene que ver con el verano?','no','si'],
[/belleza|\bmiss\b|guap/,'¿Es un concurso de belleza?','no','no'],
[/\bcine|pelicula|\boscar|actor|actriz/,'¿Tiene que ver con el cine?','no','no'],
[/\btele(vision|visiv\w*)?\b|retransmi/,'¿Se ve por televisión?','si','si'],
[/music|cancion|\bcant(?!idad)|himno|melodia|\bpop\b|\brock\b|\bdiscos?\b|\bvoz\b|\bvoces\b|compositor|\bletra de|instrumento|guitarra|orquesta|\bcoros?\b|\bbandas?\b/,'¿Tiene que ver con la música?','si','no'],
[/festival/,'¿Es un festival?','si','no'],
[/\bbail|danza/,'¿Tiene que ver con el baile?','no','no'],
[/tenis|baloncesto|ciclis|formula 1|\bmoto|rugby|boxeo|golf|natacion/,'¿Es un solo deporte concreto?','no','no'],
[/deport|atlet|\bpistas?\b/,'¿Tiene que ver con el deporte?','no','si'],
[/\bjuegos?\b/,'¿Tiene que ver con juegos?','no','si'],
[/guerra|batalla|ejercito|militar|invasion|invadi|conflicto/,'¿Tiene que ver con guerras?','no','no'],
[/politic|gobierno|president|elecciones|\brey|\breina|\brealeza|monarqu|republica/,'¿Tiene que ver con la política?','no','no'],
[/nobel/,'¿Son premios Nobel?','no','no'],
[/cienci|cientific|invent|espacial|astronaut|tecnolog/,'¿Tiene que ver con la ciencia?','no','no'],
[/comida|\bcenan?\b|\bcenar|\brestaurant|\bcomen?\b|\bcomer\b|\bcomid|cocina|gastronom|\bvino|cerveza|restaurante|michelin|queso/,'¿Tiene que ver con la comida?','no','no'],
[/religi|iglesia|\bpapas?\b|catolic|\bsantos?\b/,'¿Tiene que ver con la religión?','no','no'],
[/animal|\bperros?\b|\btoros?\b|caballo/,'¿Tiene que ver con animales?','no','no'],
[/\bcoches?\b|automovil|\btren|\bavion/,'¿Tiene que ver con los transportes?','no','no'],
[/\bmujer|\bhombres?\b/,'¿Es solo de hombres o solo de mujeres?','no','no'],
[/dinero|desarrollad|\bfiscal|econom|riqueza|\bric[oa]s?\b|\bpib\b|\beuros?\b|moneda|banco/,'¿Tiene que ver con el dinero?','no','no'],
[/poblacion|habitante/,'¿Depende de la población?','no','no'],
[/tamano|superficie|extension|\bgrandes?\b|\bpequen/,'¿Importa el tamaño del país?','no','no'],
[/idioma|lengua|\bhabla/,'¿Tiene que ver con el idioma?','no','no'],
[/color|franja|escudo|diseno|bandera/,'¿Importan los colores de las banderas?','no','no'],
[/frontera|geograf|\bmar\b|\bcosta|\brios?\b|montan|\bislas?\b|\bclima/,'¿Tiene que ver con la geografía?','no','no'],
[/turis|monumento|unesco|patrimonio/,'¿Tiene que ver con el turismo?','no','no'],
[/literatura|\blibro|escritor|pintor|pintura|museo/,'¿Tiene que ver con libros o pintura?','no','no'],
[/accidente|\bsufr|desastre|muert|terremoto|tragedia/,'¿Tiene que ver con una desgracia?','no','no'],
[/\bletras?\b|nombre/,'¿Tiene que ver con el nombre del país?','no','no'],
[/\bvot|jurado|\belig[ei]|\belegi/,'¿Hay votaciones?','si','si'],
[/ciudad|capital/,'¿Tiene que ver con las ciudades?','no','si'],
[/organizacion internacional/,'¿Tiene que ver con la ONU, la OTAN o algo parecido?','no','no'],
[/organiz|\bsedes?\b|hospeda|\banfitri|anfitri|\bacog|celebra|alberg/,'¿Cuenta cuántas veces han sido sede?','no','si'],
[/particip/,'¿Basta con participar para estar en la lista?','no','no'],
[/puesto|ranking|posicion|clasificacion/,'¿El número es un puesto en una clasificación?','no','no'],
[/\bgana|\bgano\b|venc|victori|triunf|campeon|titulo|premio|galardon|trofeo|\bcopa/,'¿Cuenta victorias o títulos?','si','no'],
[/concurs|compet|compit|torneo/,'¿Hay una competición?','si','si'],
[/cada (cuatro|4)/,'¿Suele ocurrir cada cuatro años?','no','si'],
[/cada (dos|2|tres|3|cinco|5|diez|10)\b/,'¿Ocurre cada dos, tres, cinco o diez años?','no','no'],
[/cada ano|todos los anos|\banual/,'¿Suele ocurrir todos los años?','si','no'],
[/\botan\b|\bonu\b|\bg ?(7|20)\b|\balianza/,'¿Tiene que ver con la ONU, la OTAN o algo parecido?','no','no'],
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
[/histori/,'¿Tiene que ver con hechos históricos, como guerras o revoluciones?','no','no'],
[/antigu/,'¿Empezó antes de 1900?','no','si'],
[/siglo (xix|19)\b/,'¿Empezó en el siglo XIX?','no','si'],
[/siglo (xx|20)\b/,'¿Empezó en el siglo XX?','si','no'],
[/(es|empezo|nacio) (de|en) este (siglo|milenio)/,'¿Empezó en este siglo?','no','no'],
[/este siglo|este milenio|siglo (xxi|21)\b|recient|ultimos anos/,'¿Ha ocurrido también en este siglo?','si','si'],
[/noticia|telediario|periodico|\bprensa/,'¿Sale en las noticias?','si','si'],
[/\borden\b|ordenad/,'¿Importa el orden de las banderas?','no','no'],
[/\bobjeto|\btocar\b|\bcosa fisica/,'¿Es un objeto?','no','no'],
[/edificio|constru|\btorres?\b|castillo|puente/,'¿Cuenta edificios o construcciones?','no','no'],
[/lugar|\bsitios?\b/,'¿El número cuenta lugares?','no','no'],
[/salud|enferm|medic|hospital|pandemia/,'¿Tiene que ver con la salud?','no','no'],
[/\bley(es)?\b|justicia|delito|crimen|carcel|\bpena de/,'¿Tiene que ver con las leyes o el crimen?','no','no'],
[/escuela|colegio|universidad|educaci|estudi/,'¿Tiene que ver con la educación?','no','no'],
[/empresa|\bmarcas?\b|fabric|producto|export|comercio|industria|\btrabajo/,'¿Tiene que ver con empresas o productos?','no','no'],
[/energia|petroleo|nuclear|electricidad|\bminas?\b/,'¿Tiene que ver con la energía?','no','no'],
[/viaj|aeropuerto|emigr|inmigr/,'¿Tiene que ver con los viajes?','no','no'],
[/naturaleza|\bplantas?\b|bosque|volcan|parques?/,'¿Tiene que ver con la naturaleza?','no','no'],
[/internacional/,'¿Es algo internacional?','si','si'],
[/publico|espectador|audiencia|que se ve\b|para ver\b/,'¿Tiene público?','si','si'],
[/divert|diversion|\bocio\b/,'¿Es algo para divertirse?','si','si'],
[/\bpersonas?\b|\bfamos/,'¿El número cuenta personas?','no','no'],
[/\b(buen|mal|positiv|negativ)[oa]s?\b/,'¿Es algo bueno para el país?','si','si'],
[/\bmodern/,'¿Empezó en el siglo XX o después?','si','no'],
[/\bimportante|relevan|\bpopular|prestigi|\bfama\b/,'¿Es algo conocido por mucha gente?','si','si'],
[/\bconcierto|\bactuacion|\bactuan|\bgala\b/,'¿Hay actuaciones?','si','si'],
[/emocionante|\bbonito|\balegr|\bfeliz|\bfiestas?\b|celebracion/,'¿Es algo festivo?','si','si'],
[/orgullo|presum/,'¿Es algo bueno para el país?','si','si'],
[/\bgente\b|\bhuman[oa]s?\b|participantes/,'¿Participan personas?','si','si'],
[/\breal\b|\bverdad\b|\bhechos?\b/,'¿Son hechos reales?','si','si'],
[/\bfechas?\b|\bdias?\b/,'¿El número es una fecha?','no','no'],
[/\bgrupos? de paises|asociacion|\bmiembros?\b|pertenec|\bcomunidad\b/,'¿Es una organización a la que pertenecen?','no','no']];
// Grupos de países: [patrón, cómo se dice, países de las listas que pertenecen]. La respuesta se calcula con la lista.
const GRUPOS=[
[/sudameric|suramerica|america del sur/,'de Sudamérica','Brasil'],
[/latin|iberoameric|hispanoameric/,'de Latinoamérica','México,Brasil'],
[/norteameric|america del norte/,'de Norteamérica','Estados Unidos,México,Canadá'],
[/centroameric|caribe/,'de Centroamérica o el Caribe',''],
[/americ/,'de América','Estados Unidos,México,Canadá,Brasil'],
[/african?/,'de África',''],
[/oriente (medio|proximo)/,'de Oriente Medio','Israel,Turquía'],
[/\basia/,'de Asia','Israel,Turquía,Azerbaiyán,Japón,Corea del Sur,China'],
[/oceania/,'de Oceanía','Australia'],
[/escandinav/,'escandinavos','Suecia,Noruega,Dinamarca'],
[/nordic|norte de europa|europa del norte/,'nórdicos','Suecia,Noruega,Dinamarca,Finlandia'],
[/\bbaltic/,'bálticos','Estonia,Letonia'],
[/balcan/,'de los Balcanes','Grecia,Serbia,Bulgaria,Yugoslavia'],
[/mediterrane/,'con costa mediterránea','España,Francia,Italia,Mónaco,Grecia,Turquía,Israel,Yugoslavia'],
[/europa del este|este de europa|europa oriental/,'del este de Europa','Ucrania,Estonia,Letonia,Serbia,Rusia,Bulgaria,Yugoslavia,Unión Soviética'],
[/europa del sur|sur de europa/,'del sur de Europa','España,Italia,Grecia,Portugal,Mónaco,Serbia,Bulgaria,Yugoslavia'],
[/sovietic/,'de la antigua Unión Soviética','Ucrania,Estonia,Letonia,Rusia,Azerbaiyán,Unión Soviética'],
[/comunis/,'que han sido comunistas','Ucrania,Estonia,Letonia,Serbia,Rusia,Azerbaiyán,Bulgaria,Yugoslavia,Unión Soviética,China'],
[/\barabes?\b/,'árabes',''],
[/musulman|islam/,'de mayoría musulmana','Turquía,Azerbaiyán'],
[/hispanohablante|habla hispana|castellanohablante|(habl|idioma|lengua).*(espanol|castellano)/,'donde se habla español','España,México'],
[/angloparlante|anglosajon|anglofon|(habl|idioma|lengua).*ingles/,'de habla inglesa','Irlanda,Reino Unido,Estados Unidos,Australia,Canadá'],
[/francofon|(habl|idioma|lengua).*frances/,'donde el francés es lengua oficial','Francia,Bélgica,Luxemburgo,Suiza,Mónaco,Canadá'],
[/(habl|idioma|lengua).*aleman/,'donde el alemán es lengua oficial','Alemania,Austria,Suiza,Luxemburgo,Bélgica'],
[/monarqui|\b(tienen|con|hay) (algun )?(un )?(rey|reyes)\b/,'con monarquía','Suecia,Países Bajos,Luxemburgo,Reino Unido,Dinamarca,Noruega,España,Mónaco,Bélgica,Japón,Australia,Canadá'],
[/microestado|pais(es)? (muy |mas )?(pequen|diminut)/,'muy pequeños','Mónaco,Luxemburgo'],
[/(usa|tiene|zona|moneda)\w* .*\beuro\b|eurozona/,'que usan el euro','Irlanda,Países Bajos,Francia,Luxemburgo,Italia,Austria,España,Alemania,Mónaco,Bélgica,Estonia,Letonia,Grecia,Finlandia,Portugal,Bulgaria'],
[/(son|hay|algun\w*|paises?) (una |unas )?islas?\b|insular/,'que son islas','Irlanda,Reino Unido,Japón,Australia'],
[/hemisferio sur/,'del hemisferio sur','Australia,Brasil'],
[/hemisferio norte/,'del hemisferio norte','!Australia,Brasil'],
[/(con|tiene\w*) (salida al |acceso al )?(mar|costa|playa)/,'con salida al mar','!Luxemburgo,Suiza,Austria,Serbia,Azerbaiyán'],
[/(hay|son|paises|todos|todas) (\w+ )?republicas?/,'que son repúblicas','!Suecia,Países Bajos,Luxemburgo,Reino Unido,Dinamarca,Noruega,España,Mónaco,Bélgica,Japón,Australia,Canadá'],
[/sin (salida al )?(mar|costa)/,'sin salida al mar','Luxemburgo,Suiza,Austria,Serbia,Azerbaiyán'],
[/(son|estan en|miembros?|paises|pertenec)\b.*\botan\b/,'de la OTAN','Países Bajos,Francia,Luxemburgo,Reino Unido,Dinamarca,Italia,Noruega,España,Alemania,Bélgica,Estonia,Letonia,Turquía,Grecia,Finlandia,Suecia,Portugal,Bulgaria,Estados Unidos,Canadá'],
[/union europea|\bue\b|comunitari/,'de la Unión Europea','Irlanda,Suecia,Países Bajos,Francia,Luxemburgo,Dinamarca,Italia,Austria,España,Alemania,Bélgica,Estonia,Letonia,Grecia,Finlandia,Portugal,Bulgaria',1],
[/europ/,'de Europa','Irlanda,Suecia,Países Bajos,Francia,Luxemburgo,Reino Unido,Suiza,Dinamarca,Italia,Austria,Noruega,Ucrania,España,Alemania,Mónaco,Bélgica,Yugoslavia,Estonia,Letonia,Grecia,Finlandia,Serbia,Rusia,Portugal,Bulgaria,Unión Soviética',1]];
const OTROS='Polonia,Marruecos,Argentina,Rumanía,Croacia,Hungría,Chequia,República Checa,Checoslovaquia,Islandia,Malta,Chipre,Andorra,Egipto,Sudáfrica,India,Colombia,Chile,Cuba,Albania,Eslovenia,Eslovaquia,San Marino,Liechtenstein,Nueva Zelanda,Perú,Venezuela,Uruguay,Paraguay,Bolivia,Ecuador,Panamá,Costa Rica,Nicaragua,Honduras,El Salvador,Guatemala,República Dominicana,Haití,Jamaica,Puerto Rico,Bahamas,Trinidad y Tobago,Georgia,Armenia,Moldavia,Bielorrusia,Lituania,Bosnia,Macedonia,Montenegro,Kosovo,Vaticano,Escocia,Gales,Argelia,Túnez,Libia,Sudán,Etiopía,Somalia,Kenia,Uganda,Tanzania,Ruanda,Congo,Camerún,Nigeria,Níger,Ghana,Costa de Marfil,Senegal,Mali,Mauritania,Gambia,Guinea,Angola,Mozambique,Zambia,Zimbabue,Namibia,Botsuana,Madagascar,Cabo Verde,Irán,Irak,Siria,Líbano,Jordania,Palestina,Arabia Saudí,Yemen,Omán,Qatar,Kuwait,Baréin,Emiratos Árabes,Afganistán,Pakistán,Bangladés,Nepal,Sri Lanka,Birmania,Tailandia,Vietnam,Camboya,Laos,Malasia,Singapur,Indonesia,Filipinas,Taiwán,Mongolia,Corea del Norte,Kazajistán,Uzbekistán,Turkmenistán,Kirguistán,Groenlandia,Fiyi'.split(',');
const ALIAS={inglaterra:'Reino Unido','gran bretana':'Reino Unido',holanda:'Países Bajos',eeuu:'Estados Unidos','ee uu':'Estados Unidos',usa:'Estados Unidos',corea:'Corea del Sur',urss:'Unión Soviética','emiratos arabes unidos':'Emiratos Árabes',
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
  if(/^(no|nunca|jamas|ningun[oa]?|nada|tampoco)\b(?! se)|^no se\b|\b(que|pais|paises) (no|nunca) (es|son|se|esta|estan|tiene|tienen|ha|han|hay)\b(?! ?existe)|\bsin (ninguna )?(relacion|nada)/.test(t)||new RegExp('^('+[...retos[0].lista,...retos[1].lista].map(x=>plano(x[1])).concat(OTROS.map(plano),Object.keys(ALIAS)).join('|')+') (no|nunca|jamas|tampoco)\\b').test(t))return 'negada';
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
  const lista=retos[k].lista,sn=b=>b?'si':'no',filas=lista.map(x=>[x[1],x[2].split(',').map(Number)]);
  if(!/^cuanto (mas|mayor)\b/.test(t)&&/^((en|de|a|con|por|desde|hasta|para) )?(que|cual|cuales|cuant[oa]s?|quien|quienes|donde|cuando|como|por que)\b/.test(t)&&!/^que (tiene|tienen) que ver|^(quien|el que) (mas tiene|tiene mas) (es|esta)\b/.test(t)||/^(dime|dame|explica|cuentame)\b/.test(t))return 'abierta';
  // Qué cuenta el número: si es otra cosa que veces, victorias, premios o sedes, no.
  const eurov=/eurovis/.test(t),cosa=/\b(?:numero|cantidad) (?:total )?de ([a-z]+)/.exec(t);
  if(!eurov&&/\b(gan\w*|vencid\w*|campeon\w*)\b/.test(t)&&/^(son|es el numero|es la cantidad|cuentan?|el numero|los numeros|numero|indica|tiene\w* que ver con (el numero|la cantidad|las veces)|cada numero)\b/.test(t)&&/\b(partidos?|futbol|champions|mundial(es)?|tours?|copas?|davis|baloncesto|guerras?|batallas?|elecciones|nobel|oscars?|medallas?|eurocopas?|ligas?|tenis|rugby|ciclis\w*|formula|motos|vueltas?|giros?|olimpi\w*|juegos|ajedrez|balonmano|carreras?|premios? de cine)\b/.test(t))return ['¿El número cuenta victorias en otra cosa?','no'];
  if(cosa&&!eurov&&!/ganador/.test(t)&&!/^(veces|ocasiones|victorias?|triunfos?|titulos?|premios?|galardones|trofeos?|concursos?|certamenes|competiciones|campeonatos|ediciones|sedes|organizaciones|celebraciones|anos|exitos|logros|juegos|olimpiadas|eventos|acontecimientos|algo|paises|banderas|cosas|unidades|cada|la|el|los|las|esta|este|una|un|espana|francia|alemania|suiza|monaco|luxemburgo|grecia|australia|belgica|finlandia)$/.test(cosa[1]))return ['¿El número cuenta '+cosa[1]+'?','no'];
  if(cosa&&cosa[1]==='anos'&&/\b(lleva\w*|guerra|paz|sin|vida|antiguedad|independ\w*|gobierno|que tienen?)\b/.test(t))return ['¿El número mide tiempo?','no'];
  if(/^son festivales (organizad|celebrad)/.test(t))return ['¿Cuenta festivales organizados?','no'];
  if(/gana\w* .*mas (rapido|fuerte|alto|lejos)/.test(t))return ['¿Gana quien es más rápido o más fuerte?',k?'si':'no'];
  const nombres={...ALIAS};for(const n of [...retos.flatMap(r=>r.lista.map(x=>x[1])),...OTROS])nombres[plano(n)]=n;
  // Países citados, por orden de aparición; se quitan del texto para que no se confundan con temas.
  let sin=t;const citados=[];
  for(const n of Object.keys(nombres).sort((a,b)=>b.length-a.length)){const m=new RegExp('\\b'+n+'\\b').exec(sin);if(m){citados.push([m.index,nombres[n]]);sin=sin.replace(m[0],'#'.repeat(n.length))}}
  const cit=[...new Set(citados.sort((a,b)=>a[0]-b[0]).map(x=>x[1]))],pais=cit[0];
  sin=sin.replace(/#+/g,' ').replace(/\s+/g,' ').trim();
  const de=p=>filas.find(x=>x[0]===p)?.[1]||[],anos=de(pais),todos=filas.flatMap(x=>x[1]),primero=Math.min(...todos),ultimo=Math.max(...todos),tope=Math.max(...filas.map(x=>x[1].length));
  const temas=TEMAS.filter(x=>x[0].test(sin)),tema=temas[0],grupo=!/good evening|\b(copa|liga|torneo) (de )?(america|africa|asia|europa)/.test(t)&&GRUPOS.find(x=>x[0].test(t));
  if(!k&&cit.length===1&&pais==='Grecia'&&/que ver|relacion/.test(t))return ['¿Tiene que ver con Grecia en especial?','no'];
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
      if(/proxim|siguiente/.test(t)&&y)return [`¿La próxima vez será en ${e}?`,sn(e===(k?2028:2027))];
      return [`¿Está previsto que haya otro en ${e}?`,sn(!k||e%4===0)];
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
    const con=n=>filas.filter(f=>f[1].length===n).length,top=con(tope),orden=filas.map(f=>f[1].length).sort((a,b)=>b-a);
    if(/empat/.test(t)&&/\b(arriba|primer\w*|cabeza|mas alto|lider\w*|maximo)\b/.test(t))return ['¿Hay empate en el número más alto?',sn(top>1)];
    if(/\b(hay|algun\w*|tienen)\b.*\bempat|(?<!todos .*)mismo numero/.test(t))return ['¿Hay países con el mismo número?',sn(new Set(orden).size<orden.length)];
    if(/(se ven|estan|salen|aparecen) (los|el) que mas/.test(t))return ['¿Se ve el país con el número más alto?',sn(retos[k].visibles.some(c=>lista.find(x=>x[0]===c)[2].split(',').length===tope))];
  }
  if(/\b(minimo|mas bajo|menor numero|numero menor|mas pequeno)\b/.test(t)&&num!=null&&!alMenos)return [`¿El número más bajo es ${num}?`,sn(Math.min(...filas.map(f=>f[1].length))===num)];
  if(/(de|en) (cada continente|(todos )?los (cinco )?continentes)/.test(t))return ['¿Hay países de los cinco continentes?','no'];
  if(/(mas de un|varios|distintos|diferentes) continente/.test(t))return ['¿Hay países de más de un continente?','si'];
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
    if(/\bse (ha|han) \w+|edicion/.test(t)&&/\bveces\b|edicion/.test(t)&&!/\b(algun\w*|pais)\b/.test(t))return compara(k?30:70,'El número de ediciones celebradas es');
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
