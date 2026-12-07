"use strict";
function calendarWindow(view,d,yearWindow){
 if(view==="year")return yearWindow;
 if(view==="week"){const start=plus(d,-d.getDay());return [start,plus(start,6)];}
 return [new Date(d.getFullYear(),d.getMonth(),1,12),new Date(d.getFullYear(),d.getMonth()+1,0,12)];
}
function detailDate(d,view,direction){
 if(view==="week")return plus(d,7*direction);
 const y=d.getFullYear(),m=d.getMonth()+direction;
 const last=new Date(y,m+1,0,12).getDate();return new Date(y,m,Math.min(d.getDate(),last),12);
}
function groupCalendarEntries(items,labels){
 const grouped=new Map();
 for(const item of items){
  const who=personOf(item),mode=item.mode||"", id=item.activity+"|"+who+"|"+mode;
  if(!grouped.has(id))grouped.set(id,{activity:labels.get(item.activity),who,mode,n:0});
  grouped.get(id).n++;
 }
 return [...grouped.values()];
}
function calendarEntryPill(log,detailed){
 const pill=el("span",null,"cal-entry "+log.who);
 const name=log.activity?.name||"Activity", mode=Object.hasOwn(encounters,log.mode)?" · "+encounters[log.mode]:"";
 pill.title=name+mode+" · "+profiles[log.who].name+(log.n>1?" ×"+log.n:"");
 pill.append(entrySprite(log.activity));
 if(detailed){
  const text=el("span",name+mode+(log.n>1?" ×"+log.n:""),"cal-entry-name");
  text.append(el("small",profiles[log.who].name));pill.append(text);
 }
 return pill;
}
function renderCalendarDetail({chart,view,start,end,today,selected,shown,labels,dayLevel}){
 const month=view==="month",calendarStart=month?plus(start,-start.getDay()):start;
 const last=month?plus(end,6-end.getDay()):end;
 if(month){
  for(let i=0;i<7;i++){
   const x=el("span",human(plus(calendarStart,i),{weekday:"short"}),"cal-day-of-week");
   x.setAttribute("aria-hidden","true");chart.append(x);
  }
 }
 for(let d=calendarStart;d<=last;d=plus(d,1)){
  const date=fmt(d), outside=d<start||d>end, future=date>today;
  if(month&&outside){const pad=el("span",null,"cal-pad");pad.setAttribute("aria-hidden","true");chart.append(pad);continue;}
  const items=shown.get(date)||[], logs=groupCalendarEntries(items,labels);
  const tile=future?el("span",null,"cal-day cal-future"):button(null,"cal-day",()=>selectDate(date,true));
  tile.classList.add("cal-lv"+dayLevel(items));
  const head=el("span",null,"cal-date");
  if(!month)head.append(el("strong",human(d,{weekday:"short"}),"cal-day-name"));
  head.append(el("span",month?String(d.getDate()):human(d,{month:"short",day:"numeric"}),"cal-day-number"));
  if(date===today){head.classList.add("is-today");head.append(el("i",null,"cal-today-dot"));}
  tile.append(head);
  if(!future){
   tile.dataset.date=date;
   tile.setAttribute("aria-pressed",String(date===selected));
   tile.setAttribute("aria-label",human(d)+": "+(items.length?items.length+(items.length===1?" entry":" entries")+"; "+logs.map(log=>[(log.activity?.name||"Activity"),Object.hasOwn(encounters,log.mode)?encounters[log.mode]:"",profiles[log.who].name].filter(Boolean).join(", ")).join("; "):"no entries"));
   tile.tabIndex=date===selected?0:-1;
   tile.onkeydown=e=>{
    const moves={ArrowRight:1,ArrowLeft:-1,ArrowDown:7,ArrowUp:-7};
    if(e.key in moves){e.preventDefault();selectDate(fmt(plus(parse(date),moves[e.key])),true);}
   };
  }else tile.setAttribute("aria-hidden","true");
  const bin=el("span",null,"cal-day-entries");
  for(const log of month?logs.slice(0,3):logs)bin.append(calendarEntryPill(log,!month));
  if(month&&logs.length>3)bin.append(el("span","+"+(logs.length-3),"cal-overflow"));
  if(!month&&!logs.length&&!future)bin.append(el("small","No entries","cal-empty"));
  tile.append(bin);chart.append(tile);
 }
}
