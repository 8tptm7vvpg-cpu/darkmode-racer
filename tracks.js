/* DARKMODE RACER — three circuits, three courses in each.
   Add courses to a circuit; geometry is in 336×300 game coordinates.
   Crossing points indicate separate passes through the same intersection. */
window.RACER_CIRCUITS = [
  {id:"offroad",name:"OFF ROAD",vehicle:"70s open trail 4×4",courses:[
    {id:"dust-devil",name:"DUST DEVIL",discipline:"OFF ROAD",vehicle:"70s open trail 4×4",type:"jeep",width:37,base:"#a56537",terrain:"#753f24",
     edge:"#be7a42",road:"#b97b48",roadDark:"#9b5e35",accent:"#f5c474",seed:1977,
     points:[[98,244],[57,224],[36,178],[37,119],[58,77],[98,58],[127,81],[168,150],[211,222],[239,242],[279,223],[300,177],[299,119],[278,76],[238,58],[210,81],[168,150],[126,222]],
     crossing:{"overPoint":7,"underPoint":16,"span":41},asphalt:[],bumps:[0.13,0.36,0.63,0.86],speed:80,accel:88,turn:3.8,grip:0.73,coast:0.82,
     description:"Figure eight · crossover jump"},
    {id:"dust-devil-classic",name:"DUST DEVIL CLASSIC",discipline:"OFF ROAD",vehicle:"70s open trail 4×4",type:"jeep",width:43,base:"#a56537",
     terrain:"#753f24",edge:"#be7a42",road:"#b97b48",roadDark:"#9b5e35",accent:"#f5c474",seed:1977,
     points:[[140,257],[79,256],[43,219],[45,157],[66,97],[106,55],[172,42],[232,48],[282,79],[293,132],[264,163],[211,163],[184,185],[207,218],[267,223],[279,254],[229,266]],
     asphalt:[],bumps:[0.15,0.42,0.63,0.85],speed:77,accel:82,turn:3.5,grip:0.69,coast:0.82,description:"Original desert circuit"},
    {id:"badlands-x",name:"BADLANDS X",discipline:"OFF ROAD",vehicle:"70s open trail 4×4",type:"jeep",width:28,base:"#b1693b",terrain:"#784221",
     edge:"#c28145",road:"#bc8046",roadDark:"#94592e",accent:"#ffe0a2",seed:7631,
     points:[[170,33],[96,33],[61,33],[38,45],[30,67],[38,88],[59,99],[111,99],[140,105],[177,145],[206,196],[213,222],[200,246],[176,255],[88,255],[61,243],[53,223],[60,202],[78,184],[123,166],[177,145],[229,125],[246,121],[260,132],[265,155],[265,226],[271,251],[286,264],[301,253],[307,230],[309,186],[309,108],[309,62],[297,39],[272,33],[220,33]],
     crossing:{"overPoint":9,"underPoint":20,"span":34},asphalt:[],bumps:[],speed:70,accel:83,turn:4.6,grip:0.79,coast:0.83,
     description:"Raised crossing · double jumps · berms",theme:"badlands",
     features:[{"at":7,"kind":"tabletop"},{"at":13,"kind":"large"},{"at":25,"kind":"rollers"},{"at":30,"kind":"double"}],tight:true}
  ]},
  {id:"motorcycles",name:"MOTORCYCLES",vehicle:"70s dirt flat-track bike",courses:[
    {id:"iron-mile",name:"IRON MILE",discipline:"SHORT TRACK",vehicle:"70s dirt flat-track bike",type:"bike",width:43,base:"#72644b",
     terrain:"#414735",edge:"#a09e64",road:"#bd8b54",roadDark:"#8b6042",accent:"#f6e3a4",seed:1974,
     points:[[168,246],[94,246],[50,214],[39,150],[50,86],[94,54],[168,54],[242,54],[286,86],[297,150],[286,214],[242,246]],asphalt:[],bumps:[],
     speed:92,accel:105,turn:4.3,grip:0.53,coast:0.69,description:"Loose-dirt oval · flat-track drift"},
    {id:"iron-mile-classic",name:"IRON MILE CLASSIC",discipline:"SHORT TRACK",vehicle:"70s flat-track bike",type:"bike",width:40,base:"#60654a",
     terrain:"#414735",edge:"#a09e64",road:"#b89560",roadDark:"#8b704d",accent:"#f6e3a4",seed:1974,
     points:[[148,251],[80,251],[48,222],[45,168],[51,99],[81,54],[149,42],[224,44],[279,65],[294,110],[280,151],[245,181],[277,216],[268,249],[213,258]],
     asphalt:[[0.22,0.48],[0.64,0.86]],bumps:[0.11,0.55,0.91],speed:87,accel:105,turn:4,grip:0.63,coast:0.68,
     description:"Original mixed-surface short track"},
    {id:"rhythm-ridge",name:"RHYTHM RIDGE",discipline:"SHORT TRACK",vehicle:"70s dirt flat-track bike",type:"bike",width:28,base:"#a3744a",
     terrain:"#33442b",edge:"#a49a60",road:"#c3905a",roadDark:"#8b5b37",accent:"#ffe0a5",seed:9324,
     points:[[155,262],[90,262],[53,251],[36,228],[33,188],[33,104],[38,67],[52,46],[82,39],[148,39],[181,40],[199,52],[207,73],[199,95],[180,111],[148,113],[112,113],[93,126],[85,148],[89,171],[105,184],[128,190],[188,190],[217,187],[235,173],[241,149],[242,110],[245,76],[262,54],[280,47],[297,62],[304,87],[304,214],[300,240],[278,257],[231,262]],
     asphalt:[],bumps:[],speed:73,accel:96,turn:5.1,grip:0.64,coast:0.74,description:"Tabletops · rhythm rollers · banked berms",
     theme:"motocross",crossing:null,
     features:[{"at":9,"kind":"tabletop"},{"at":15,"kind":"tabletop"},{"at":22,"kind":"rollers"},{"at":35,"kind":"large"}],tight:true}
  ]},
  {id:"street",name:"STREET RACING",vehicle:"70s long-nose sports coupe",courses:[
    {id:"midnight-run",name:"MIDNIGHT RUN",discipline:"STREET DRIFT",vehicle:"70s long-nose sports coupe",type:"street",width:43,base:"#293139",
     terrain:"#11192c",edge:"#65747a",road:"#555963",roadDark:"#424651",accent:"#83e8ff",seed:1978,
     points:[[168,265],[106,252],[59,226],[38,180],[41,114],[71,68],[126,48],[210,48],[265,68],[295,114],[298,180],[277,226],[230,252]],
     asphalt:[[0,1]],bumps:[],speed:104,accel:96,turn:3.4,grip:0.92,coast:0.57,description:"Night tri-oval · illuminated city"},
    {id:"midnight-run-classic",name:"MIDNIGHT RUN CLASSIC",discipline:"STREET DRIFT",vehicle:"70s long-nose sports coupe",type:"street",width:43,
     base:"#293139",terrain:"#18252b",edge:"#65747a",road:"#555963",roadDark:"#424651",accent:"#83cfe1",seed:1998,
     points:[[145,253],[68,253],[41,211],[43,135],[76,98],[133,99],[156,74],[187,44],[250,46],[291,91],[291,144],[242,144],[214,171],[238,199],[291,210],[286,256],[230,264]],
     asphalt:[[0,1]],bumps:[],speed:98,accel:92,turn:3.2,grip:0.94,coast:0.56,description:"Original street drift layout"},
    {id:"neon-grid",name:"NEON GRID",discipline:"STREET DRIFT",vehicle:"70s long-nose sports coupe",type:"street",width:28,base:"#1e1749",
     terrain:"#080b21",edge:"#52408a",road:"#342b60",roadDark:"#282147",accent:"#68faff",seed:2087,
     points:[[164,35],[35,35],[35,100],[100,100],[100,180],[35,180],[35,264],[138,264],[138,210],[205,210],[205,264],[301,264],[301,169],[236,169],[236,100],[301,100],[301,35]],
     asphalt:[[0,1]],bumps:[],speed:87,accel:96,turn:5.1,grip:0.94,coast:0.62,description:"City blocks · hairpins · long straight",theme:"neon",
     rounded:17,tight:true}
  ]}
];
window.RACER_TRACKS = window.RACER_CIRCUITS.flatMap(c=>c.courses.map((t,i)=>({...t,circuitId:c.id,circuitName:c.name,courseNumber:i+1})));
