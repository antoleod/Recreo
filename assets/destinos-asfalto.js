// Cada dígito marca la posición lateral del siguiente vértice (5 = centro).
// El paso determina el ritmo de las curvas. La segunda secuencia dibuja la rasante.
// Nombre, paisaje, luz, clima, metros entre vértices, amplitud, trazado, relieve, luz de borde.
const rutas = {
  AT:['Paso del Tirol','Alpes','Alba','Nieve',66,23,'28193826371','73942751',0x79eeff],
  BE:['Anillo de Amberes','Puerto','Noche','Lluvia',99,21,'819947316','38465219',0xffb03a],
  BG:['Cresta de Rila','Alpes','Ocaso','Despejado',85,31,'12697381734','25791634',0xff825d],
  HR:['Cornisa Dálmata','Acantilado','Día','Despejado',89,28,'972168143','76123849',0x58ffca],
  CY:['Cabo Greco','Velas','Alba','Despejado',105,29,'318692418','32874159',0xff9976],
  CZ:['Curvas de Bohemia','Bosque','Ocaso','Bruma',74,20,'872136918','61598237',0xffc951],
  DK:['Estrecho de Øresund','Puerto','Día','Bruma',129,30,'2688329751','53146275',0x8be4ff],
  EE:['Pulso de Tallin','Metrópolis','Noche','Nieve',78,24,'917364819','41562387',0x8d99ff],
  FI:['Mil lagos','Bosque','Noche','Nieve',108,27,'138847291','67231548',0x49ffb1],
  FR:['Riviera Azur','Velas','Ocaso','Despejado',86,25,'831794261','42695183',0xff81c8],
  DE:['Reactor del Ruhr','Puerto','Noche','Despejado',134,36,'1922169874','53149726',0xff6353],
  GR:['Balcón del Egeo','Acantilado','Alba','Despejado',80,22,'826194738','62974813',0x5caaff],
  HU:['Órbita del Danubio','Metrópolis','Alba','Bruma',94,28,'281463917','27362584',0xffbb64],
  IE:['Costa Esmeralda','Acantilado','Día','Lluvia',98,30,'174992136','57138296',0x76ff95],
  IT:['Cumbres Dolomitas','Alpes','Día','Despejado',73,25,'932817361','81734962',0xff404e],
  LV:['Pinos de Riga','Bosque','Alba','Bruma',95,23,'373819284','35621478',0xff9079],
  LT:['Dunas del Báltico','Velas','Día','Bruma',115,30,'721839156','53164782',0xdef86a],
  LU:['Viaducto de Alzette','Bosque','Día','Despejado',69,19,'182968341','83196742',0x72ddff],
  MT:['Murallas de Valletta','Puerto','Ocaso','Despejado',75,23,'916829314','48376192',0xffcb76],
  NL:['Delta de Róterdam','Puerto','Alba','Lluvia',118,33,'379114683','54263751',0xff812d],
  PL:['Neón de Varsovia','Metrópolis','Ocaso','Lluvia',104,32,'981372648','47162853',0xff537a],
  PT:['Faro del Atlántico','Acantilado','Ocaso','Bruma',111,34,'183716294','24873196',0xffae51],
  RO:['Serpentinas de los Cárpatos','Alpes','Noche','Bruma',63,22,'918273819','19384726',0xc493ff],
  SK:['Filo del Tatra','Alpes','Día','Nieve',81,26,'271948362','69142738',0xacfaff],
  SI:['Valle del Soča','Bosque','Alba','Despejado',79,23,'819367218','38274196',0x65ffe3],
  ES:['Costa del Sol','Acantilado','Ocaso','Despejado',91,31,'928162739','63418297',0xff9440],
  SE:['Aurora de Laponia','Bosque','Noche','Despejado',121,34,'289137491','38651472',0x6dffe9]
}
const terrenos={Alpes:'Montañoso',Bosque:'Forestal',Acantilado:'Costero',Velas:'Costero',Puerto:'Industrial','Metrópolis':'Urbano'}

export function destino(f,base) {
  const europeo=f.zona==='UE' && rutas[f.codigo]
  const {estilo}=base
  const zona={Costero:'Velas',Industrial:'Puerto',Urbano:'Metrópolis','Montañoso':'Alpes'}[base.terreno]
  const [nombre,paisaje,hora,clima,paso,radio,curvas,relieve,neon]=europeo ||
    [f.nombre,zona,base.hora,base.clima,base.paso,base.paso*.29,null,null,0x53e6ff]
  const ciclo=8*(105+estilo%79)
  const puente=8*(9+(estilo>>>9)%36)
  const tunel=puente+8*(28+(estilo>>>16)%21)
  const fin=tunel+8*(12+(estilo>>>23)%19)
  return {...base,nombre,paisaje,hora,clima,paso,radio,curvas,relieve,neon,
    terreno:terrenos[paisaje],ciclo,puente,tunel,fin}
}
