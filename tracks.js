/* DARKMODE RACER — append an original circuit definition to add a track.
   Points are ordered along the lap in 336×300 game coordinates.
   Crossing indexes specify two distinct passes through the same intersection. */
window.RACER_TRACKS = [
  {id:'dust-devil',name:'DUST DEVIL',discipline:'OFF ROAD',vehicle:'70s open trail 4×4',type:'jeep',width:37,base:'#a56537',terrain:'#753f24',edge:'#be7a42',road:'#b97b48',roadDark:'#9b5e35',accent:'#f5c474',seed:1977,
    points:[[98,244],[57,224],[36,178],[37,119],[58,77],[98,58],[127,81],[168,150],[211,222],[239,242],[279,223],[300,177],[299,119],[278,76],[238,58],[210,81],[168,150],[126,222]],
    crossing:{overPoint:7,underPoint:16,span:41},asphalt:[],bumps:[.13,.36,.63,.86],speed:80,accel:88,turn:3.8,grip:.73,coast:.82},
  {id:'iron-mile',name:'IRON MILE',discipline:'SHORT TRACK',vehicle:'70s dirt flat-track bike',type:'bike',width:43,base:'#72644b',terrain:'#414735',edge:'#a09e64',road:'#bd8b54',roadDark:'#8b6042',accent:'#f6e3a4',seed:1974,
    points:[[168,246],[94,246],[50,214],[39,150],[50,86],[94,54],[168,54],[242,54],[286,86],[297,150],[286,214],[242,246]],
    asphalt:[],bumps:[],speed:92,accel:105,turn:4.3,grip:.53,coast:.69},
  {id:'midnight-run',name:'MIDNIGHT RUN',discipline:'STREET DRIFT',vehicle:'70s long-nose sports coupe',type:'street',width:43,base:'#293139',terrain:'#11192c',edge:'#65747a',road:'#555963',roadDark:'#424651',accent:'#83e8ff',seed:1978,
    points:[[168,265],[106,252],[59,226],[38,180],[41,114],[71,68],[126,48],[210,48],[265,68],[295,114],[298,180],[277,226],[230,252]],
    asphalt:[[0,1]],bumps:[],speed:104,accel:96,turn:3.4,grip:.92,coast:.57}
];
