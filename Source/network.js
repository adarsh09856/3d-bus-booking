// Search and inventory keys use GeoNames IDs, independent of display names.
const records=new Map(atlas.places.map(p=>[p[0],p]))
const cities=Object.fromEntries(atlas.places.map(([k,name,,,,,,stops])=>[k,[name,...stops.map(i=>atlas.stations[i][0])]]))
const label=k=>records.get(k)[1]+', '+records.get(k)[2]
const codeOf=k=>records.get(k)[8].split(',').find(a=>/^[A-Z]{3}$/.test(a))||cities[k][0].slice(0,3).toUpperCase()
function km(a,b){
 const rad=Math.PI/180
 const h=Math.sin(rad*(a[3]-b[3])/2)**2+Math.cos(rad*a[3])*Math.cos(rad*b[3])*Math.sin(rad*(a[4]-b[4])/2)**2
 return 12742*Math.asin(Math.sqrt(h))
}
const routeCache=new Map()
const routes=new Proxy({}, {get(_,id){
 if(routeCache.has(id))return routeCache.get(id)
 const [a,b]=String(id).split('.')
 if(!records.has(a)||!records.has(b))return null
 const distance=km(records.get(a),records.get(b))
 const minutes=Math.max(60,Math.round(distance*1.29/49*4)*15)
 const route=[cities[a][0]+' → '+cities[b][0],a,b,'',Math.floor(minutes/60)+'h '+(minutes%60?minutes%60+'m':''),Math.max(290,Math.round(distance*.32)*10),minutes,Math.round(distance)]
 routeCache.set(id,route)
 return route
}})
const served=atlas.places.filter(p=>p[7].length)
const start=served[0]
const defaultRoute=start[0]+'.'+served.find(p=>km(start,p)>100&&km(start,p)<250&&p[5]==="metro")[0]
function stationLink(city,stop){
 const point=atlas.stations[records.get(city)[7][Number(stop)-1]]
 if(!point)return ''
 const [,lat,lon]=point
 return 'https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=16/'+lat+'/'+lon
}
function outlook(id){
 const [,a,b]=routes[id],x=records.get(a),y=records.get(b)
 const view=y[5]
 return {view,name:y[1],lat:y[3],lon:y[4],bearing:Math.atan2(y[4]-x[4],y[3]-x[3])}
}
const normalize=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const indexPlaces=atlas.places.map(p=>[p[0],normalize(p[1]),normalize(p[2]),normalize(p[8]).split(',')])
function matchesFor(value){
 const q=normalize(value)
 if(!q)return served.slice(0,9).map(x=>x[0])
 const found=[]
 for(const [k,name,state,alt] of indexPlaces){
 let rank=name===q?0:alt.includes(q)?1:name.startsWith(q)?2:state===q?3:alt.some(n=>n.startsWith(q))?4:name.includes(q)?5:state.startsWith(q)?6:-1
 if(rank>=0)found.push([rank,k])
 }
 return found.sort((a,b)=>a[0]-b[0]).slice(0,15).map(x=>x[1])
}
function autocomplete(input,k,change){
 const list=document.createElement('div');list.className='places';input.parentElement.append(list)
 let options=[],active=0
 function choose(code){input.dataset.id=code;input.value=cities[code][0];input.title=label(code);list.replaceChildren();change()}
 function show(){
 options=matchesFor(input.value);active=0;list.replaceChildren()
 if(!options.length)list.textContent='No matching place in this dataset.'
 options.forEach((code,i)=>{
 const btn=document.createElement('button');btn.type='button'
 btn.textContent=label(code);btn.title=records.get(code)[3]+', '+records.get(code)[4]
 btn.onpointerdown=e=>e.preventDefault();btn.onclick=()=>choose(code)
 btn.classList.toggle('match',i===0);list.append(btn)
 })
 }
 input.oninput=()=>{input.dataset.id='';show()}
 input.onfocus=()=>{input.select();show()}
 input.onblur=()=>{setTimeout(()=>{if(!input.dataset.id&&options.length&&input.value)choose(options[active]);list.replaceChildren()},120)}
 input.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();list.replaceChildren();return}
 if(!list.children.length)return
 if(e.key==='Enter'){e.preventDefault();choose(options[active])}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
 e.preventDefault();active=(active+(e.key==='ArrowDown'?1:-1)+options.length)%options.length
 ;[...list.children].forEach((el,i)=>el.classList.toggle('match',i===active))
 list.children[active].scrollIntoView({block:'nearest'})}
 }
 input.setPlace=choose;choose(k)
}

