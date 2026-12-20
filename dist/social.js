"use strict";
const avatarStarters={me:{shape:"oval",skin:"bronze",hair:"short",shirt:"henley",shirtColor:"navy"},companion:{shape:"oval",skin:"bronze",hair:"short",shirt:"henley",shirtColor:"navy"}};
const encounters={person:"In person",phone:"Phone",game:"Online"};
const meetupTypes={restaurant:"Restaurant",movie:"Movie","board-games":"Board Games","video-games":"Video Games",dancing:"Dancing",kickback:"Kickback"};
function meetupTypesFor(log){
 if(log.mode!=="person")return [];
 const selected=Array.isArray(log.meetups)?log.meetups:[log.meetup];
 return Object.keys(meetupTypes).filter(type=>selected.includes(type));
}
function encounterLabel(log){
 const types=meetupTypesFor(log);
 return Object.hasOwn(encounters,log.mode)?encounters[log.mode]+(types.length?" · "+types.map(type=>meetupTypes[type]).join(", "):""):"";
}
const portraitFields={
 shape:{label:"Head shape",items:{round:"Round",oval:"Oval",square:"Square",heart:"Heart-shaped"}},
 skin:{label:"Skin tone",items:{sand:"Sand",peach:"Peach",honey:"Honey",bronze:"Bronze",umber:"Umber",deep:"Deep umber"}},
 hair:{label:"Hairstyle",items:{short:"Short cut",bald:"Bald",fade:"Fade",curls:"Curls",waves:"Side sweep",long:"Long",pixie:"Pixie cut",bob:"Chin-length bob",bangs:"Long with bangs",wavy:"Long waves",pony:"High ponytail",twin:"Pigtails",bun:"Top bun",space:"Space buns",braids:"Twin braids",locs:"Locs",buzz:"Buzz cut",crew:"Crew cut",quiff:"Quiff",slick:"Slick back",undercut:"Undercut",flat:"Flat top",shag:"Shag",lob:"Wavy lob",halfup:"Half-up waves",crown:"Crown braid",sidepony:"Side ponytail",curtain:"Curtain bangs"}},
 hairColor:{label:"Hair color",items:{black:"Black",brown:"Brown",auburn:"Auburn",blond:"Blond",silver:"Silver",blue:"Ink blue",espresso:"Espresso",copper:"Bright copper",platinum:"Platinum",rose:"Rose pink",lilac:"Lilac",jade:"Jade green"}},
 hat:{label:"Hat",items:{none:"No hat",cap:"Baseball cap",backcap:"Backward baseball cap",beanie:"Beanie",brim:"Wide-brim hat",beret:"Beret",bucket:"Bucket hat",cowboy:"Cowboy hat",newsboy:"Newsboy cap",pom:"Pom-pom beanie",top:"Top hat",ushanka:"Earflap hat",visor:"Visor"}},
 hatColor:{label:"Hat color",items:{teal:"Teal",navy:"Navy",rust:"Rust",ochre:"Ochre",moss:"Moss",plum:"Plum",stone:"Stone",charcoal:"Charcoal",cream:"Cream",cranberry:"Cranberry",cobalt:"Cobalt",lilac:"Lilac",rose:"Dusty rose",sage:"Sage",sunflower:"Sunflower"}},
 beard:{label:"Facial hair",items:{none:"Clean-shaven",stubble:"Light stubble",heavy:"Heavy stubble",boxed:"Short boxed beard",full:"Full beard",long:"Long beard",pointed:"Pointed beard",circle:"Circle beard",vandyke:"Van Dyke",strap:"Chin strap",chops:"Mutton chops",chevron:"Chevron mustache",handlebar:"Handlebar mustache",pencil:"Pencil mustache",horseshoe:"Horseshoe mustache",soul:"Soul patch",pencilSoul:"Pencil mustache + soul patch",pencilStubble:"Pencil mustache + stubble",pencilStrap:"Pencil mustache + chin strap",handlebarSoul:"Handlebar + soul patch",handlebarChin:"Handlebar + chin tuft",chevronChin:"Chevron + chin beard",horseshoeStubble:"Horseshoe + stubble",chopsSoul:"Mutton chops + soul patch",chopsChevron:"Mutton chops + chevron",sideburnPencil:"Long sideburns + pencil mustache",imperial:"Imperial mustache",anchor:"Anchor beard"}},
 beardColor:{label:"Facial hair color",items:{match:"Match hair",black:"Black",brown:"Brown",espresso:"Espresso",auburn:"Auburn",copper:"Bright copper",blond:"Blond",platinum:"Platinum",silver:"Silver",blue:"Ink blue",rose:"Rose pink",lilac:"Lilac",jade:"Jade green"}},
 glasses:{label:"Glasses",items:{none:"No glasses",square:"Square frames",rect:"Rectangular frames",round:"Round frames",oval:"Oval frames",cat:"Cat-eye frames",aviator:"Aviators",hex:"Hexagonal frames",brow:"Browline frames",wayfarer:"Wayfarers",half:"Half-rim frames",shades:"Dark sunglasses",sport:"Wraparound sports glasses"}},
 frameColor:{label:"Frame color",items:{black:"Black",silver:"Silver",gold:"Gold",gunmetal:"Gunmetal",cream:"Cream",copper:"Copper",tortoise:"Tortoiseshell",navy:"Navy blue",cyan:"Ice blue",teal:"Teal",moss:"Moss green",scarlet:"Scarlet",plum:"Plum",lilac:"Lilac",rose:"Rose pink"}},
 shirt:{label:"Shirt style",items:{henley:"Henley",stripes:"Striped tee",plaid:"Plaid overshirt",hoodie:"Hoodie",jacket:"Collared jacket",raglan:"Raglan tee",blouse:"Ruffle blouse",wrap:"Wrap top",offshoulder:"Off-shoulder knit",puff:"Puff-sleeve blouse",sailor:"Sailor collar",turtle:"Turtleneck",varsity:"Varsity jacket",polo:"Polo shirt",denim:"Denim jacket",vest:"Sweater vest",tank:"Tank top",sweater:"Cable-knit sweater"}},
 shirtColor:{label:"Shirt color",items:{teal:"Teal",navy:"Navy",rust:"Rust",ochre:"Ochre",moss:"Moss",plum:"Plum",stone:"Stone"}}
};
const skinPal={sand:["#e7c7a2","#bd886e","#f8dfba"],peach:["#ecc3a9","#b97e70","#ffe1c2"],honey:["#ce975f","#995f42","#f2bd81"],bronze:["#b87850","#82492f","#d8986e"],umber:["#92573e","#60372b","#b97959"],deep:["#714735","#472c28","#975e46"]};
const hairPal={black:["#202631","#10151c","#4a535e"],brown:["#633e30","#36252a","#926346"],auburn:["#8f4737","#562e2c","#ba7150"],blond:["#ad8450","#67523b","#ecc482"],silver:["#aeb8bb","#697780","#e7e5dd"],blue:["#425779","#252f48","#7d94b3"],espresso:["#392a2a","#211b20","#68463d"],copper:["#be6340","#783c31","#ee9d64"],platinum:["#ded9c8","#a9a296","#fff5df"],rose:["#bc638a","#773d65","#eea1ba"],lilac:["#a491c8","#5c517f","#ddc4f3"],jade:["#42856f","#254f51","#88c9a7"]};
const clothes={teal:["#3d8586","#245052","#8abcbc"],navy:["#476d9b","#2b405e","#91b6cc"],rust:["#a95f46","#633b39","#dfa289"],ochre:["#ba9351","#775a33","#efd397"],moss:["#718a56","#405237","#a8bf79"],plum:["#866993","#554163","#c2a8c5"],stone:["#85909c","#4d5a6c","#ccd2d0"],charcoal:["#454b56","#262a33","#737b87"],cream:["#ded1ae","#9e8e71","#fff0cf"],cranberry:["#9d415d","#5b2a46","#df8499"],cobalt:["#456fc2","#2a4180","#92b2ee"],lilac:["#a18bc6","#665581","#d9c2f2"],rose:["#b47183","#774a60","#eab0b7"],sage:["#849866","#505f47","#c4d09e"],sunflower:["#ce9f41","#816126","#f4d778"]};
const frames={
 black:["#151924","#555664"],silver:["#b3c3cd","#eef4ee"],gold:["#c59c62","#ffdea1"],gunmetal:["#485269","#8495ae"],
 cream:["#e9d9b5","#fff2d6"],copper:["#b76b4d","#ec9f78"],tortoise:["#673d33","#ca8549"],navy:["#344d78","#7290c4"],
 cyan:["#5098ba","#a2def0"],teal:["#29736e","#68beb1"],moss:["#586942","#acc981"],scarlet:["#a74550","#f2807d"],
 plum:["#6f486d","#b284b1"],lilac:["#9e80bc","#d9c0f2"],rose:["#b65c85","#f2a0bd"]
};
const glassesShapes={
 square:"12,17 22,17 23,18 23,26 12,26",rect:"11,19 23,19 23,25 12,25",
 round:"15,16 20,16 23,19 23,24 20,27 15,27 12,24 12,19",oval:"15,18 21,18 24,20 24,24 21,26 15,26 11,24 11,21",
 cat:"10,16 15,18 22,18 23,20 22,24 19,26 15,26 12,23",aviator:"10,17 23,17 23,23 20,27 15,28 12,25 10,21",
 hex:"13,18 20,16 23,18 24,22 21,26 15,27 12,25 10,21",brow:"11,18 22,18 23,20 22,25 19,27 14,26 11,23",
 wayfarer:"10,17 23,18 23,23 21,26 14,26 11,23",half:"11,23 14,26 20,26 23,23",
 shades:"10,18 23,18 23,23 21,26 14,26 10,23",sport:"9,18 23,19 23,24 20,26 13,25 10,22"
};
function paintBeard(p,draw,poly,rect){
 if(p.beard==="none")return;
 const h=hairPal[p.beardColor==="match"?p.hairColor:p.beardColor], base=h[0], dark=h[1], lit=h[2];
 const chin=(y=36)=>poly("11,23 14,26 15,30 19,32 29,32 33,30 34,26 37,23 34,32 29,"+y+" 19,"+y+" 14,32",base);
 const mustache=(curve=false)=>poly(curve?"13,26 15,24 18,25 22,26 24,27 26,26 30,25 33,24 35,26 33,29 30,29 26,28 22,28 18,29 15,29":"15,28 18,26 22,26 24,27 26,26 30,26 33,28 28,30 25,29 23,29 20,30",base);
 const pencil=()=>{rect(17,27,5,1,base);rect(26,27,5,1,base);rect(21,28,6,1,base);};
 const soul=()=>{rect(22,32,4,2,base);rect(23,34,2,1,dark);};
 const tuft=()=>{poly("20,35 28,35 27,39 24,41 21,39",base);rect(23,36,2,3,lit);};
 const style=p.beard;
 if(["stubble","heavy","pencilStubble","horseshoeStubble"].includes(style)){
  if(p.beard==="heavy")draw("polygon",{points:"12,24 16,28 20,31 27,31 32,28 36,24 33,33 28,36 20,36 15,33",fill:base,opacity:.45});
  const marks=[[13,26],[15,28],[16,31],[18,32],[20,34],[23,35],[26,34],[29,34],[31,31],[34,28],[35,25],[19,28],[28,28]];
  for(const [x,y] of marks)draw("rect",{x,y,width:1,height:1,fill:base,opacity:p.beard==="heavy"?.86:.55});
 }
 if(p.beard==="boxed"){chin(37);rect(13,25,3,5,dark);rect(32,25,3,5,dark);mustache();}
 if(p.beard==="full"){poly("10,22 14,24 17,27 21,29 27,29 31,27 34,24 38,22 38,30 34,36 30,40 18,40 13,36 10,31",dark);poly("13,27 18,30 23,31 26,31 31,29 35,26 34,34 29,38 19,38 14,34",base);rect(18,34,2,2,lit);rect(25,36,4,1,lit);mustache();}
 if(p.beard==="long"||p.beard==="pointed"){
  poly(p.beard==="long"?"10,21 14,24 18,29 30,29 34,24 38,21 37,33 33,41 28,47 20,47 15,42 11,34":"11,22 16,27 20,29 28,29 32,27 37,22 36,31 31,37 24,44 17,37 12,31",dark);
  poly(p.beard==="long"?"14,27 20,31 28,31 34,27 32,39 27,45 21,45 17,40":"15,28 21,31 27,31 33,28 30,35 24,41 18,35",base);
  rect(20,33,2,p.beard==="long"?9:5,lit);rect(27,34,2,p.beard==="long"?8:4,lit);mustache();
 }
 if(p.beard==="circle"){mustache();rect(17,29,3,6,base);rect(28,29,3,6,base);poly("18,34 22,35 26,35 30,34 29,38 20,38",base);}
 if(p.beard==="vandyke"){mustache(true);poly("18,32 22,34 26,34 30,32 28,38 24,41 20,38",base);rect(23,35,2,3,lit);}
 if(p.beard==="strap"){chin(35);rect(12,21,2,6,base);rect(34,21,2,6,base);}
 if(["chops","chopsSoul","chopsChevron"].includes(style)){poly("11,20 15,21 15,27 19,29 19,34 15,34 12,31 10,27",base);poly("37,20 33,21 33,27 29,29 29,34 33,34 36,31 38,27",base);}
 if(["chevron","chopsChevron","chevronChin"].includes(style))mustache();
 if(["handlebar","handlebarSoul","handlebarChin"].includes(style))mustache(true);
 if(["pencil","pencilSoul","pencilStubble","pencilStrap","sideburnPencil"].includes(style))pencil();
 if(["horseshoe","horseshoeStubble"].includes(style)){mustache();rect(17,28,3,7,base);rect(28,28,3,7,base);}
 if(["soul","pencilSoul","handlebarSoul","chopsSoul"].includes(style))soul();
 if(["chevronChin","handlebarChin"].includes(style))tuft();
 if(style==="pencilStrap")poly("11,24 14,24 16,31 20,35 28,35 32,31 34,24 37,24 35,32 29,38 19,38 13,32",base);
 if(style==="sideburnPencil"){poly("10,18 14,19 14,29 12,32 10,29",base);poly("38,18 34,19 34,29 36,32 38,29",base);}
 if(style==="imperial"){mustache(true);poly("12,28 10,25 10,21 12,21 13,25 17,26 16,29",base);poly("36,28 38,25 38,21 36,21 35,25 31,26 32,29",base);rect(22,32,4,3,base);}
 if(style==="anchor"){pencil();rect(23,32,2,5,base);poly("16,34 20,36 28,36 32,34 30,38 24,40 18,38",base);}
 if(["full","long","pointed","boxed","circle"].includes(p.beard))rect(21,30,6,1,dark);
}
function paintGlasses(p,draw,rect){
 if(p.glasses==="none")return;
 const [base,lit]=frames[p.frameColor], shape=glassesShapes[p.glasses];
 const mirror=shape.split(" ").map(t=>{const [x,y]=t.split(",");return (48-Number(x))+","+y;}).join(" ");
 const filled=p.glasses==="shades"||p.glasses==="sport", open=p.glasses==="half";
 rect(8,18,4,2,base);rect(36,18,4,2,base);rect(22,20,4,2,base);
 for(const points of [shape,mirror]){
  draw(open?"polyline":"polygon",{points,fill:filled?"#26334e":"none",stroke:base,"stroke-width":p.glasses==="wayfarer"?2.4:1.65,"stroke-linejoin":"bevel"});
 }
 if(p.glasses==="brow"){rect(11,17,11,2,base);rect(26,17,11,2,base);}
 if(p.glasses==="aviator")rect(21,17,6,1,lit);
 if(p.glasses==="sport")rect(20,19,8,2,base);
 if(open){rect(10,22,2,2,base);rect(36,22,2,2,base);}
 rect(12,19,2,1,lit);rect(34,19,2,1,lit);
 if(filled){rect(15,20,3,1,lit);rect(16,21,2,1,lit);rect(29,20,3,1,lit);}
}
const heads={
 round:"14,9 32,9 37,14 37,25 34,31 28,35 18,35 12,31 9,25 9,14",
 oval:"17,7 30,7 35,11 38,18 36,29 32,36 26,39 20,39 14,35 10,28 9,18 12,11",
 square:"12,8 34,8 38,14 38,28 33,35 14,35 9,30 8,14",
 heart:"14,8 33,8 38,14 37,24 32,31 27,36 21,36 17,33 12,28 9,21 9,14"
};
function cleanPortrait(raw){
 const p={};
 for(const [key,{items}] of Object.entries(portraitFields)){
  const choice=raw?.[key];p[key]=typeof choice==="string"&&Object.hasOwn(items,choice)?choice:Object.keys(items)[0];
 }
 return p;
}
function cleanAvatars(raw){
 const out={};for(const id of ["me","companion"])if(raw?.[id]&&typeof raw[id]==="object")out[id]=cleanPortrait(raw[id]);return out;
}
function personPortrait(raw){
 const p=cleanPortrait(raw),s=skinPal[p.skin],h=hairPal[p.hairColor],c=clothes[p.shirtColor],cap=clothes[p.hatColor];
 const svg=document.createElementNS(spriteNS,"svg");
 for(const [k,v] of Object.entries({viewBox:"0 0 48 48",class:"pixel portrait","aria-hidden":"true","shape-rendering":"crispEdges"}))svg.setAttribute(k,v);
 function draw(tag,attrs){const x=document.createElementNS(spriteNS,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);svg.append(x);}
 const poly=(points,fill)=>draw("polygon",{points,fill});
 const rect=(x,y,width,height,fill)=>draw("rect",{x,y,width,height,fill});
 const ink="#141c26";
 if(["long","bangs","wavy","locs"].includes(p.hair))poly("11,9 36,9 40,18 40,42 7,42 8,20",h[1]);
 if(p.hair==="pony"){
  poly("30,9 37,8 43,12 45,22 44,31 40,37 37,37 39,29 39,21 35,18",h[1]);
  poly("37,10 42,13 43,23 41,30 40,21 37,16",h[0]);rect(40,15,1,9,h[2]);
 }
 poly("2,48 2,43 6,39 15,36 19,35 29,35 33,36 42,39 46,43 46,48",ink);
 poly("4,48 4,44 8,40 18,37 30,37 40,40 44,44 44,48",c[0]);
 rect(19,32,10,8,s[1]);rect(21,34,6,6,s[0]);
 if(p.shirt==="plaid"||p.shirt==="stripes"){
  rect(7,42,34,2,c[2]);rect(4,46,40,2,c[2]);
  if(p.shirt==="plaid"){for(const x of [9,17,29,37])rect(x,40,2,8,c[1]);rect(17,42,2,2,c[2]);rect(29,46,2,2,c[2]);}
 }else if(p.shirt==="hoodie"){
  poly("15,36 18,35 24,40 30,35 34,37 30,41 26,43 22,43 17,40",c[1]);
  rect(20,41,1,6,c[2]);rect(28,41,1,6,c[2]);rect(21,46,6,2,c[1]);
 }else if(p.shirt==="jacket"){
  poly("16,37 19,36 24,42 20,46 14,40",c[2]);poly("31,37 29,36 24,42 28,46 34,40",c[2]);rect(23,43,2,5,c[1]);rect(35,44,6,1,c[2]);
 }else if(p.shirt==="raglan"){
  poly("4,44 8,40 14,38 10,48 4,48",c[1]);poly("44,44 40,40 34,38 38,48 44,48",c[1]);rect(19,40,10,2,c[2]);
 }else if(p.shirt==="blouse"){
  poly("13,38 18,36 24,40 30,36 35,38 33,42 29,44 26,43 24,46 21,43 18,44 15,42",c[2]);rect(22,44,4,4,c[1]);
  for(const x of [9,12,35,38])rect(x,43,2,1,c[2]);
 }else if(p.shirt==="wrap"){
  poly("14,38 19,36 27,42 34,38 36,40 29,46 22,48 12,48 24,44 17,40",c[1]);
  poly("15,38 18,37 26,43 32,40 33,41 26,45",c[2]);rect(29,46,3,1,c[2]);
 }else if(p.shirt==="offshoulder"){
  poly("5,43 9,40 16,37 19,37 24,41 29,37 33,38 39,40 43,43 41,45 7,45",s[0]);
  poly("5,43 13,42 20,43 28,43 35,42 43,43 43,48 5,48",c[1]);
  rect(6,44,36,1,c[2]);for(let x=8;x<42;x+=4)rect(x,45,1,3,c[0]);
 }else if(p.shirt==="puff"){
  poly("4,44 6,40 12,38 17,39 16,44 13,48 4,48",c[2]);
  poly("44,44 42,40 36,38 31,39 32,44 35,48 44,48",c[2]);
  rect(6,46,7,2,c[1]);rect(35,46,7,2,c[1]);rect(18,40,12,1,c[1]);rect(20,41,8,1,c[2]);
 }else if(p.shirt==="sailor"){
  poly("12,38 20,36 24,40 29,36 37,38 33,43 27,44 24,47 20,44 16,43",c[1]);
  poly("15,38 19,37 24,41 29,37 33,38 31,40 26,42 24,44 21,42 17,40",c[2]);rect(22,44,4,3,c[2]);
 }else if(p.shirt==="turtle"){
  rect(17,35,14,7,c[1]);rect(18,35,12,2,c[0]);rect(18,40,12,1,c[2]);
  for(let x=19;x<30;x+=2)rect(x,37,1,3,c[2]);
 }else if(p.shirt==="varsity"){
  poly("4,44 8,40 15,38 12,48 4,48",c[2]);poly("44,44 40,40 33,38 36,48 44,48",c[2]);
  rect(23,41,2,7,c[1]);rect(17,39,14,1,c[2]);rect(28,43,4,3,c[2]);rect(29,44,2,1,c[1]);
 }else if(p.shirt==="polo"){
  poly("16,38 19,36 24,40 21,44 17,42",c[2]);poly("32,38 29,36 24,40 27,44 31,42",c[2]);rect(23,42,2,6,c[1]);rect(23,43,1,1,c[2]);rect(23,46,1,1,c[2]);
 }else if(p.shirt==="denim"){
  poly("14,39 19,36 24,41 20,45 16,42",c[1]);poly("34,39 29,36 24,41 28,45 32,42",c[1]);rect(23,43,2,5,c[2]);rect(10,43,6,1,c[2]);rect(32,43,6,1,c[2]);rect(11,44,4,3,c[1]);rect(33,44,4,3,c[1]);rect(11,45,4,1,c[2]);rect(33,45,4,1,c[2]);
 }else if(p.shirt==="vest"){
  poly("4,44 8,40 15,38 13,48 4,48",c[2]);poly("44,44 40,40 33,38 35,48 44,48",c[2]);
  poly("17,37 24,43 31,37 32,39 24,46 16,39",c[1]);rect(14,46,21,1,c[2]);
 }else if(p.shirt==="tank"){
  poly("4,44 8,40 15,38 13,48 4,48",s[0]);poly("44,44 40,40 33,38 35,48 44,48",s[0]);
  poly("16,37 20,40 24,42 28,40 32,37 34,39 29,43 24,44 19,43 14,39",c[2]);
 }else if(p.shirt==="sweater"){
  rect(17,39,14,2,c[1]);rect(19,40,10,1,c[2]);for(const x of [9,16,23,30,37]){rect(x,42,2,2,c[2]);rect(x+2,44,2,2,c[2]);rect(x,46,2,2,c[2]);rect(x-1,44,1,3,c[1]);}
 }else{rect(17,39,14,2,c[1]);rect(22,41,5,7,c[1]);rect(24,42,1,1,c[2]);rect(24,45,1,1,c[2]);}
 rect(7,19,4,8,s[1]);rect(36,19,4,8,s[1]);
 poly(heads[p.shape],s[0]);rect(13,18,2,9,s[2]);rect(32,20,3,9,s[1]);
 rect(15,18,6,1,h[1]);rect(27,18,6,1,h[1]);
 rect(16,21,5,2,"#f8e2c0");rect(27,21,5,2,"#f8e2c0");rect(18,21,2,2,ink);rect(28,21,2,2,ink);
 rect(24,23,2,4,s[1]);rect(22,26,4,1,s[1]);rect(20,30,8,1,s[1]);rect(22,31,4,1,s[2]);
 paintBeard(p,draw,poly,rect);
 if(p.hair==="short")poly("9,16 9,9 13,6 19,4 30,4 35,7 38,10 38,17 34,17 33,12 21,12 16,14 12,19 9,19",h[0]);
 if(p.hair==="fade"){
  poly("9,16 9,10 13,7 18,6 31,6 37,10 38,16 34,16 34,13 12,13 12,18 9,18",h[0]);rect(10,15,2,4,h[2]);rect(35,15,2,4,h[2]);
 }
 if(p.hair==="curls"){
  for(const [x,y,w] of [[9,10,7],[13,6,7],[19,4,7],[25,4,7],[31,7,6],[34,11,5]]){rect(x,y,w,7,h[0]);rect(x+1,y,w-2,2,h[2]);}
 }
 if(p.hair==="waves")poly("8,17 8,10 13,6 23,4 34,5 39,10 37,17 33,13 29,11 23,14 17,15 12,19 9,19",h[0]);
 if(p.hair==="long"){poly("8,18 9,10 16,5 31,5 39,11 40,38 34,38 34,17 30,12 21,12 14,17 13,40 7,40",h[0]);rect(9,19,2,16,h[2]);rect(36,17,2,17,h[2]);}
 if(p.hair==="bald"){
  rect(16,12,8,1,s[2]);rect(14,13,4,1,s[2]);
 }
 if(p.hair==="pixie"){
  poly("8,15 9,9 13,7 12,5 18,6 22,3 24,5 31,3 35,7 39,9 38,16 34,18 32,12 27,14 21,11 16,15 12,14 10,19",h[0]);
  poly("14,9 21,6 28,7 31,5 35,8 28,10 21,9 16,12",h[2]);rect(11,14,2,4,h[1]);
 }
 if(p.hair==="bob"){
  poly("7,15 9,9 14,5 22,3 32,4 39,8 42,14 42,34 38,38 32,36 34,29 34,15 29,11 24,11 18,15 14,17 14,33 17,36 9,38 6,34",h[0]);
  poly("9,15 12,9 20,6 23,7 17,10 12,15 11,29 9,33",h[2]);rect(37,17,2,15,h[2]);rect(7,33,7,2,h[1]);rect(35,33,7,2,h[1]);
 }
 if(p.hair==="bangs"){
  poly("7,13 10,8 17,4 31,4 39,8 42,13 42,42 35,45 34,18 32,18 32,14 28,17 23,17 23,15 19,18 13,18 13,44 7,42",h[0]);
  rect(10,20,2,18,h[2]);rect(38,18,2,20,h[2]);rect(14,9,18,2,h[2]);rect(23,12,3,3,h[1]);
 }
 if(p.hair==="wavy"){
  poly("8,13 12,7 18,5 25,3 33,5 39,9 42,16 40,23 43,29 42,34 45,41 43,46 35,46 33,41 37,34 35,29 37,22 35,15 31,12 25,10 19,14 15,16 14,22 16,28 13,34 15,41 12,46 4,45 6,39 4,33 7,27 5,21",h[0]);
  poly("8,14 16,8 24,5 24,8 16,12 11,16 9,23 11,28 8,34 11,41 9,44 7,41 6,34 8,28 6,23",h[2]);
  poly("29,7 36,9 39,15 38,21 41,28 39,34 42,41 41,44 39,42 37,34 39,28 36,22 37,16 34,11",h[2]);
 }
 if(["pony","twin","bun","space","braids","locs"].includes(p.hair)){
  poly("8,17 9,10 13,6 22,4 31,5 37,8 40,13 37,18 34,17 33,13 27,11 24,9 20,13 15,15 12,17 9,19",h[0]);
  poly("12,11 16,8 23,6 23,8 17,10 13,13",h[2]);
 }
 if(p.hair==="pony"){rect(36,10,5,3,c[2]);rect(39,12,3,2,c[1]);}
 if(p.hair==="twin"){
  poly("9,13 13,16 11,22 9,25 10,31 7,36 3,37 3,32 5,27 4,23 5,17",h[0]);
  poly("36,13 42,16 44,23 43,28 45,33 44,37 40,36 39,31 40,25 36,21",h[0]);
  rect(6,16,5,2,c[2]);rect(37,16,5,2,c[2]);rect(6,21,1,8,h[2]);rect(42,22,1,7,h[2]);
 }
 if(p.hair==="bun"){
  poly("16,3 19,0 28,0 31,3 31,8 27,11 19,10 16,7",h[1]);
  poly("18,3 21,1 27,1 29,3 28,7 22,8 18,6",h[0]);rect(21,2,5,1,h[2]);rect(19,8,10,2,c[2]);
 }
 if(p.hair==="space"){
  for(const x of [7,30]){
   poly((x+2)+",2 "+(x+8)+",2 "+(x+12)+",4 "+(x+12)+",10 "+(x+8)+",13 "+(x+2)+",12 "+x+",9 "+x+",5",h[1]);
   rect(x+2,4,8,6,h[0]);rect(x+3,4,4,2,h[2]);rect(x+1,10,3,2,c[2]);
  }
 }
 if(p.hair==="braids"){
  for(const x of [7,37]){
   rect(x-1,15,5,7,h[1]);
   for(let i=0;i<6;i++){const dx=x+(i%2?-1:1),y=21+i*3;rect(dx-2,y,5,4,h[1]);rect(dx-1,y,3,3,h[0]);rect(dx-1,y,2,1,h[2]);}
   rect(x-1,39,4,2,c[2]);rect(x-1,41,3,3,h[0]);
  }
 }
 if(p.hair==="locs"){
  for(const [x,y,len] of [[7,13,23],[10,17,23],[13,17,22],[34,14,25],[37,13,23],[40,16,19]]){
   rect(x-1,y,5,len,h[1]);rect(x,y,3,len-2,h[0]);
   for(let z=y+3;z<y+len-2;z+=6)rect(x,z,1,3,h[2]);
  }
  rect(14,7,3,8,h[2]);rect(24,6,3,8,h[2]);rect(30,8,2,7,h[1]);
 }
 if(p.hair==="buzz"){
  poly("9,15 10,10 15,7 20,5 28,5 34,7 37,11 38,16 36,18 34,14 30,11 19,11 14,13 11,19",h[0]);
  for(const [x,y] of [[14,10],[17,8],[21,7],[25,7],[29,8],[33,10],[10,14],[35,14]])rect(x,y,2,1,h[2]);
 }
 if(p.hair==="crew"){
  poly("8,17 9,10 15,7 17,4 23,3 30,4 36,7 39,11 38,17 35,18 34,14 30,11 19,11 13,14 11,19",h[0]);
  poly("15,8 20,5 29,5 33,7 28,8 20,8 17,10",h[2]);rect(10,14,2,4,h[1]);rect(36,14,2,3,h[1]);
 }
 if(p.hair==="quiff"){
  poly("8,19 9,11 12,7 13,4 17,4 20,1 24,3 31,2 35,4 39,5 37,10 39,14 36,17 34,14 30,11 26,12 21,10 17,11 13,15 12,19",h[0]);
  poly("14,8 18,5 23,5 27,4 34,5 32,7 25,7 21,8 17,10",h[2]);
 }
 if(p.hair==="slick"){
  poly("8,17 9,10 13,6 20,3 32,4 39,7 40,12 38,18 34,18 33,14 30,12 17,12 12,16 11,20",h[0]);
  poly("13,9 20,5 31,5 35,7 31,7 21,7 15,11",h[2]);rect(17,9,12,1,h[2]);rect(35,10,2,4,h[1]);
 }
 if(p.hair==="undercut"){
  poly("8,17 9,10 14,7 19,4 28,3 35,5 40,8 38,11 34,12 32,14 25,12 17,12 14,14 12,19",h[0]);
  rect(10,12,4,6,h[1]);rect(11,13,1,4,h[2]);poly("16,8 22,5 29,5 35,6 37,8 31,8 24,7 19,10",h[2]);rect(35,13,2,4,h[1]);
 }
 if(p.hair==="flat"){
  poly("9,18 9,10 12,8 12,4 34,4 37,6 38,17 35,18 34,13 15,13 12,18",h[0]);
  rect(14,5,19,2,h[2]);rect(12,10,3,5,h[1]);rect(34,9,3,5,h[1]);
 }
 if(p.hair==="shag"){
  poly("6,14 9,8 15,5 19,3 27,4 31,3 37,6 40,11 41,17 39,20 41,25 36,27 38,32 33,30 34,17 31,13 27,16 24,13 19,15 18,12 13,19 13,30 8,33 10,27 6,27 8,21",h[0]);
  poly("10,13 15,8 21,6 25,7 24,9 17,10 13,14 11,21 9,22",h[2]);rect(36,14,2,7,h[2]);
 }
 if(p.hair==="lob"){
  poly("7,15 10,8 16,5 23,3 34,5 40,10 42,17 40,24 43,30 42,36 38,39 33,39 31,36 35,32 35,27 36,21 34,15 29,12 24,10 19,13 14,16 13,22 15,27 14,34 17,37 11,40 6,37 5,32 8,26 6,21",h[0]);
  poly("8,15 13,9 20,6 23,7 18,10 13,13 10,21 12,26 9,32 12,37 9,38 7,33 9,26 7,21",h[2]);rect(37,17,2,9,h[2]);
 }
 if(p.hair==="halfup"){
  poly("8,17 10,9 17,5 24,3 32,5 39,10 41,16 40,22 42,29 40,37 43,45 34,46 33,42 36,37 35,30 37,23 33,17 30,14 25,12 21,13 16,16 12,23 14,29 12,37 14,43 11,46 5,45 7,38 5,31 7,25",h[0]);
  poly("12,12 18,7 25,6 25,8 19,10 16,13 12,16",h[2]);rect(34,13,4,3,c[2]);rect(38,18,2,12,h[2]);rect(7,31,2,10,h[2]);
 }
 if(p.hair==="crown"){
  poly("8,18 9,10 13,6 17,4 23,3 30,4 37,7 40,11 38,17 35,19 34,16 31,12 23,10 17,12 12,16 11,20",h[1]);
  for(const [x,y] of [[10,11],[13,8],[17,6],[21,5],[25,5],[29,6],[33,8],[36,11]]){rect(x,y,5,4,h[0]);rect(x,y,3,1,h[2]);}
  rect(36,14,3,2,c[2]);rect(33,16,2,2,h[0]);
 }
 if(p.hair==="sidepony"){
  poly("8,18 9,10 15,5 24,4 32,5 39,10 40,16 36,19 32,16 29,12 23,10 16,13 12,17 10,20",h[0]);
  poly("16,10 22,6 28,6 32,8 27,9 22,8 17,12",h[2]);
  poly("36,15 41,17 45,23 46,30 43,33 44,39 39,44 33,45 33,42 38,39 37,34 40,30 39,24 34,21",h[1]);
  poly("39,19 43,24 44,29 41,34 42,38 38,42 35,43 39,39 38,35 41,29 40,24",h[0]);
  rect(35,17,5,2,c[2]);rect(40,25,1,5,h[2]);
 }
 if(p.hair==="curtain"){
  poly("7,15 10,8 15,5 23,3 31,4 38,8 41,14 40,25 37,32 33,35 34,26 35,20 33,14 28,11 24,8 21,12 18,15 16,22 15,30 11,34 11,30 9,24 8,20",h[0]);
  poly("12,12 16,8 22,6 21,9 17,12 14,19 12,23 11,22",h[2]);poly("26,6 32,8 37,12 39,17 37,24 36,23 37,17 34,13 30,11",h[2]);
 }
 if(["short","fade","waves","long"].includes(p.hair)){rect(15,7,13,2,h[2]);rect(13,9,6,1,h[2]);}
 if(p.hat==="cap"){
  poly("8,12 9,8 14,4 29,3 36,7 38,13 43,14 43,17 31,17 25,14 8,15",cap[1]);poly("10,12 12,8 17,6 29,5 35,8 36,12 25,12 17,13",cap[0]);rect(18,6,8,2,cap[2]);rect(27,13,13,2,cap[0]);
 }
 if(p.hat==="backcap"){
  // Rear bill is left of the head; the snapback opening faces forward.
  poly("1,15 6,13 10,12 12,8 17,4 23,2 31,3 36,6 39,11 39,16 35,17 32,14 25,13 21,15 17,17 11,17 7,19 1,19",cap[1]);
  poly("11,13 14,8 21,5 28,4 34,6 37,10 37,14 34,14 31,11 25,11 22,13 19,15 13,15",cap[0]);
  poly("2,16 7,14 13,13 15,15 9,17 2,18",cap[0]);
  rect(15,8,4,1,cap[2]);rect(19,6,5,1,cap[2]);rect(28,3,3,1,cap[2]);
  rect(20,15,16,2,cap[0]);rect(24,15,8,1,cap[2]);rect(32,14,3,3,cap[2]);rect(33,15,1,1,cap[1]);
 }
 if(p.hat==="beanie"){
  poly("7,13 9,7 13,4 18,3 18,1 26,1 27,3 33,4 38,8 40,13 40,16 7,16",cap[1]);poly("9,11 11,7 16,4 30,4 36,7 38,11",cap[0]);rect(8,12,31,3,cap[0]);for(let x=11;x<38;x+=4)rect(x,12,1,3,cap[2]);rect(17,5,9,1,cap[2]);
 }
 if(p.hat==="brim"){
  poly("3,15 3,12 11,11 13,5 18,3 31,3 35,5 37,11 46,12 46,16 34,17 16,17",cap[1]);poly("12,11 15,6 31,5 34,7 35,11",cap[0]);rect(15,9,19,2,cap[2]);rect(6,13,36,1,cap[0]);
 }
 if(p.hat==="beret"){
  poly("6,13 6,9 10,5 17,3 24,2 25,0 29,0 29,3 35,4 40,8 41,12 37,16 9,16",cap[1]);
  poly("8,10 12,6 22,4 31,4 38,8 39,10 35,13 10,13",cap[0]);
  rect(13,6,13,1,cap[2]);rect(9,13,29,2,cap[0]);rect(23,0,4,3,cap[2]);
 }
 if(p.hat==="bucket"){
  poly("4,15 8,11 11,4 17,2 32,2 37,5 39,11 44,15 45,18 41,20 34,17 14,17 6,20 3,18",cap[1]);
  poly("11,11 14,5 19,4 31,4 34,6 36,11 32,13 15,13",cap[0]);rect(15,6,14,2,cap[2]);
  poly("6,16 12,13 35,13 42,16 41,18 33,15 14,15 7,18",cap[0]);
  rect(11,12,26,1,cap[2]);
 }
 if(p.hat==="cowboy"){
  poly("1,10 6,11 9,13 12,12 14,5 18,3 23,6 26,6 31,3 34,6 36,12 40,13 46,10 47,13 45,17 40,18 33,16 14,16 7,18 3,16",cap[1]);
  poly("14,12 16,6 19,5 22,8 27,8 31,5 33,8 34,12",cap[0]);rect(14,11,20,2,cap[2]);
  poly("3,12 8,15 13,14 34,14 40,15 45,12 44,15 40,16 33,15 14,15 7,16 4,15",cap[0]);
 }
 if(p.hat==="newsboy"){
  poly("7,13 8,9 14,5 23,3 32,4 38,7 41,11 40,14 45,16 44,18 33,19 25,16 8,17",cap[1]);
  poly("9,12 13,8 20,5 29,5 36,8 39,12 28,14 11,14",cap[0]);rect(20,5,2,7,cap[2]);rect(29,6,1,5,cap[2]);rect(31,15,11,2,cap[0]);rect(23,3,4,2,cap[2]);
 }
 if(p.hat==="pom"){
  poly("6,13 8,8 12,5 19,4 19,1 22,0 26,0 29,2 29,5 35,6 39,9 41,14 41,18 6,18",cap[1]);
  rect(21,1,6,4,cap[2]);poly("8,13 10,9 15,6 31,6 36,8 39,13",cap[0]);rect(7,14,33,3,cap[0]);rect(15,8,9,1,cap[2]);
  for(let x=10;x<39;x+=4)rect(x,14,1,3,cap[2]);
 }
 if(p.hat==="top"){
  poly("9,13 11,11 11,2 14,0 34,0 37,2 37,11 40,13 45,13 45,16 40,17 8,17 3,16 3,13",cap[1]);
  rect(13,2,22,11,cap[0]);rect(14,2,3,8,cap[2]);rect(13,10,22,3,cap[2]);rect(5,14,38,2,cap[0]);
 }
 if(p.hat==="ushanka"){
  poly("7,11 9,6 15,3 33,3 39,6 41,11 41,22 38,29 33,29 33,17 15,17 15,29 10,29 7,22",cap[1]);
  poly("9,10 12,6 17,5 31,5 36,7 39,10 37,14 11,14",cap[0]);rect(10,15,4,12,cap[0]);rect(34,15,4,12,cap[0]);
  rect(12,10,24,5,cap[2]);rect(11,21,2,4,cap[2]);rect(35,21,2,4,cap[2]);rect(13,9,22,2,cap[0]);
 }
 if(p.hat==="visor"){
  poly("7,13 9,10 16,9 33,9 38,11 39,13 45,15 46,17 43,19 33,18 26,16 10,16 7,15",cap[1]);
  rect(10,11,26,3,cap[0]);rect(12,11,13,1,cap[2]);poly("25,15 33,14 39,15 44,16 44,17 35,17",cap[0]);rect(33,15,7,1,cap[2]);
 }
 paintGlasses(p,draw,rect);
 return svg;
}
