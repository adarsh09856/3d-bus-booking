const $=id=>document.getElementById(id),panel=$('panel')

const colors=['Midnight','Garnet','Jade'],upper=Array.from({length:8},(_,i)=>'U'+(i+1)),lower=Array.from({length:27},(_,i)=>Math.floor(i/3)+1+'ABC'[i%3])
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
let day=today(),route=defaultRoute,choice=0,selected=[],blocked=new Set(),pending=false,revision=0
const state=window.sceneState={p:0,color:colors[0],yaw:0,pitch:0,orbit:0,deck:'upper',focus:null,overhead:false}
const key=()=>[route,day,state.color].join('/'),r=()=>routes[route],money=n=>'₹'+n.toLocaleString('en-IN'),fare=id=>schedule(route,choice).price+(id.startsWith('U')?600:0),total=()=>selected.reduce((n,id)=>n+fare(id),0)
const shortDate=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const booked=['U3','U6','2A','3C','7B','8A']
async function api(action,fields={}){
 if(document.querySelector('[name=aurel-server]')){
 const res=await fetch('/journeys',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,key:key(),...fields})})
 const data=await res.json();if(!res.ok)throw Error(data.error);return data}
 let list=JSON.parse(localStorage.aurelAtlasSeats||'[]'),taken=list.filter(x=>x.key===(fields.key||key())).map(x=>x.seat)
 if(action==='available')return taken
 if(action==='reserve'){
 if(fields.places.some(id=>taken.includes(id)))throw Error('A seat was just taken. Review availability.')
 list=[...fields.places.map((seat,i)=>({key:key(),seat,pickup:fields.pickup,dropoff:fields.dropoff,passenger:fields.names[i],id:crypto.randomUUID().slice(0,8).toUpperCase()})),...list]}
 if(action==='cancel')list=list.filter(x=>x.id!==fields.id)
 localStorage.aurelAtlasSeats=JSON.stringify(list);return list}
function notify(msg){$('notice').textContent=msg;setTimeout(()=>$('notice').textContent='',4000)}
function modal(html){if(state.swap){finishDrive();render()}panel.innerHTML='<button id=close aria-label="Close">×</button>'+html;$('close').onclick=()=>panel.close();if(!panel.open)panel.showModal()}
$('journey').onclick=()=>planner()
$('searchTrips').onclick=()=>planner()
$('compare').onclick=()=>planner(route,day,true)
async function availability(){
 const id=++revision;pending=true;blocked=new Set(booked);update()
 try{const rows=await api('available');if(id!==revision)return;rows.forEach(x=>blocked.add(x));pending=false;selected=selected.filter(x=>!blocked.has(x));update()}
 catch{notify('Availability unavailable. Reload to retry.')}}
