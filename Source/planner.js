const services=[{time:1290,extra:0},{time:1170,extra:150},{time:1350,extra:290}]
const clock=n=>[Math.floor(n/60)%24,n%60].map(x=>('0'+x).slice(-2)).join(':')
function schedule(idx,c){
 const s=services[c],trip=routes[idx]
 const arrival=s.time+trip[6],offset=Math.floor(arrival/1440)
 return {depart:clock(s.time),arrive:clock(arrival)+(offset?' (+'+offset+')':''),price:trip[5]+s.extra}
}
let exploring=0
function planner(idx=route,date=day,results=false){
 modal(`<div class="planner"><small>Aurel　/　India</small><h2>Find your coach</h2>
 <form id=search><label>From<input id=fromCity placeholder="City or state" autocomplete=off required></label><button type=button id=reverse aria-label="Swap cities">⇄</button>
 <label>To<input id=toCity placeholder="City or state" autocomplete=off required></label><label>Travel date<input id=day type=date required></label><button id=find>Find buses　→</button></form>
 <div id=matches></div><p class=foot>Places from <a href="https://www.geonames.org/" target=_blank rel=noopener>GeoNames</a>. Stations from <a href="https://bharatlas.com/view/intercity_bus_stands" target=_blank rel=noopener>Bharatlas</a>, © <a href="https://www.openstreetmap.org/copyright" target=_blank rel=noopener>OpenStreetMap contributors</a> and KSRTC. Demo departures, fares and travel times. Scenery represents the destination region.</p></div>`)
 const from=$('fromCity'),to=$('toCity'),travel=$('day'),matches=$('matches')
 travel.min=today();travel.value=date<today()?today():date
 function browse(){
 exploring++
 const a=from.dataset.id
 if(!a)return
 const place=records.get(a)
 matches.innerHTML='<div class="row"><h3>Explore from '+cities[a][0]+'</h3><small>'+atlas.places.length.toLocaleString('en-IN')+' places</small></div><div class="suggest"></div>'
 const near=served.filter(p=>km(place,p)>70&&km(place,p)<510)
 const sample=[...new Set([...['metro','beach','plain','hills','city','ridge'].map(type=>near.find(p=>p[5]===type&&p[1].length<12)).filter(Boolean),...near])].slice(0,6)
 for(const dest of sample){
 const b=dest[0],i=a+'.'+b
 let row=document.createElement('button')
 row.innerHTML='<strong>'+dest[1]+'</strong><span>'+dest[2]+' · '+routes[i][7]+' km ↗</span>'
 row.dataset.view=dest[5];row.onclick=()=>{to.setPlace(b);$('search').requestSubmit()}
 matches.querySelector('.suggest').append(row)}
 }
 autocomplete(from,routes[idx][1],browse)
 autocomplete(to,routes[idx][2],browse)
 travel.onchange=browse
 $('reverse').onclick=()=>{let old=from.dataset.id;if(old&&to.dataset.id){from.setPlace(to.dataset.id);to.setPlace(old)}}
 $('search').onsubmit=e=>{
 e.preventDefault()
 for(const input of [from,to])if(!input.dataset.id){
 const k=matchesFor(input.value)[0];if(!k){input.focus();return}input.setPlace(k)}
 const a=from.dataset.id,b=to.dataset.id
 const i=a+'.'+b,dt=travel.value,revision=++exploring
 const fail=msg=>{matches.textContent=msg}
 if(a===b||routes[i][7]<15)return fail('Choose two different cities at least 15 km apart.')
 if(!records.get(a)[7].length||!records.get(b)[7].length)return fail('No named bus stand in the data within 20 km of '+label(!records.get(a)[7].length?a:b)+'. Try a nearby town.')
 if(routes[i][7]>1100)return fail('This journey exceeds the 1,100 km demo range. Try a shorter trip.')

 matches.innerHTML='<div class=row><h3>3 demo departures · '+shortDate(dt)+'</h3><select aria-label="Sort departures" id=order><option>Departure time</option><option>Lowest price</option></select></div><div class=maplinks><a target=_blank rel=noopener href="'+stationLink(a,1)+'">'+label(a)+' ↗</a>　→　<a target=_blank rel=noopener href="'+stationLink(b,1)+'">'+label(b)+' ↗</a>　·　'+routes[i][7]+' km straight line</div><div id=trains></div>'
 const list=$('trains')
 const sort=()=>[...list.children].sort((a,b)=>Number(a.dataset[$('order').selectedIndex?'price':'time'])-Number(b.dataset[$('order').selectedIndex?'price':'time'])).forEach(el=>list.append(el))
 $('order').onchange=sort
 colors.forEach(async(c,k)=>{
 let t=schedule(i,k),key=[i,dt,c].join('/'),row=document.createElement('div')
 row.className='coachRow';row.dataset.time=services[k].time;row.dataset.price=t.price
 row.innerHTML='<div><small>'+c+'</small><strong>'+t.depart+' → '+t.arrive+'</strong><span>'+routes[i][4]+' · AC sleeper + recliner</span></div><div><strong>'+money(t.price)+'</strong><span>Checking seats…</span></div><button disabled>Select coach →</button>'
 list.append(row)
 let btn=row.querySelector('button')
 btn.onclick=()=>{const same=route===i&&day===dt&&choice===k;route=i;day=dt;choice=k;panel.close();if(!same)reset();else go(0,true)}
 try{
 const left=35-new Set([...booked,...await api('available',{key})]).size
 if(exploring!==revision)return
 row.querySelector(':scope > div:nth-child(2) span').textContent=left?left+' available':'Sold out';btn.disabled=!left
 }catch{row.querySelector(':scope > div:nth-child(2) span').textContent='Offline'}
 })
 sort()
 }
 browse();if(results)$('search').requestSubmit()
}
function checkout(){
 if(!selected.length||pending)return
 const t=schedule(route,choice),stopsFor=code=>cities[code].slice(1).map((v,i)=>'<option value="'+(i+1)+'">'+v+'</option>').join('')
 modal('<small>01　/　Passenger details</small><h2>'+r()[0]+'</h2><p>'+shortDate(day)+' · '+state.color+' · '+t.depart+' → '+t.arrive+'</p><form id=passengers><label>Board at<select id=boarding>'+stopsFor(r()[1])+'</select></label><label>Drop off at<select id=dropping>'+stopsFor(r()[2])+'</select></label>'+selected.map(id=>'<label>'+id+' · '+money(fare(id))+'<input placeholder="Passenger name" required maxlength=60 autocomplete=off></label>').join('')+'<p>Demo reservation. Enter sample names only.</p><button>Review trip →</button><p id=error role=status></p></form><div id=review hidden></div>')
 for(const [id,code] of [['boarding',r()[1]],['dropping',r()[2]]]){
 const field=$(id),link=document.createElement('a')
 link.className='maplinks';link.target='_blank';link.rel='noopener';field.after(link)
 field.onchange=()=>{const city=records.get(code),[,y,x]=atlas.stations[city[7][+field.value-1]]
 link.href=stationLink(code,field.value);link.textContent=km(city,[0,0,0,y,x]).toFixed(1)+' km from centre · View stop on map ↗'}
 field.onchange()
 }
 const form=$('passengers'),review=$('review')
 form.onsubmit=e=>{
 e.preventDefault()
 const names=[...form.querySelectorAll('input')].map(x=>x.value.trim());if(names.some(x=>!x)){ $('error').textContent='Enter all passenger names.';return}
 const pickup=+$('boarding').value,dropoff=+$('dropping').value
 form.hidden=true;review.hidden=false;panel.querySelector('small').textContent='02　/　Review'
 review.innerHTML='<article><strong>'+cities[r()[1]][pickup]+' → '+cities[r()[2]][dropoff]+'</strong><div id=riders></div><h3>Total　'+money(total())+'</h3><p>Demo ticket only. No payment will be taken.</p><div class=row><button id=edit>Edit</button><button id=confirm>Confirm booking →</button></div></article>'
 names.forEach((n,i)=>{let p=document.createElement('p');p.textContent=selected[i]+' · '+n+'　'+money(fare(selected[i]));$('riders').append(p)})
 $('edit').onclick=()=>{form.hidden=false;review.hidden=true;panel.querySelector('small').textContent='01　/　Passenger details'}
 $('confirm').onclick=async()=>{
 $('confirm').disabled=$('edit').disabled=$('close').disabled=true
 panel.oncancel=e=>e.preventDefault()
 try{const data=await api('reserve',{places:[...selected],names,pickup,dropoff});reset();tickets(data,true)}
 catch(err){panel.close();notify(err.message);go(17,true);availability()}
 finally{panel.oncancel=null}
 }
 }
}


