"use strict";
const profiles={me:{name:"Me",art:"warden"},companion:{name:"Companion",art:"ranger"}};
const inventory=[
 ["restaurant","Restaurant","restaurant-cloche","Personal"],["fasted","Fasted","fasted-hourglass","Personal"],
 ["cleaned-counters","Cleaned Counters","counter-sponge","Home"],
 ["made-bed","Made Bed","made-bed","Home"],
 ["focus-arms","Arms","focus-arms","Body focus"],["focus-chest","Chest","focus-chest","Body focus"],
 ["focus-back","Back","focus-back","Body focus"],["focus-legs","Legs","focus-legs","Body focus"],
 ["focus-flexibility","Flexibility","focus-flexibility","Body focus"],["focus-mobility","Mobility","focus-mobility","Body focus"],
 ["focus-endurance","Endurance","focus-endurance","Body focus"],
 ["gas","Gas", "gas","Errands"],["floss","Floss","floss","Personal"],["haircut","Haircut","scissors","Personal"],
 ["reading","Read for Fun","book","Personal"],["my-site","Build Website","site","Work"],
 ["live","Trade Live","market","Work"],["trade-code","Trading Code","quant","Work"],
 ["swim","Swim","goggles","Movement"],
 ["run","Run","shoe","Movement"],["lift","Lift Weights","weight","Movement"],
 ["yoga","Yoga","mat","Movement"],["hike","Hike","mountain","Movement"],
 ["dance","Dance","music","Movement"],["steam","Steam Floors","mop","Home"],
 ["bathroom","Clean Bathroom","spray","Home"],["costco","Costco Run","crate","Errands"],
 ["grocery","Groceries","basket","Errands"],["games","Video Games","pad","Personal"],
 ["hand-dishes","Hand Wash Dishes","plate","Home"],["trash","Take Out Trash","bin","Home"],
 ["bills","Pay Bills","coins","Errands"],["servers","Organize Servers","server","Work"]
].map(([id,name,icon,group])=>({id:"stock-"+id,name,icon,group}));
const originals=[
 {id:"starter-0",name:"Oil Change",icon:"oil",group:"Errands"},{id:"starter-1",name:"Wash Sheets",icon:"bed",group:"Home"},
 {id:"starter-2",name:"Run Dishwasher",icon:"washer",group:"Home"},{id:"starter-3",name:"HIIT",icon:"bolt",group:"Movement"}
];
const categoryOrder=["Home","Work","Movement","Body focus","Errands","Personal","Mood"];
const moodItems=["Happy","Productive","Mad","Tired","Sad","Jovial","Melancholy"].map(name=>({id:"mood-"+name.toLowerCase(),name,icon:"mood-"+name.toLowerCase(),group:"Mood"}));
const stock=[...originals,...inventory,...moodItems];
const groupOf=a=>categoryOrder.includes(a?.group)?a.group:"Personal";
const tones={
 ice:["#2b5676","#4f91b7","#82c8e0","#cef4ed"], teal:["#245859","#358689","#64bbaa","#c7e9bc"],
 ember:["#713f37","#ad633c","#e39b4f","#ffe0a2"], brass:["#665333","#9f7a47","#d1ac65","#f9df9f"],
 violet:["#49456d","#706398","#a699ce","#e5d9ed"], moss:["#375743","#628051","#9fb97a","#e4e9ad"],
 steel:["#3b485d","#61748b","#9fb3bf","#e5ebdc"], ruby:["#643846","#9c5165","#de8990","#ffd2b4"],
 ink:["#17212d","#26364a","#405568","#a9bece"]
};
const modern={
 "restaurant-cloche":["Restaurant cloche","brass","p:1,17 3,17 4,13 7,9 10,8 10,6 14,6 14,8 17,9 20,13 21,17 23,17 23,21 1,21;r:11,6,2,2,3;p:5,16 6,13 9,10 15,10 18,13 19,16,2;p:7,14 9,11 13,11 13,12 10,12 8,14,3;r:3,18,18,2,3;r:6,20,12,1,1;r:19,5,1,5,3;r:17,7,5,1,3"],
 "fasted-hourglass":["Fasting hourglass","ice","p:5,2 19,2 21,4 20,6 18,6 17,9 14,12 17,15 18,18 20,18 21,20 19,22 5,22 3,20 4,18 6,18 7,15 10,12 7,9 6,6 4,6 3,4;r:5,3,14,2,2;p:7,6 17,6 16,9 12,12 8,9,1;p:8,8 16,8 14,10 12,11 10,10,3;r:11,12,2,4,3;p:7,18 9,15 11,14 11,16 13,16 13,14 15,15 17,18,1;p:9,18 11,16 13,16 15,18,3;r:5,19,14,2,2;r:8,4,8,1,3"],
 "counter-sponge":["Clean countertop and sponge","teal","p:1,13 23,13 23,17 21,18 21,22 3,22 3,18 1,17;r:2,14,20,3,3;r:4,18,16,3,1;r:5,19,14,1,2;p:5,11 8,7 15,7 18,10 17,13 5,13;p:6,11 8,8 15,8 17,10 16,11,3;r:6,11,10,1,2;r:9,9,1,1,1;r:13,9,1,1,1;r:20,3,1,5,3;r:18,5,5,1,3;r:4,4,1,3,2;r:3,5,3,1,2"],

 "made-bed":["Neatly made bed","teal","p:2,3 22,3 22,9 23,13 23,21 19,21 19,19 5,19 5,21 1,21 1,13 2,9;r:3,4,18,6,1;r:4,5,16,1,2;r:4,7,7,4,3;r:13,7,7,4,3;r:2,11,20,7,2;r:2,11,20,2,3;r:5,14,14,1,1;r:3,17,18,1,1;r:16,2,1,5,3;r:14,4,5,1,3"],
 "focus-arms":["Flexed bicep","ember","p:1,13 3,10 7,8 11,8 14,10 15,13 17,10 17,7 14,7 12,5 13,2 19,2 22,5 23,10 23,16 21,20 17,22 7,22 3,20 1,17;p:3,14 5,11 8,10 11,10 13,12 13,15 16,16 19,12 19,6 16,6 14,5 15,4 19,4 20,6 21,10 21,16 19,19 16,20 7,20 4,18,2;p:4,14 7,11 10,11 12,13 11,15 7,15 5,17,3;p:5,18 9,18 13,17 16,18 20,16 19,19 16,20 7,20,1;r:15,4,3,1,3;r:20,8,1,4,3"],
 "focus-chest":["Chest","ruby","p:3,5 8,4 10,6 14,6 16,4 21,5 24,9 22,15 19,15 18,21 6,21 5,15 2,15 0,9;p:4,7 8,6 11,8 11,13 6,13 3,11,2;p:20,7 16,6 13,8 13,13 18,13 21,11,2;r:5,8,5,1,3;r:14,8,5,1,3;r:8,15,8,4,1;r:11,13,2,7,0"],
 "focus-back":["Back","ice","p:2,6 8,3 10,5 14,5 16,3 22,6 24,11 21,15 19,14 17,21 7,21 5,14 3,15 0,11;p:4,7 8,5 11,8 11,19 8,19 7,13 3,11,2;p:20,7 16,5 13,8 13,19 16,19 17,13 21,11,2;r:11,7,2,12,1;r:11,9,2,1,3;r:11,13,2,1,3;r:11,17,2,1,3"],
 "focus-legs":["Legs","moss","p:5,2 19,2 21,8 18,14 18,20 22,21 22,23 14,23 12,13 10,23 2,23 2,21 6,20 6,14 3,8;p:6,4 11,4 10,11 8,18 7,15 5,8,2;p:13,4 18,4 19,8 17,15 16,18 14,11,2;r:6,5,3,2,3;r:15,5,3,2,3;r:3,21,6,1,1;r:15,21,6,1,1"],
 "focus-flexibility":["Downward dog pose","violet","r:1,22,22,1,1;p:1,19 3,17 6,11 8,6 10,4 13,5 16,8 18,11 20,13 22,18 24,19 24,22 19,22 18,19 16,17 14,18 12,17 12,15 13,13 10,10 8,14 6,18 5,21 1,22 0,21;p:2,19 4,17 7,11 9,6 11,6 10,10 8,14 6,18 5,20 2,21,1;p:9,6 11,5 14,7 17,10 18,12 15,13 13,12 11,10 9,9,2;p:9,6 11,5 14,7 15,9 12,8 10,7,3;p:17,12 19,13 21,17 22,19 23,20 21,21 19,18 17,15 16,14,3;p:13,14 15,13 17,14 17,16 15,17 13,16,2;r:14,14,2,1,1;r:13,16,2,1,3"],
 "focus-mobility":["Joint rotation","teal","p:1,10 2,6 6,2 15,2 18,4 21,1 23,2 23,11 14,11 13,9 15,7 12,6 7,7 5,11 6,14 9,16 14,16 18,13 21,14 21,17 17,21 9,22 4,19 2,16;p:4,9 7,5 14,4 18,6 21,4 21,9 16,9 18,8 13,5 8,6 5,10 5,15 9,18 15,18 19,15 19,17 16,20 9,20 5,17 3,13,2;r:10,10,4,4,3"],
 "focus-endurance":["Endurance heart","ruby","p:1,6 4,3 9,3 12,6 15,3 20,3 23,6 23,12 21,16 12,23 3,16 1,12;p:3,7 5,5 8,5 12,9 16,5 19,5 21,7 21,12 19,15 12,21 5,15 3,12,2;p:4,11 7,11 9,7 11,7 13,15 15,11 20,11 20,13 16,13 14,17 12,17 10,10 9,13 4,13,3"],

 scissors:["Scissors","steel","p:2,3 6,3 9,5 9,8 15,12 22,5 23,6 21,12 17,15 22,20 22,22 20,22 13,17 9,19 9,22 6,24 2,23 0,20 1,17 4,16 7,16 10,14 7,10 3,10 0,8 0,5;p:7,7 14,12 21,6 19,11 15,15 21,21 20,21 12,15 7,10,2;r:12,13,2,2,3;r:2,5,5,3,1;r:3,6,3,2,3;r:2,18,5,4,1;r:3,19,3,2,3"],

 radio:["Phone","ice","r:6,2,12,20,0;r:7,3,10,18,2;r:8,5,8,13,1;r:9,6,6,11,3;r:10,19,4,1,0;r:10,4,4,1,0"],
 edit:["Pencil","brass","p:3,16 15,4 18,3 22,7 21,10 8,22 2,23;p:5,16 15,6 19,10 8,20,2;p:4,18 7,21 3,22,3;p:16,5 18,4 21,7 20,9,1"],

 gas:["Fuel pump","ember","p:4,3 5,2 13,2 14,3 14,5 17,5 21,9 21,17 19,20 16,20 14,18 14,21 3,21 3,19 4,19;r:5,4,8,15,2;r:5,15,8,4,1;r:6,5,6,6,3;r:7,6,4,3,1;r:6,12,5,1,3;r:14,7,3,2,2;r:18,9,2,8,1;r:16,17,3,2,2;r:3,20,12,1,3"],
 floss:["Floss tin","ice","p:5,7 9,4 17,4 21,8 21,18 18,21 6,21 3,18 3,10;r:5,9,14,10,2;r:6,8,12,3,3;r:6,14,12,4,1;r:8,12,8,2,0;r:11,4,3,4,3;r:14,2,5,1,3;r:18,1,3,1,3;r:20,2,1,3,3"],
 book:["Open book","brass","p:2,5 9,4 12,6 15,4 22,5 23,18 14,19 12,22 9,19 1,18;p:3,6 9,6 11,8 11,18 8,16 3,16,3;p:13,8 16,6 21,6 21,16 16,16 13,18,2;r:5,9,4,1,0;r:5,12,4,1,1;r:5,14,4,1,1;r:15,9,4,1,0;r:15,12,4,1,1;r:15,14,3,1,1;r:12,14,1,6,1"],
 site:["Website window","teal","r:1,3,22,18,0;r:2,4,20,15,2;r:3,7,18,11,0;r:4,8,10,9,1;r:5,9,8,1,3;r:5,12,6,1,3;r:15,8,5,9,2;r:16,10,3,3,3;r:19,5,2,1,3;r:3,5,2,1,3"],
 market:["Candlestick chart","moss","r:1,3,22,18,0;r:2,4,20,15,1;r:3,5,18,13,0;r:5,11,1,7,3;r:4,13,3,3,2;r:9,8,1,8,3;r:8,10,3,4,2;r:13,10,1,6,3;r:12,12,3,2,1;r:17,6,1,7,3;r:16,8,3,3,2;r:3,19,18,1,2"],
 quant:["Trading code","violet","r:1,3,22,18,0;r:2,4,20,15,1;r:3,6,18,12,0;r:4,8,4,1,3;r:6,9,1,4,3;r:4,13,4,1,3;p:10,15 13,11 15,12 19,8 20,9 15,15 13,14 11,16,2;r:13,5,6,1,2"],
 code:["Code terminal","ice","r:2,3,20,16,0;r:3,4,18,13,1;r:4,6,16,10,0;r:9,19,6,2,1;r:6,21,12,1,2;p:6,8 9,11 6,14 5,13 7,11 5,9,3;r:10,13,6,1,2;r:18,5,1,1,3"],
 goggles:["Swim goggles","ice","p:1,10 4,8 9,8 11,10 13,10 15,8 20,8 23,10 22,16 20,18 15,18 13,15 11,15 9,18 4,18 2,16;r:4,10,5,6,1;r:15,10,5,6,1;r:5,10,3,2,3;r:16,10,3,2,3;r:11,11,2,2,2;r:8,5,9,1,2;r:4,6,6,1,1;r:17,6,3,1,2"],
 shoe:["Running shoe","ember","p:3,4 8,3 11,7 13,11 20,13 23,16 23,20 1,20 1,14 3,13;p:4,5 8,5 12,13 19,14 21,16 21,17 3,17 3,14 5,12,2;r:2,18,20,1,3;r:6,7,4,1,3;r:8,9,3,1,3;r:9,11,4,1,3;r:3,15,4,2,1;r:17,16,4,1,1"],
 weight:["Iron dumbbell","steel","p:1,11 3,9 7,9 7,7 11,7 11,9 13,9 13,4 16,2 20,2 22,4 22,9 20,12 17,12 17,15 15,17 11,17 11,20 8,22 4,22 1,19;r:3,12,5,7,1;r:4,11,3,3,3;r:8,10,3,6,2;p:10,12 15,7 17,9 12,14,2;r:15,4,5,6,1;r:16,4,3,2,3;r:19,6,2,3,2"],
 mat:["Rolled yoga mat","violet","p:2,11 15,4 20,5 23,8 23,13 21,16 9,21 5,21 2,18;p:4,11 16,6 19,7 19,9 8,15 5,15,2;p:8,16 20,10 21,12 19,14 8,19,1;r:4,14,4,5,2;r:5,15,2,2,3;r:20,7,1,4,3"],
 mountain:["Mountain trail","moss","p:0,20 8,7 11,11 16,3 24,20;p:2,19 8,9 11,13 16,5 22,19,1;p:12,11 16,5 20,12 17,10 15,13,3;p:3,19 8,11 10,14 9,16 8,15 6,19,2;r:13,15,2,1,3;r:11,17,3,1,3;r:12,19,5,1,3"],
 music:["Dance notes","ruby","p:7,5 19,2 21,3 21,15 19,18 14,19 12,17 13,14 18,13 18,7 10,9 10,19 8,22 3,22 1,20 2,17 7,16;p:8,6 19,4 19,6 8,9,2;r:8,9,1,8,1;r:19,6,1,8,2;r:3,18,5,2,2;r:14,15,5,2,3;r:4,18,2,1,3"],
 mop:["Steam mop","ice","p:4,17 9,15 13,4 16,1 19,2 18,5 15,6 12,16 19,18 21,20 20,22 3,22 2,20;p:10,16 14,5 16,4 13,16,2;r:4,19,15,2,2;r:5,19,13,1,3;r:4,9,1,4,2;r:6,6,1,4,3;r:18,10,1,4,3;r:20,8,1,4,2"],
 spray:["Cleaning spray","teal","p:8,3 18,3 20,5 20,8 14,8 14,11 18,14 18,21 16,23 6,23 4,21 4,14 8,10;r:8,4,10,3,2;r:9,6,4,7,1;r:5,14,11,7,2;r:6,15,9,4,3;r:7,15,5,3,1;r:20,5,2,1,3;r:21,8,2,1,2;r:21,2,2,1,2"],
 crate:["Warehouse crate","brass","p:1,8 7,3 19,3 23,8 23,20 20,22 3,22 1,20;p:2,9 8,5 19,5 22,9,3;r:2,10,20,10,2;r:3,12,18,1,0;r:3,17,18,1,0;r:4,10,2,10,1;r:18,10,2,10,1;r:8,14,8,2,3"],
 basket:["Groceries","moss","p:1,11 4,10 4,7 7,4 10,5 12,2 16,3 18,6 20,5 22,8 22,12 21,20 19,22 5,22 3,20;p:5,10 5,7 7,6 9,9 12,5 16,5 17,9 20,7 21,10,2;r:2,12,20,2,3;r:4,14,16,6,1;r:6,15,2,4,2;r:11,15,2,4,2;r:16,15,2,4,2"],
 pad:["Game controller","violet","p:4,7 9,6 15,6 20,7 23,12 23,18 20,20 17,19 15,16 9,16 7,19 4,20 1,18 1,12;p:5,8 9,8 15,8 19,8 21,12 21,17 20,18 16,14 8,14 4,18 3,17 3,12,2;r:6,9,2,6,0;r:4,11,6,2,0;r:17,9,2,2,3;r:19,11,2,2,1;r:15,11,2,2,3;r:17,13,2,2,1;r:11,11,2,1,1"],
 plate:["Hand-washed plate","ice","p:5,4 8,2 16,2 20,5 22,9 22,15 19,19 15,22 8,22 4,19 2,15 2,9;p:7,5 16,4 19,7 20,13 17,18 13,20 8,19 5,16 4,10,2;p:8,7 15,6 18,9 18,14 15,17 9,17 6,14 6,10,3;r:9,9,6,1,1;r:8,10,1,4,1;r:19,3,3,1,3;r:20,2,1,3,3"],
 bin:["Trash bin","steel","p:8,4 8,2 16,2 16,4 20,5 22,7 22,10 20,10 19,21 17,23 7,23 5,21 4,10 2,10 2,7 4,5;r:4,6,16,2,3;r:6,10,12,11,1;r:7,11,3,8,2;r:11,11,2,8,2;r:15,11,2,8,0;r:9,3,6,1,2;r:7,21,10,1,2"],
 coins:["Bills and coin","brass","p:3,3 17,3 19,5 19,12 22,14 23,18 21,22 15,23 11,21 3,21 1,19 1,5;r:3,5,14,13,3;r:5,7,9,1,0;r:5,10,8,1,1;r:5,13,5,1,1;p:13,13 18,12 21,14 22,18 20,21 15,22 12,19 12,16,1;p:15,14 19,14 20,16 20,19 17,20 14,19 14,16,2;r:16,15,2,4,3"],
 server:["Server towers","teal","r:3,2,18,20,0;r:4,3,16,18,1;r:5,5,14,3,0;r:5,10,14,3,0;r:5,15,14,3,0;r:6,6,2,1,3;r:6,11,2,1,3;r:6,16,2,1,3;r:11,6,6,1,2;r:11,11,6,1,2;r:11,16,6,1,2;r:5,20,14,1,2"],
 oil:["Oil can","ember","p:2,10 5,7 9,7 9,3 13,3 14,7 16,8 18,7 22,6 23,9 18,12 18,18 15,21 5,21 2,18;p:4,11 7,9 12,9 15,11 15,18 5,19 4,17,2;r:6,11,5,2,3;r:6,17,8,1,1;r:11,4,2,3,2;r:17,9,4,1,3"],
 bed:["Made bed","violet","p:2,4 6,4 6,8 16,8 22,13 22,21 19,21 19,19 5,19 5,21 2,21;r:4,6,1,10,1;p:6,9 16,9 20,13 6,13,3;r:6,14,14,3,2;r:8,15,11,1,3;r:4,18,17,1,1"],
 washer:["Dishwasher","steel","r:3,2,18,21,0;r:4,3,16,18,1;r:5,5,14,3,2;r:6,6,2,1,3;r:9,6,1,1,3;r:6,10,12,9,0;r:7,11,10,7,2;r:8,12,2,5,3;r:12,12,2,5,3;r:15,12,1,5,3"],
 bolt:["Energy bolt","brass","p:14,1 6,10 5,14 10,14 8,23 18,12 19,8 14,8;p:13,4 7,12 12,12 11,19 17,10 12,10,2;p:13,4 8,10 12,10 12,8,3"],
 warden:["My avatar","ice","p:3,23 3,19 6,16 7,13 5,10 5,6 8,3 9,1 13,1 14,3 18,4 20,8 18,12 18,15 21,18 22,23;p:5,22 6,18 10,16 14,16 18,17 20,20 20,22,1;p:7,8 9,4 15,4 18,8 17,11 15,12 15,15 10,15 10,12 8,11,2;p:8,7 10,5 14,5 16,7 15,8 10,8,3;r:10,9,2,2,0;r:14,9,2,2,0;r:11,12,4,2,3;r:9,17,1,5,3;r:16,17,1,5,2;r:12,18,2,3,3"],
 ranger:["Companion's avatar","ember","p:2,23 3,18 6,15 4,12 4,8 6,5 8,3 11,2 13,2 17,4 20,8 21,12 18,15 21,18 22,23;p:4,22 5,19 8,16 16,16 20,19 20,22,1;p:6,11 7,7 10,4 14,4 17,7 19,11 16,10 13,7 10,8 8,11,2;p:9,10 13,9 16,11 16,14 14,16 10,15 8,13,3;r:10,11,1,2,0;r:14,11,1,2,0;r:10,18,5,1,3;r:11,19,3,2,2;r:6,19,1,3,2"]
};
const portraitBase="p:7,2 17,2 17,3 20,3 20,5 22,5 22,8 23,8 23,16 22,16 22,19 20,19 20,21 17,21 17,22 7,22 7,21 4,21 4,19 2,19 2,16 1,16 1,8 2,8 2,5 4,5 4,3 7,3;p:7,4 17,4 17,5 20,5 20,8 21,8 21,16 20,16 20,18 18,18 18,20 6,20 6,18 4,18 4,16 3,16 3,8 4,8 4,6 6,6 6,5 7,5,2;r:7,5,9,1,3;r:6,6,2,1,3;r:7,19,10,1,1;r:19,11,1,5,1;";
const faces={
 Happy:["brass","r:7,9,2,2,0;r:15,9,2,2,0;r:7,13,2,2,0;r:15,13,2,2,0;r:9,15,6,2,0;r:5,12,2,1,3;r:17,12,2,1,3"],
 Productive:["moss","r:6,8,5,1,0;r:13,8,5,1,0;r:8,10,2,2,0;r:14,10,2,2,0;r:9,15,5,1,0;r:15,14,2,1,0;r:17,2,2,6,3;r:15,4,6,2,3"],
 Mad:["ruby","p:5,7 10,9 10,11 5,9,0;p:14,9 19,7 19,9 14,11,0;r:8,11,2,1,0;r:14,11,2,1,0;r:9,14,6,2,0;r:7,16,2,1,0;r:15,16,2,1,0"],
 Tired:["violet","r:5,10,5,2,0;r:14,10,5,2,0;r:9,14,5,1,0;r:7,12,3,1,1;r:14,12,3,1,1;r:17,2,5,1,3;r:19,3,2,1,3;r:18,4,4,1,3"],
 Sad:["ice","r:7,9,2,2,0;r:15,9,2,2,0;r:9,14,6,1,0;r:7,15,2,2,0;r:15,15,2,2,0;r:17,11,2,4,3;r:18,14,2,2,3"],
 Jovial:["ember","r:6,10,2,2,0;r:8,8,2,2,0;r:14,8,2,2,0;r:16,10,2,2,0;p:7,13 17,13 17,15 15,15 15,18 9,18 9,15 7,15,0;r:8,13,8,1,3;r:10,16,4,1,1"],
 Melancholy:["steel","r:6,9,2,1,0;r:8,8,2,1,0;r:14,8,2,1,0;r:16,9,2,1,0;r:7,11,2,2,0;r:15,11,2,2,0;r:9,16,6,1,0;r:5,13,2,1,1;r:17,13,2,1,1"]
};
for(const [name,[tone,pixels]] of Object.entries(faces))modern["mood-"+name.toLowerCase()]=[name,tone,portraitBase+pixels];
function sprite24(id){
 const entry=modern[id];
 if(!entry)return sprite(id);
 const [,palette,grid]=entry, colors=tones[palette];
 const svg=document.createElementNS(spriteNS,"svg");
 for(const [k,v] of Object.entries({viewBox:"0 0 24 24",class:"pixel pixel24","aria-hidden":"true","shape-rendering":"crispEdges"}))svg.setAttribute(k,v);
 for(const rule of grid.split(";")){
  const [kind,coords]=rule.split(":");let values=kind==="r"?coords.split(","):coords.split(" ");
  const tail=values.at(-1).split(",");
  const shade=kind==="r"?(values.length===5?Number(values.pop()):-1):(tail.length===3?Number(tail.pop()):-1);
  if(kind!=="r")values[values.length-1]=tail.join(",");
  const node=document.createElementNS(spriteNS,kind==="r"?"rect":"polygon");
  if(kind==="r")["x","y","width","height"].forEach((k,i)=>node.setAttribute(k,values[i]));
  else node.setAttribute("points",values.join(" "));
  node.setAttribute("fill",colors[shade]||"#101822");svg.append(node);
 }
 return svg;
}
const validIcon=id=>typeof id==="string"&&(Object.hasOwn(modern,id)||iconOK(id));
const iconTitle=id=>(modern[id]||art[id])?.[0]||"Pixel emblem";
const jrSuggestions=[
 [/gas|fuel|petrol/iu,["gas","car","oil"]],[/floss|teeth|brush/iu,["floss","spray","spark"]],
 [/trash|recycl/iu,["bin","crate","bag"]],[/server|computer|network/iu,["server","code","site"]],
 [/trad|market|chart/iu,["market","quant","coins"]],[/code|program|websit/iu,["code","site","server"]],
 [/swim|pool/iu,["goggles","drop","bolt"]],[/yoga|stretch/iu,["mat","moon","bolt"]],
 [/hik|camp/iu,["mountain","shoe","leaf"]],[/danc|music/iu,["music","shoe","bolt"]],
 [/steam|floor|mop/iu,["mop","spray","bubbles"]],[/shop|groc|costco/iu,["basket","crate","bag"]],
 [/game|playstation|xbox/iu,["pad","bolt","badge"]],[/pay|bill|bank/iu,["coins","crate","clock"]],
];
function inventorySuggestions(name){
 const options=jrSuggestions.find(([matcher])=>matcher.test(name))?.[1]||suggestIcons(name);
 return [...new Set(options)];
}