function reset(){
 selected=[];state.location=outlook(route);state.color=colors[choice];document.body.dataset.color=state.color
 $('homeDock').style.setProperty('--index',choice)
 $('journey').title=r()[0]+' · '+shortDate(day)
 $('city').textContent=r()[0];$('dateLabel').textContent=shortDate(day);const t=schedule(route,choice);$('hours').textContent=t.depart+' → '+t.arrive;$('duration').textContent=r()[4];$('startPrice').textContent=money(t.price)
 $('series').textContent='0'+(choice+1)+'    /    03     ·     AUREL NIGHTLINES'
 $('title').textContent=state.color
 document.querySelectorAll('[data-coach]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.coach===state.color))
 go(0,true);availability()
 if(!reduce&&state.swap){
 const targets=[$('series'),$('title'),$('hours'),$('duration'),$('remaining'),$('startPrice')]
 targets.forEach((el,i)=>{el.getAnimations().forEach(x=>x.cancel());el.animate([{opacity:0,transform:'translateY(11px)',filter:'blur(3px)'},{opacity:1,transform:'translateY(0)',filter:'blur(0)'}],{duration:510,delay:50+i*44,easing:'cubic-bezier(.16,.85,.28,1)',fill:'backwards'})})
 }}
let swapFrame=0,queuedCoach=null
const switchDuration=1430
function finishDrive(){
 cancelAnimationFrame(swapFrame);swapFrame=0;queuedCoach=null
 state.swap=null;document.body.removeAttribute('data-drive')
}
function selectCoach(next,direction){
 if(state.swap){
 queuedCoach=next===choice?null:[next,direction]
 return
 }
 if(next===choice)return
 const from=colors[choice]
 choice=next
 if(reduce||state.p>.42||!document.body.classList.contains('ready')){
 reset();return
 }
 const sign=direction||1
 state.swap={t:0,from,sign,startOrbit:state.orbit,startPitch:state.pitch}
 document.body.dataset.drive=sign===1?'forward':'reverse'
 reset()
 const began=performance.now()
 function track(now){
 if(!state.swap)return
 const t=Math.max(0,Math.min(1,(now-began)/switchDuration))
 if(t===1){
 const request=queuedCoach
 finishDrive();render()
 if(request)selectCoach(...request)
 return
 }
 state.swap.t=t
 render();swapFrame=requestAnimationFrame(track)
 }
 swapFrame=requestAnimationFrame(track)
}
function cycle(sign){
 const start=queuedCoach?.[0]??choice
 selectCoach((start+sign+colors.length)%colors.length,sign)
}
for(const b of document.querySelectorAll('[data-coach]'))b.onclick=()=>{
 const next=colors.indexOf(b.dataset.coach)
 selectCoach(next,next===((choice+1)%3)?1:-1)
}
$('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1)
addEventListener('keydown',e=>{
 if(panel.open||document.body.dataset.mode!=='home'||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();cycle(e.key==='ArrowRight'?1:-1)}
})


const limit=()=>document.documentElement.scrollHeight-innerHeight
let lastMode='',target=0,raf=0,transition=0
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function render(){
 const p=state.p
 if(!state.focus){state.overhead=p>=16.95;if(!state.overhead)state.deck=p>=11.08?'lower':'upper'}
 const mode=state.focus?'seat':p<.42?'home':p<5.46?'door':state.overhead?'map':'walk'
 if(mode+state.deck!==lastMode){
 lastMode=mode+state.deck;document.body.dataset.mode=mode
 $('outside').hidden=mode!=='home';$('inside').hidden=mode==='home'||mode==='door'
 $('selection').hidden=!!state.focus;$('ticket').hidden=!state.focus
 $('hint').textContent=({home:'Scroll to board · Drag to rotate',door:'Scroll to enter the cabin',walk:'Pick a place · Drag to look around',seat:'Drag to look around your seat',map:'Select a seat on the coach'})[mode]
 update()}
 state.inMotion=!!(flight||raf||state.lift||drag||target!==state.p||(state.focus&&state.blend<1))
 window.showCoach?.(state)}
let lastFrame=0,velocity=0,flight=null
function animate(now){
 raf=0
 const dt=Math.min(.049,Math.max(.006,(now-lastFrame)/1000||.016));lastFrame=now
 if(flight){
 const u=Math.min(1,(now-flight.started)/flight.ms)
 state.p=flight.from+(target-flight.from)*u*u*(3-2*u)
 if(u>=1){flight=null;state.p=target}
 }else{
 // Critically damped response, independent of display refresh rate.
 const delta=state.p-target,k=12,decay=Math.exp(-k*dt),v=velocity+k*delta
 state.p=Math.min(17,Math.max(0,target+(delta+v*dt)*decay))
 velocity=(velocity-k*v*dt)*decay
 if(Math.abs(state.p-target)<.003&&Math.abs(velocity)<.04){state.p=target;velocity=0}
 }
 render();if(state.p!==target)raf=requestAnimationFrame(animate)}
function moveTo(p,immediate=false,ms=0){
 if(state.swap&&p!==0)finishDrive()
 state.lift=null
 flight=null
 target=Math.max(0,Math.min(17,p));transition++;state.blend=1;state.focus=null;state.yaw=state.pitch=state.orbit=0
 if(immediate||reduce){cancelAnimationFrame(raf);raf=0;velocity=0;state.p=target;render();return}
 if(ms){velocity=0;flight={from:state.p,started:performance.now(),ms}}
 if(!raf){lastFrame=performance.now();raf=requestAnimationFrame(animate)}}
function go(p,immediate=false,ms=0){
 state.overhead=p>=16.95;scrollTo(0,Math.round(p*limit()/17));moveTo(p,immediate,ms)}
history.scrollRestoration='manual'
addEventListener('scroll',()=>{if(panel.open)return;const pos=scrollY*17/limit();if(Math.abs(pos-target)>.004)moveTo(pos)},{passive:true})
$('home').onclick=()=>go(0,true);$('board').onclick=()=>go(6.2,false,3900);$('direct').onclick=()=>{state.deck='upper';go(17,true)}
$('walk').onclick=()=>go(state.deck==='upper'?6.15:13.2,true)
function liftToMap(){
 if(reduce||state.overhead||state.p<5.46){go(17,true);return}
 const start={...state}
 const focus=!!state.focus
 flight=null;velocity=0;target=17;transition++;cancelAnimationFrame(raf);raf=0
 scrollTo(0,limit())
 Object.assign(state,{lift:{start,t:0},p:17,overhead:true,focus:null,yaw:0,pitch:0,blend:1})
 const id=transition,begin=performance.now()
 function rise(now){
 if(id!==transition||!state.lift)return
 const t=Math.min(1,Math.max(0,(now-begin)/(focus?1620:1190)))
 if(t===1)state.lift=null
 else state.lift.t=t
 render()
 if(t<1)requestAnimationFrame(rise)
 }
 render();requestAnimationFrame(rise)
}
$('top').onclick=liftToMap
for(let d of ['upper','lower'])$(d).onclick=()=>{state.deck=d;go(state.overhead?17:d==='upper'?6.15:13.4,true)}
function inspect(id){
 if(pending||blocked.has(id))return
 if(!selected.includes(id))selected.push(id)
 const origin=state.p,via=!state.overhead&&!state.focus;const u=id[0]==='U',pos=u?[6.04,7.21,8.39,9.49][(Number(id.slice(1))-1)>>1]:[15.90,15.28,14.66,14.09,13.76,13.45,13.14,12.37,11.92][parseInt(id)-1]
 state.lift=null;flight=null;velocity=0;target=pos;scrollTo(0,Math.round(pos*limit()/17));cancelAnimationFrame(raf);raf=0
 Object.assign(state,{focus:id,deck:u?'upper':'lower',overhead:false,p:via&&!reduce?origin:pos,yaw:0,pitch:0,orbit:0,blend:reduce?1:0});lastMode='';render()
 const code=++transition,begin=performance.now()
 const travel=via?Math.min(1500,Math.abs(origin-pos)*480):0
 function approach(now){
 if(code!==transition)return
 const t=Math.max(0,now-begin)
 const u=travel?Math.min(1,t/travel):1,v=Math.min(1,Math.max(0,(t-travel)/880))
 state.p=origin+(pos-origin)*u*u*(3-2*u);state.blend=v*v*(3-2*v)
 render();if(v<1)requestAnimationFrame(approach)}

 if(!reduce)requestAnimationFrame(approach)}
function update(){
 const u=state.deck==='upper',list=u?upper:lower
 $('remaining').textContent=pending?'…':35-blocked.size+' / 35'
 for(let id of ['upper','lower','walk','top'])$(id).setAttribute('aria-pressed',id===state.deck||id===(state.overhead?'top':'walk'))
 $('deckTitle').textContent=(u?'Upper berths':'Recliners')+' · '+money(fare(list[0]))
 $('map').dataset.deck=state.deck;$('map').replaceChildren()
 const sorted=u?[6,4,2,0,7,5,3,1]:Array.from({length:27},(_,i)=>(8-i%9)*3+Math.floor(i/9))
 for(const i of sorted){let id=list[i];const b=document.createElement('button');b.textContent=id;b.disabled=pending||blocked.has(id);b.setAttribute('aria-pressed',selected.includes(id));b.onclick=()=>inspect(id);$('map').append(b)}
 $('count').textContent=selected.length>3?selected.length+' places':selected.join(', ')||'Choose your seat'
 $('amount').textContent=money(total());$('checkout').disabled=!selected.length||pending
 if(state.focus){
 $('classLabel').textContent=u?'Sleeper':'Recliner';$('origin').textContent=codeOf(r()[1]);$('dest').textContent=codeOf(r()[2]);$('place').textContent=state.focus
 $('ticketDate').textContent=shortDate(day)+' · '+schedule(route,choice).depart;$('ticketFare').textContent=money(fare(state.focus));$('bookNow').textContent='Book '+(selected.length>1?selected.length+' places':state.focus)+' · '+money(total())}
 if(!pending)window.refreshPins?.()}
window.drawPins=points=>{
 const box=$('pins');if(box.matches(':active'))return;box.replaceChildren()
 if(state.focus||state.lift||state.p<5.46||pending)return
 const placed=[];for(let pt of points){
 if(!pt.on||pt.x<2||pt.x>98||pt.y<(state.overhead?4:29)||pt.y>(state.overhead?96:78))continue
 if(!state.overhead&&placed.some(v=>Math.hypot((pt.x-v.x)*innerWidth/100,(pt.y-v.y)*$('stage').clientHeight/100)<51))continue
 placed.push(pt)
 const b=document.createElement('button');b.textContent=pt.id;b.style.left=pt.x+'%';b.style.top=pt.y+'%';b.disabled=blocked.has(pt.id)
 b.setAttribute('aria-label','Inspect '+pt.id);b.setAttribute('aria-pressed',selected.includes(pt.id));if(!state.overhead)b.className='floating';b.onclick=()=>inspect(pt.id);box.append(b)}}
$('more').onclick=liftToMap
$('back').onclick=()=>go(state.p,true)
$('remove').onclick=()=>{selected=selected.filter(x=>x!==state.focus);go(17,true)}
$('checkout').onclick=$('bookNow').onclick=checkout
function tickets(list,done=false){
 modal('<small>AUREL / DEMO</small><h2>'+(done?'Booking confirmed':'My trips')+'</h2>')
 if(!list.length){panel.append('No trips saved yet. ');const find=document.createElement('button');find.textContent='Find a bus';find.onclick=()=>planner();panel.append(find)}
 for(let x of list){const [idx,d,c]=x.key.split('/'),a=document.createElement('article'),t=schedule(idx,colors.indexOf(c)),trip=routes[idx]
 for(const [tag,str] of [['small','Ticket '+x.id],['h2',routes[idx][0]+'   /   '+x.seat],['strong',x.passenger],['p',cities[trip[1]][x.pickup||1]+' → '+cities[trip[2]][x.dropoff||1]],['p',d+' · '+t.depart+' → '+t.arrive+' · '+c+' · '+money(t.price+(x.seat[0]==='U'?600:0))]]){
 let el=document.createElement(tag);el.textContent=str;a.append(el)}
 const links=document.createElement('p');links.className='maplinks'
 for(const [label,code,stop] of [['Boarding map ↗',trip[1],x.pickup],['Drop-off map ↗',trip[2],x.dropoff]]){
 const l=document.createElement('a');l.target='_blank';l.rel='noopener';l.textContent=label;l.href=stationLink(code,stop);links.append(l,'　')}
 a.append(links)
 const b=document.createElement('button');b.textContent='Cancel ticket';b.onclick=async()=>{if(b.textContent==='Cancel ticket'){b.textContent='Confirm cancellation';return}
 try{tickets(await api('cancel',{id:x.id}));availability()}catch{b.textContent='Retry'}};a.append(b);panel.append(a)}
 if(list.length){const b=document.createElement('button');b.textContent='Print tickets';b.onclick=()=>print();panel.append(b)}}
$('trips').onclick=async()=>{try{tickets(await api('trips'))}catch{notify('Could not load tickets.')}}
let drag
$('stage').addEventListener('pointerdown',e=>{if(e.target.tagName!=='CANVAS'||state.overhead||state.swap)return;drag=[e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)})
$('stage').addEventListener('pointermove',e=>{if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(state.p<.5)state.orbit=Math.max(-.73,Math.min(.77,state.orbit-dx*.004))
 else state.yaw+=dx*.0055
 state.pitch=Math.max(-.68,Math.min(.57,state.pitch+dy*.004))
 drag=[e.clientX,e.clientY];render()})
for(let ev of ['pointerup','pointercancel'])addEventListener(ev,()=>{if(drag){drag=null;render()}})
addEventListener('resize',()=>{scrollTo(0,Math.round(target*limit()/17));render()})
reset()

if(location.hash==='#search')planner()
