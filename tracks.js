/* DARKMODE RACER — add circuits by appending a track definition.
   Points are clockwise ordered in 336×300 game coordinates.
   Mixed surface uses normalized progress ranges [start,end] for asphalt. */
window.RACER_TRACKS = [
  {id:'dust-devil',name:'DUST DEVIL',discipline:'OFF ROAD',vehicle:'70s trail 4×4',type:'jeep',width:43,base:'#a56537',terrain:'#753f24',edge:'#be7a42',road:'#b97b48',roadDark:'#9b5e35',accent:'#f5c474',seed:1977,
    points:[[140,257],[79,256],[43,219],[45,157],[66,97],[106,55],[172,42],[232,48],[282,79],[293,132],[264,163],[211,163],[184,185],[207,218],[267,223],[279,254],[229,266]],
    asphalt:[],bumps:[.15,.42,.63,.85],speed:77,accel:82,turn:3.5,grip:.69,coast:.82},
  {id:'iron-mile',name:'IRON MILE',discipline:'SHORT TRACK',vehicle:'70s flat-track bike',type:'bike',width:40,base:'#60654a',terrain:'#414735',edge:'#a09e64',road:'#b89560',roadDark:'#8b704d',accent:'#f6e3a4',seed:1974,
    points:[[148,251],[80,251],[48,222],[45,168],[51,99],[81,54],[149,42],[224,44],[279,65],[294,110],[280,151],[245,181],[277,216],[268,249],[213,258]],
    asphalt:[[.22,.48],[.64,.86]],bumps:[.11,.55,.91],speed:87,accel:105,turn:4.0,grip:.63,coast:.68},
  {id:'midnight-run',name:'MIDNIGHT RUN',discipline:'STREET DRIFT',vehicle:'90s tuner coupe',type:'street',width:43,base:'#293139',terrain:'#18252b',edge:'#65747a',road:'#555963',roadDark:'#424651',accent:'#83cfe1',seed:1998,
    points:[[145,253],[68,253],[41,211],[43,135],[76,98],[133,99],[156,74],[187,44],[250,46],[291,91],[291,144],[242,144],[214,171],[238,199],[291,210],[286,256],[230,264]],
    asphalt:[[0,1]],bumps:[],speed:98,accel:92,turn:3.2,grip:.94,coast:.56}
];
