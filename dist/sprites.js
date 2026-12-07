"use strict";
// Seven-by-seven sprites. The outline and highlights are deliberately chunky so
// each icon is recognizable in the calendar, not only in the picker.
const art = {
  oil:["Oil can","yellow",["..kk...","..ky...","kkkyk..","kyyy.kk","kywyy.k","kyyyyk.","kkkkkk."]],
  drop:["Oil drop","gold",["...k...","..kyk..","..kyk..",".kyyyk.",".kywyk.",".kyyyk.","..kkk.."]],
  car:["Little car","blue",[".......","..kkk..",".kwwyk.","kyyyyyk","kywyywk","kkkkkkk",".k...k."]],
  bed:["Made bed","purple",[".......","k......","kwkk...","kwyykk.","kyyyyyk","kkkkkkk","k.....k"]],
  linen:["Folded linen","blue",[".......",".kkkk..","kywwwk.","kyyyykk","kwwwwwk","kyyyyyk",".kkkkk."]],
  bubbles:["Soap bubbles","blue",["...kk..","..kwyk.","...kk..",".kk..k.","kwykkyk","kyyk.kk",".kk...."]],
  plate:["Dinner plate","blue",["..kkk..",".kwwyk.","kwwyyyk","kwywywk","kywwwyk",".kyyyk.","..kkk.."]],
  washer:["Dishwasher","purple",[".kkkkk.",".kwwyk.",".kkkkk.",".kyyyk.",".kywyk.",".kyyyk.",".kkkkk."]],
  mug:["Coffee mug","pink",[".w.w...","..w....",".kkkk..",".kyyykk",".kyykyk",".kyyykk","..kkk.."]],
  weight:["Dumbbell","purple",[".......","kk...kk","kyk.kyk","kyyywyk","kyk.kyk","kk...kk","......."]],
  shoe:["Running shoe","green",[".......",".kk....",".kwk...",".kywk..",".kyykk.","kyyyyyk","kkkkkkk"]],
  bolt:["Energy bolt","yellow",["...kk..","..kyk..",".kyyk..","kyyyykk",".kkyyk.","..kyk..","..kk..."]],
  book:["Open book","purple",[".......",".kkkkk.","kwykywk","kwwkwwk","kywkwyk","kkkkkkk","......."]],
  leaf:["Green leaf","green",["....kkk","...kywk","..kyywk",".kyywk.",".kywk..",".kyk...","k......"]],
  pet:["Paw print","pink",[".kk.kk.","kyk.kyk",".k...k.","..kkk..",".kyyyk.",".kywyk.","..kkk.."]],
  clock:["Clock","blue",["..kkk..",".kwwwk.","kwwywwk","kwwyywk","kwwwwwk",".kwwwk.","..kkk.."]],
  pan:["Cooking pan","gold",[".....kk","....kyk","kkkkyk.","kyyyk..","kywyk..","kyyyk..",".kkk..."]],
  bag:["Tote bag","pink",["..kkk..","..k.k..",".kkkkk.",".kyyyk.",".kywyk.",".kyyyk.",".kkkkk."]],
  star:["Pocket star","yellow",["...k...","..kyk..","kkyyykk",".kywyk.",".kyyyk.",".kykyk.",".kk.kk."]],
  bloom:["Little flower","pink",["..kkk..",".kywyk.","kywkyyk",".kywyk.","..kkk..",".y.k.y.","..kkk.."]],
  badge:["Tiny badge","purple",["..kkk..",".kywyk.","kywwwyk","kywkwyk","kywwwyk",".kyyyk.","..kkk.."]],
  check:["Check tile","green",[".kkkkk.","kyyyyyk","kyyywyk","kyywywk","kywyyyk","kyyyyyk",".kkkkk."]],
  heart:["Pixel heart","pink",[".kk.kk.","kyykyyk","kywyyyk","kyyyyyk",".kyyyk.","..kyk..","...k..."]],
  moon:["Crescent moon","blue",["..kkk..",".kyk...","kyk....","kyk....","kywk..k",".kyyyk.","..kkk.."]],
  spark:["Sparkle","purple",["...k...","..kyk..","..kyk..","kyywy yk".replace(" ",""),"..kyk..","..kyk..","...k..."]],
};
const palettes={yellow:"#ffca5f",gold:"#f1a356",blue:"#87d9f3",purple:"#c7a5fc",pink:"#ff9ebc",green:"#90dda4"};
const spriteNS="http://www.w3.org/2000/svg";
const iconOK=s=>typeof s==="string"&&Object.hasOwn(art,s);
function sprite(id){
 const [,tone,rows]=art[iconOK(id)?id:"star"];
 const node=document.createElementNS(spriteNS,"svg");
 for(const [k,v] of Object.entries({viewBox:"0 0 7 7",class:"pixel","aria-hidden":"true","shape-rendering":"crispEdges"}))node.setAttribute(k,v);
 rows.forEach((row,y)=>[...row].forEach((p,x)=>{
   if(!"kyw".includes(p))return;
   const rect=document.createElementNS(spriteNS,"rect");
   for(const [k,v] of Object.entries({x,y,width:1,height:1,fill:p==="k"?"#312441":p==="w"?"#fff0d3":palettes[tone]}))rect.setAttribute(k,v);
   node.append(rect);
 }));
 return node;
}
const iconRules=[
 [/oil|engine|mile|car\b|tire|vehicle/iu,["oil","drop","car"]],
 [/sheet|linen|laundr|fold|bed/iu,["bed","linen","bubbles"]],
 [/dish|clean|shower|vacuum|wash|mop/iu,["plate","washer","bubbles"]],
 [/work.?out|lift|gym|walk|run|cardio|fitness|exercise|stretch|sport|hike|yoga|bike/iu,["weight","shoe","bolt"]],
 [/book|read|journal|write|study|class|learn/iu,["book","mug","spark"]],
 [/water|garden|plant|nature|outside/iu,["leaf","bloom","drop"]],
 [/dog|cat|pet|feed/iu,["pet","heart","bowl"].map(x=>x==="bowl"?"plate":x)],
 [/cook|meal|bake|food|coffee|tea|breakfast|dinner/iu,["pan","plate","mug"]],
 [/shopping|grocer|errand|pick up/iu,["bag","car","check"]],
 [/sleep|rest|meditat|wind down/iu,["moon","clock","heart"]]
];
function suggestIcons(name){
 const match=iconRules.find(([rule])=>rule.test(name));
 if(match)return match[1];
 const pool=["star","bloom","badge","check","heart","spark","clock","bolt"];
 const index=[...name.toLowerCase()].reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,0)%pool.length;
 return [pool[index],pool[(index+3)%pool.length],pool[(index+6)%pool.length]];
}
