import {createLetters} from './lettering.js'
import * as T from './three.mjs'
import {RoundedBoxGeometry as Round} from './rounded.js'
import roadColor from './asphalt_02_diff.jpg'
import roadNormal from './asphalt_02_nor_gl.jpg'
import veneer from './dark_wood_diff.jpg'
import veneerNormal from './dark_wood_nor_gl.jpg'
import weave from './weave.jpg'
import linenNormal from './fabric_pattern_07_nor_gl.jpg'
import beach from './beach.jpg'
import metro from './metro.jpg'
import city from './city.jpg'
import ridge from './ridge.jpg'
import hills from './hills.jpg'
import plain from './plain.jpg'
import sunURL from './panorama.jpg'
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),S=new T.Scene,C=new T.PerspectiveCamera(49,960/568,.025,180)
R.setSize(960,568,false)
T.DefaultLoadingManager.onLoad=()=>{paintMonitor();window.skyReady=true}
const target=new T.WebGLRenderTarget(960,568,{samples:4,depthTexture:new T.DepthTexture(960,568)})
const composite=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
const finish=new T.ShaderMaterial({
 uniforms:{base:{value:target.texture},depth:{value:target.depthTexture},mono:{value:0},interior:{value:0}},
 vertexShader:'varying vec2 uvp;void main(){uvp=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 uvp;
 uniform sampler2D base,depth;
 uniform float mono,interior;
 float z(vec2 v){return 4.5/(180.-179.975*texture2D(depth,v).x);}
 void main(){
 vec2 p=uvp;
 float center=z(p);
 float shade=0.;
 vec3 bloom=vec3(0.);
 for(int i=0;i<14;i++){
 float n=float(i)+.5;
 vec2 dir=vec2(cos(2.4*n),sin(2.4*n))*vec2(.58,1.)*(.0008+n*.0022);
 float d=center-z(p+dir);
 float r=.11+.053*center;
 shade+=smoothstep(.009*r,.5*r,d)*(1.-smoothstep(.45*r,2.3*r,d));
 vec3 c=texture2D(base,p+dir*.4).rgb;
 bloom+=max(c-vec3(.77),vec3(0.));
 }
 vec3 c=texture2D(base,p).rgb;
 float v=length((p-.5)*vec2(1.1,1.));
 c=c*(1.-min(.67,shade*.089))*(1.-.64*v*v);
 c+=bloom*.023;
 c=pow(max(c,vec3(0.)),vec3(1.04))*mix(vec3(1.02,.985,.95),vec3(1.04,.986,.936),interior);
 c+=vec3(.001,.001,.002);
 vec2 delta=p-vec2(.926,.603);
 c+=vec3(.95,.45,.13)*exp(-length(delta)*9.)*.044*(1.-mono)*(1.-interior);
 c*=1.03; c=c/(.945+max(c-.58,vec3(0.))*.42);
 c=mix(vec3(dot(c,vec3(.23,.62,.15))),c,1.063);
 float y=dot(c,vec3(.2126,.7152,.0722));
 c=mix(c,vec3(.98,1.,1.018)*y*.82,mono);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(41.73,31.43)))*624.165)-.5)*.013;
 }`})
composite.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
function renderPass(gray,inside){
 target.setSize(R.domElement.width,R.domElement.height)
 R.setRenderTarget(target);R.render(S,C);R.setRenderTarget(null)
 finish.uniforms.mono.value=gray?1:0
 finish.uniforms.interior.value=inside
 R.render(composite,eye)
}

const mat=(color,shine=0)=>new T.MeshStandardMaterial({color,roughness:1-shine,metalness:shine*.35})
const navy=new T.MeshPhysicalMaterial({color:0x074aa2,clearcoat:1,clearcoatRoughness:.075}),black=mat(0x091121,.38),chrome=mat(0xbcc9d5,.85),gold=mat(0xc99759,.68),ivory=mat(0xf9e1bf),wood=mat(0x693829),blue=mat(0x213b61),glass=mat(0x18354e,.88),led=new T.MeshBasicMaterial({color:0xffdda5}),white=new T.MeshBasicMaterial({color:0xecffff})
function mesh(g,m,x,y,z,parent=S){let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o}
function b(x,y,z,w,h,d,m,r=0,parent){return mesh(r?new Round(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,parent)}
function print(str,x,y,z,w,h,angle=0){
let a=document.createElement('canvas');a.width=1024;a.height=160;let c=a.getContext('2d');c.font='bold 106px Arial';c.textAlign='center';c.fillStyle='#fff1d2';c.fillText(str,512,120,1000)
let o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(a),transparent:true}),x,y,z);o.rotation.y=angle;o.userData.hide=true}
const skyLight=new T.HemisphereLight(0xfff3ec,0x83889c,1.2);S.add(skyLight)
let sun=new T.DirectionalLight(0xffead3,2);sun.position.set(5,8,3);S.add(sun)

const tv=new T.TextureLoader().load(sunURL)
tv.colorSpace=T.SRGBColorSpace
tv.repeat.set(.26,.27);tv.offset.set(.47,.397)

const env=new T.TextureLoader().load(sunURL,()=>{})
env.mapping=T.EquirectangularReflectionMapping
env.colorSpace=T.SRGBColorSpace
S.environment=env
S.environmentRotation.y=S.backgroundRotation.y=2.98
S.backgroundIntensity=1.29
S.environmentIntensity=1.26
sun.position.set(-6,7,-8)
sun.intensity=2.55

function scan(url,u=1,v=1,normal=false){
 const map=new T.TextureLoader().load(url)
 if(!normal)map.colorSpace=T.SRGBColorSpace
 map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.set(u,v);map.anisotropy=4
 return map
}
const textile=mat(0x171d31),walnut=mat(0x936348),rubber=mat(0x101016),polish=mat(0x999fa3,.93)
wood.color.setHex(0xe2a477)
wood.map=walnut.map=scan(veneer,1,1)
wood.normalMap=walnut.normalMap=scan(veneerNormal,1,1,true)
wood.normalScale.setScalar(.24);walnut.normalScale.setScalar(.24)
blue.normalMap=ivory.normalMap=textile.normalMap=scan(linenNormal,3,2,true)
blue.normalScale.setScalar(.28);ivory.normalScale.setScalar(.26);textile.normalScale.setScalar(.4)
const velvet=mat(0x203353,.18)
velvet.normalMap=blue.normalMap;velvet.normalScale.setScalar(.52)
const carpet=mat(0x94816b);carpet.map=scan(weave,5,17)
const obsidian=mat(0x081325,.91);obsidian.metalness=.77

chrome.metalness=.92;polish.metalness=.94;gold.metalness=.72
glass.metalness=.75;glass.roughness=.075;glass.color.setHex(0x223041)
navy.metalness=.62;navy.roughness=.18
function pipe(points,r,m){
 const g=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 return mesh(new T.TubeGeometry(g,Math.max(8,points.length*3),r,7,false),m,0,0,0)}
function cloth(w,h,nu,nv,point,material){
 let g=new T.PlaneGeometry(w,h,nu,nv),p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...point(p.getX(i)/w,p.getY(i)/h))
 g.computeVertexNormals();material.side=T.DoubleSide;return mesh(g,material,0,0,0)}
let road=mat(0x4e6082,.21);road.map=scan(roadColor,35,4.2);road.normalMap=scan(roadNormal,35,4.5,true);road.normalScale.setScalar(.54)
const ground=b(0,-.08,0,170,.15,33,road)
for(let i=-15;i<=15;i++){b(i*5,.001,4.8,2.3,.003,.1,ivory);b(i*5,.35,-5,.09,.7,.09,chrome)}
b(0,.55,-5,150,.21,.1,polish)
b(0,.002,-4.3,152,.003,.095,ivory)
function shadow(x,y,z,w,d,a=.72){
 let el=document.createElement('canvas');el.width=el.height=128;let ctx=el.getContext('2d')
 let grad=ctx.createRadialGradient(64,64,8,64,64,64);grad.addColorStop(0,'#000');grad.addColorStop(.47,'#000b');grad.addColorStop(1,'#0000')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 let blob=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(el),transparent:true,depthWrite:false,opacity:a}),x,y,z)
 blob.rotation.x=-Math.PI/2;blob.userData.hide=true}
const roadway=new Set(S.children)
const rolling=[]
// Soft occlusion under the chassis plus the low sun cast on the tarmac.
const shadowMap=document.createElement('canvas')
shadowMap.width=1024;shadowMap.height=512
const pen=shadowMap.getContext('2d')
pen.filter='blur(9px)';pen.fillStyle='#020a17'
pen.beginPath();pen.moveTo(39,430);pen.lineTo(778,430);pen.lineTo(977,176)
pen.lineTo(974,53);pen.lineTo(254,53);pen.lineTo(40,301);pen.closePath();pen.fill()
const projectionShadow=mesh(new T.PlaneGeometry(16.7,8.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowMap),opacity:.44,transparent:true,depthWrite:false}),1.56,.007,1.36)
projectionShadow.rotation.x=-Math.PI/2
shadow(0,.009,0,22,7,.99);shadow(0,.012,0,18,4.9,.99)
for(let j=-5;j<=5;j+=2)shadow(j,.017,.38,6.63,5.4,.95)
const roadStart=S.children.length
for(let i=-24;i<25;i++){
 b(i*1.51,.01,-3.835,1.51,.017,.734,i%2===0?mat(0xcc5f46):mat(0xebdcbc))
 b(i*1.51,.012,-3.372,1.51,.016,.178,mat(0xe9ce88))}

S.children.slice(roadStart).forEach(o=>roadway.add(o))
// Curved outer skin, laminated glass and swept headlight clusters
const ink=mat(0x070b11,.73),skirt=mat(0x111419,.4),alloy=mat(0xb9b9b5,.76)
const satin=mat(0xd6c6b4,.18),pearl=mat(0xf4e9dc,.2)
const bronze=mat(0xb99e7b,.72),smoke=mat(0x0c1016,.97)
const sidePanes=[],wheelX=[-4.69,-3.22,3.18]
const projection=new T.TextureLoader().load(sunURL)
projection.colorSpace=T.SRGBColorSpace;projection.wrapS=T.RepeatWrapping
function glazing(alpha=1,grade=1){
 let m=new T.ShaderMaterial({side:T.DoubleSide,transparent:alpha<1,depthWrite:true,
 uniforms:{reflection:{value:projection},density:{value:alpha},grade:{value:grade}},
 vertexShader:`varying vec3 P,N;
 void main(){P=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`varying vec3 P,N;
 uniform sampler2D reflection;uniform float density,grade;
 void main(){
 vec3 v=normalize(cameraPosition-P),n=normalize(N);
 vec3 d=reflect(-v,n); float f=pow(1.-abs(dot(v,n)),3.);
 float wobble=sin(P.x*3.15)*.004+sin(P.x*8.+1.)*.001;
 d.y+=wobble+.027*(P.y-2.); 
 vec2 uv=vec2(fract(.486+atan(d.z,d.x)*.159155),.5+asin(clamp(d.y,-1.,1.))*.31831);
 vec3 scene=texture2D(reflection,uv).rgb;
 float horizon=smoothstep(-.035,.018,d.y+.008);
 vec3 c=scene*(.08+.95*horizon)*vec3(.42,.54,.65);
 c+=vec3(.082,.119,.174)*smoothstep(-.12,.39,d.y);
 c+=vec3(.18,.184,.196)*exp(-abs(d.y-.064)*34.)*.41;
 c+=vec3(.048,.088,.165)*exp(-abs(P.y-2.14)*3.1);
 c*=mix(.74,1.16,smoothstep(1.6,3.3,P.y));
 c+=vec3(.002,.005,.008)+vec3(.38,.195,.075)*pow(max(0.,dot(normalize(d),normalize(vec3(.6,.07,.8)))),140.);
 gl_FragColor=vec4(c*grade*(.49+1.45*f),density);
 }`})
 m.forceSinglePass=true
 if(alpha<1)sidePanes.push([m,alpha])
 return m
}
const upperPane=glazing(.937,.64),lowerPane=glazing(.99,.54),windscreen=glazing(.963,.96),fixedGlass=glazing(1,.54)
const lacquer=navy;navy.clearcoatRoughness=.13;navy.metalness=.41;navy.roughness=.23
function skin(lo,hi,fn,m,n=64,k=8){
 return cloth(1,1,n,k,(u,v)=>fn(u+.5,lo+(v+.5)*(hi-lo)),m)
}
const nose=(y,z)=>6.73-.27*Math.max(0,1.05-y)**2-.073*Math.max(0,y-1.27)**2-.175*Math.max(0,y-1.43)-.235*(z/1.5)**6-.169*(z/1.5)**16
const span=y=>1.515-.065*((y-2)/2)**4
const seam=(y,m,w,offset=.01)=>pipe(Array.from({length:49},(_,i)=>{let z=span(y)*(i-24)/24;return [nose(y,z)+offset,y,z]}),w,m)
const flange=(s,y)=>s*(1.524+.017*Math.cos((y-1.1)*1.8)-.047*Math.max(0,y-3.2))
const sill=x=>1.099+.95*Math.pow((4.48-x)/10.94,5)+.288*Math.pow((6.46+x)/10.94,10)
function badge(str,x,y,z,w,h,angle=0,colour='#ebebe3'){
 const a=document.createElement('canvas');a.width=1536;a.height=192
 const c=a.getContext('2d');c.font='900 169px Arial';c.textAlign='center'
 c.fillStyle=colour;c.fillText(str,768,158,1530)
 const map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6
 const obj=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z)
 obj.rotation.y=angle;obj.userData.hide=true
}
const roof=b(-.39,3.739,0,12.21,.346,3.008,ink,.166)
const ac=b(-1.42,3.912,0,7.69,.132,2.18,skirt,.066)
for(let j=0;j<33;j++)b(-4.74+j*.062,3.981,0,.032,.012,1.6,ink)
b(-6.34,2.142,0,.3,3.46,2.95,ink,.14)
b(-1,.76,0,10.9,.811,2.826,skirt,.084)
b(6.04,.786,0,.756,.831,2.845,skirt,.103)
for(let [l,h,m] of [[.234,.34,ink],[.34,.891,lacquer],[.891,.966,ink],[.966,1.13,lacquer],[1.13,1.56,ink],[1.56,3.59,windscreen],[3.59,3.842,ink],[3.842,3.9,skirt]]){
 skin(l,h,(f,y)=>{let z=(.5-f)*2*span(y);return[nose(y,z),y,z]},m,72,14)
 for(let s of [-1,1])skin(l,h,(f,y)=>{let edge=5.665-.084*Math.max(0,y-2.24)
 let z=span(y),x=edge+(nose(y,z)-edge)*f;return [x,y,s*(z+.005*Math.sin(f*Math.PI))]},m,12,10)
}
seam(.328,skirt,.027);seam(.879,chrome,.012);seam(1.124,polish,.009);seam(3.592,ink,.021)
for(let j=0;j<7;j++){
 let y=.413+j*.052,w=.79+j*.018
 pipe(Array.from({length:27},(_,i)=>{let z=w*(i-13)/13;return [nose(y,z)+.009,y,z]}),.024,ink)}
b(6.735,.57,0,.038,.152,.556,skirt,.015)
b(6.762,.57,0,.02,.123,.52,mat(0xffb938),.008)
badge('KA 01 AB 2107',6.777,.567,0,.466,.093,Math.PI/2,'#151515')

for(let s of [-1,1]){
 const side=(x,y,d=0)=>[x,y,flange(s,y)+s*d]
 // Continuous convex belt and rear quarter
 for(let [a,h,m] of [[.218,.335,skirt],[.335,1.582,lacquer],[1.58,1.693,smoke],[1.692,2.382,lowerPane],[2.382,2.516,fixedGlass],[2.516,3.538,upperPane],[3.538,3.686,ink],[3.686,3.81,skirt]]){
 skin(a,h,(f,y)=>side(-6.46+f*10.94,y),m,88,9)}
 skin(0,1,(f,v)=>{let x=-6.46+f*10.94;return side(x,sill(x)+(1.697-sill(x))*v,.01)},fixedGlass,96,10)
 for(let [h,r,m] of [[.335,.013,chrome],[3.532,.01,polish],[3.706,.011,skirt]])pipe([side(-6.41,h,.014),side(-1,h,.014),side(4.47,h,.014)],r,m)
 for(let [dh,r,m] of [[0,.019,ink],[.026,.009,champagne()],[-.055,.009,polish]]){
 pipe(Array.from({length:70},(_,i)=>{let x=-6.46+i*10.94/69;return side(x,sill(x)+dh,.024)}),r,m)}
 function champagne(){return bronze}
 for(let i=0;i<5;i++){
 let x=4.299-i*2.114
 b(x,3.029,s*1.519,.028,1.034,.027,ink)
 b(x,3.012,s*1.457,.094,1.094,.105,skirt,.026)}
 for(let x of [-5.641,-2.38,-.802,.778,2.366,4.13]){
 let h=sill(x);b(x,(.345+h)/2,s*1.554,.009,h-.344,.012,skirt)
 b(x+.194,h-.163,s*1.557,.158,.051,.018,ink,.009)
 b(x+.194,h-.151,s*1.57,.117,.018,.015,chrome,.004)
 b(x+.132,.45,s*1.563,.105,.03,.022,led,.009)}
 for(let j=0;j<9;j++)b(-6.023,.584+j*.074,s*1.554,.638,.044,.023,ink,.009)
 b(-6.41,1.113,s*1.558,.064,1.33,.039,mat(0xaa0f05,.61),.018)
 b(-6.413,1.197,s*1.58,.024,.918,.008,new T.MeshBasicMaterial({color:0xe53d24}))
 for(let x of wheelX){
 const z=s*1.543,y=.632
 shadow(x,.014,z,2.55,1.33,.92)
 const rimStart=S.children.length
 const lathe=(pairs,m)=>{const o=mesh(new T.LatheGeometry(pairs.map(([r,h])=>new T.Vector2(r,h)),64),m,x,y,z);o.rotation.x=s*Math.PI/2;m.side=T.DoubleSide}
 lathe([[.001,-.19],[.577,-.19],[.625,-.149],[.634,-.1],[.633,.043],[.626,.079],[.599,.102],[.555,.118],[.443,.126],[.383,.107],[.35,.079],[.35,.012]],rubber)
 lathe([[.001,.096],[.118,.097],[.125,.085],[.203,.076],[.27,.016],[.305,.014],[.356,.078],[.362,.122],[.383,.126],[.389,.103],[.396,.079]],alloy)
 for(let [r,w,d,m] of [[.614,.006,.093,rubber],[.583,.004,.112,skirt],[.498,.005,.127,rubber],[.416,.006,.119,skirt],[.37,.009,.125,chrome],[.311,.005,.033,polish],[.127,.006,.093,chrome]]){
 mesh(new T.TorusGeometry(r,w,6,56),m,x,y,z+s*d)}
 const arches=S.children.length
 mesh(new T.TorusGeometry(.665,.038,7,56,Math.PI),skirt,x,y,z+s*.034)
 mesh(new T.TorusGeometry(.714,.016,7,56,Math.PI),lacquer,x,y,z+s*.04)
 for(let i=0;i<10;i++){
 let u=Math.cos(i*.62832),v=Math.sin(i*.62832)
 for(let [radius,r,d,m,seg] of [[.266,.042,.049,ink,16],[.17,.026,.083,skirt,12],[.17,.02,.093,chrome,6]]){
 let o=mesh(new T.CylinderGeometry(r,r,.025,seg),m,x+radius*u,y+radius*v,z+s*d);o.rotation.x=1.5708}}
 mesh(new T.CylinderGeometry(.079,.079,.029,36),chrome,x,y,z+s*.099).rotation.x=1.5708
 for(let i=0;i<64;i++){let a=i*Math.PI/32
 b(x+.54*Math.cos(a),y+.54*Math.sin(a),z+s*.122,.042,.005,.006,skirt).rotation.z=a+.5}
 for(let i=0;i<10;i++){
 const ang=i*.628319+.314
 const p=mesh(new T.CylinderGeometry(.042,.039,.013,20),polish,x+.215*Math.cos(ang),y+.215*Math.sin(ang),z+s*.076)
 p.rotation.x=Math.PI/2
 }
 const hub=new T.Group();hub.position.set(x,y,0)
 const all=S.children.slice(rimStart).filter((_,i)=>![arches-rimStart,arches-rimStart+1].includes(i))
 for(const o of all){o.position.sub(hub.position);hub.add(o)}
 rolling.push(hub);S.add(hub)
 }
 // Curved flush lamp housings, projectors, daylight guides, wipers and mirrors
 const lens=(a,h,m,d)=>skin(a,h,(f,y)=>{let z=.838+f*.625;let yy=y+.16*f**3;return[nose(yy,z)+d,yy,z*s]},m,36,4)
 lens(.916,1.14,ink,.017);lens(.953,.969,white,.032);lens(1.087,1.099,chrome,.031)
 lens(.414,.485,ink,.013);lens(.446,.458,led,.025)
 for(let i=0;i<3;i++){
 let zz=.967+i*.128,hh=1.028+.16*((zz-.838)/.625)**3
 for(let [r,d,m] of [[.052,.031,polish],[.043,.036,ink],[.026,.04,white]]){
 mesh(new T.CylinderGeometry(r,r,.005,22),m,nose(hh,zz)+d,hh,s*zz).rotation.z=Math.PI/2}}
 pipe([[nose(1.57,.18)+.035,1.57,s*.18],[nose(1.76,.78)+.045,1.76,s*.78],[nose(1.945,1.18)+.034,1.945,s*1.18]],.014,skirt)
 pipe([[nose(1.784,.46)+.04,1.784,s*.46],[nose(1.91,.94)+.05,1.91,s*.94],[nose(1.993,1.31)+.04,1.993,s*1.31]],.017,skirt)
 pipe([[5.718,3.544,s*1.431],[6.115,3.57,s*1.64],[6.297,3.368,s*1.813],[6.337,3.007,s*1.884]],.047,ink)
 b(6.328,2.93,s*1.883,.213,.582,.199,ink,.096).rotation.z=.094
 b(6.211,2.944,s*1.884,.026,.47,.152,polish,.013).rotation.z=.094
 b(6.344,2.78,s*1.976,.12,.023,.019,led,.009)
}
badge('A U R E L     R O A D W A Y S',.104,1.471,1.577,3.68,.281)
// High gloss touring finishes, sunlit shoulder and door sill.
navy.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 bodyP;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nbodyP=position;')
 shader.fragmentShader='varying vec3 bodyP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 nn=inverseTransformDirection(normal,viewMatrix);
 float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
 float panel=bodyP.y-.038*cos(bodyP.x*.76);
 float shoulder=smoothstep(.35,1.2,panel);
 vec3 basePaint=diffuseColor.rgb;
 outgoingLight*=.53+.58*shoulder;
 outgoingLight+=basePaint*(.14+.66*shoulder+.38*exp(-abs(panel-.88)*12.));
 outgoingLight+=vec3(.12,.145,.18)*(.145+edge)*(.28+.72*shoulder);
 outgoingLight+=vec3(.38,.37,.35)*exp(-abs(panel-1.012)*66.)*.14;
 #include <opaque_fragment>`)
}
const brightTrim=mat(0xd4bf99,.84)
const safety=new T.MeshBasicMaterial({color:0xffad46})
const diode=new T.MeshBasicMaterial({color:0xf4fcff})
for(let s of [-1,1]){
 // The layered lower sweep follows the luggage doors.
 const inset=(x,y,gap)=>[x,y,flange(s,y)+s*gap]
 for(let [y0,thickness,material] of [[.374,.054,ink],[.449,.011,brightTrim],[.47,.004,chrome]]){
 skin(0,1,(u,v)=>{let x=-6.44+u*10.9;return inset(x,y0+.365*(1-u)**9+.058*u**10+v*thickness,.023)},material,88,2)}
 for(let j=0;j<5;j++){
 const start=-6.29+j*.079
 skin(0,1,(u,v)=>{const x=start+.081*v+.525*u
 return inset(x,2.42+.918*u,.039)},j%2===0?navy:bronze,12,2)
 }
 for(let x of [-5.89,-2.18,-.54,1.08,2.19,4.22]){
 b(x,.397,s*1.58,.153,.047,.016,ink,.007)
 b(x,.397,s*1.59,.086,.021,.015,safety,.005)
 }
 for(let x of wheelX){
 // Recess the arch and pick up the shoulder with a fine metallic lip.
 mesh(new T.TorusGeometry(.693,.009,6,68,Math.PI),alloy,x,.632,s*1.596)
 b(x-.689,.269,s*1.515,.034,.396,.088,rubber,.01)
 }
 const brow=[]
 for(let j=0;j<=30;j++){
 let z=.692+j/30*.786
 const y=1.147+.171*(j/30)**3
 brow.push([nose(y,z)+.04,y,s*z])
 }
 pipe(brow,.012,diode)
 pipe(brow.map(([x,y,z])=>[x+.002,y-.032,z]),.006,bronze)
 for(let j=0;j<5;j++){
 let z=1.011+j*.057
 b(nose(.646,z)+.015,.646,s*z,.019,.153-.018*j,.019,ink,.007).rotation.x=-s*.25
 }
 for(let j=0;j<6;j++){
 const y=1.435+.034*j
 pipe(Array.from({length:18},(_,i)=>{const z=.032+i*.041;return [nose(y,z)+.016,y,s*z]}),.006,polish)
 }
 b(-5.931,3.589,s*1.539,.375,.011,.023,safety,.005)
 b(4.035,3.589,s*1.539,.375,.011,.023,safety,.005)
}
const seriesLabels={}
for(let [name,label] of [['Midnight','M I D N I G H T'],['Garnet','G A R N E T'],['Jade','J A D E']]){
 badge(label,2.703,1.48,1.578,1.11,.199,0,'#ffd18a')
 seriesLabels[name]=S.children.at(-1)
}
const frontMarker=new T.Group;S.add(frontMarker)
for(let a of [-1,1]){
 const bar=b(6.749,1.282,a*.073,.016,.192,.018,polish,.006,frontMarker)
 bar.rotation.x=-a*.546
}


badge('S L E E P E R     /     E X P R E S S',3.066,3.608,1.566,1.977,.09)
const door=new T.Group;S.add(door)
function doorPanel(lo,hi,m,d){
 const panel=skin(lo,hi,(f,y)=>[4.464+f*(1.216-.084*Math.max(0,y-2.24)),y,1.56+d-.017*((y-2)/1.7)**2],m,16,24)
 door.add(panel)
}
doorPanel(.233,.339,ink,0);doorPanel(.339,1.12,navy,0);doorPanel(1.119,3.627,fixedGlass,.002)
doorPanel(.853,1.136,ink,.015);doorPanel(1.13,1.157,polish,.023)
for(let x of [4.486,5.619])b(x,1.937,1.566,.047,3.355,.039,skirt,.018,door)
b(5.382,1.756,1.597,.064,.262,.069,skirt,.025,door)
b(5.372,1.766,1.635,.02,.184,.016,polish,.007,door)
for(let j=0;j<3;j++)b(4.867+j*.094,3.144,1.581,.036,.282,.011,alloy,0,door).rotation.z=-.66
for(let i=0;i<4;i++){
 const y=.285+.231*i,z=1.463-.256*i
 b(5.06,y-(i===0?.016:.09),z,1.17,i===0?.036:.224,.268,skirt,.013)
 b(5.06,y,z,1.17,.022,.272,wood,.009)
 b(5.06,y-.01,z+.135,1.17,.032,.017,chrome)
 b(5.06,y-.039,z+.133,1.036,.008,.01,white)
 for(let j=0;j<4;j++)b(5.06,y+.012,z+.065-j*.025,1.092,.005,.009,rubber)
}
b(5.04,1.079,.523,1.172,.208,.108,skirt)
b(5.04,1.198,.56,1.18,.021,.118,polish)
for(let x of [4.478,5.675]){
 b(x,.717,1.056,.064,.98,1.005,skirt,.03)
 b(x,2.289,1.513,.048,2.582,.083,ink,.021)
}
b(5.046,3.714,1.476,1.172,.195,.072,skirt,.035)
b(5.045,3.582,1.447,.878,.021,.062,white)
b(5.04,2.362,-1.511,1.12,2.365,.028,windscreen)
b(5.046,1.535,-1.481,1.20,.685,.072,satin)
b(5.05,1.886,-1.435,1.21,.06,.081,wood)
b(4.56,2.363,-1.388,.116,2.287,.271,satin,.05)
for(let x of [4.51,5.614]){
 pipe([[x,1.118,1.19],[x,1.847,1.185],[x,2.106,1.023],[x,2.165,.652],[x,2.165,.511]],.025,alloy)
 b(x,1.92,.567,.048,.477,.048,polish,.023)
}


const scanFabric=scan(linenNormal,5,4,true)
// Local daylight through the glazing. Project the mullions and partition
// shadows onto soft furnishings, with a warm reflected component.
const lightFabric=mat(0xceab80,.14)
lightFabric.normalMap=scanFabric;lightFabric.normalScale.setScalar(.36)
const leather=mat(0x785142,.29);leather.normalMap=scanFabric;leather.normalScale.setScalar(.18)
function bounce(material){
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 coachP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ncoachP=(modelMatrix*vec4(transformed,1.)).xyz;')
 shader.fragmentShader='varying vec3 coachP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 P=coachP;
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 float px=mod(P.x-2.21,2.10);
 float edge=min(px,2.1-px);
 float side=abs(P.z);
 float above=smoothstep(2.36,2.54,P.y);
 float falloff=exp(-4.*edge);
 float ao=1.-.54*falloff-.27*smoothstep(1.27,1.48,side);
 float floorShadow=1.-smoothstep(1.2,1.73,P.y);
 float bySeat=1.-smoothstep(.16,.56,abs(mod(P.x-3.84+.494,.988)-.494));
 ao*=1.-floorShadow*(.28+.5*bySeat)*smoothstep(.03,.46,abs(P.z+.184));
 ao*=1.-.24*exp(-abs(P.y-2.428)*10.)*smoothstep(.34,.56,side);
 ao*=1.-.31*exp(-abs(P.y-3.456)*11.)*smoothstep(.35,.5,side);
 float bounceLight=.38+.43*side+.16*N.y+.26*above;
 vec3 indirect=vec3(.56,.635,.763)*bounceLight;
 float distanceToGlass=1.49+P.z;
 float projected=mod(px-.29*distanceToGlass,2.1);
 float penumbra=.024+.072*distanceToGlass;
 float ray=smoothstep(0.,penumbra,min(projected,2.10-projected)-.048);
 float height=P.y+.241*distanceToGlass;
 ray*=smoothstep(2.53,2.63,height)*(1.-smoothstep(3.33,3.48,height))+smoothstep(1.65,1.79,height)*(1.-smoothstep(2.29,2.43,height));
 ray*=1.-smoothstep(-.38,-.15,P.z);
 float diffuse=max(0.,dot(N,normalize(vec3(-.32,.32,-1.))));
 float windowLight=smoothstep(.34,1.34,side);
 float strip=exp(-7.*abs(P.y-3.345))*(.39+windowLight)+.32*exp(-8.*abs(P.y-2.35));
 vec3 warm=vec3(1.,.64,.325)*(ray*(.09+diffuse*1.04)+.36*strip);
 float reflected=exp(-abs(abs(P.z)-.36)*6.)*smoothstep(3.18,3.52,P.y);
 warm+=reflected*vec3(.39,.21,.083);
 outgoingLight=outgoingLight*.54+diffuseColor.rgb*(indirect*.49+warm);
 outgoingLight*=ao;
 #include <opaque_fragment>`)
 }
}
for(let m of [lightFabric,leather,satin,pearl,ivory,velvet,blue,textile,wood,walnut,carpet])bounce(m)


b(-1,1.18,0,10.96,.06,2.92,carpet)
b(5.36,1.18,-.398,1.8,.06,2.14,carpet)
b(5.98,1.18,1.1,.61,.059,.94,wood)
b(6.1,1.51,0,.42,.52,2.8,black,.1)
b(6.12,1.804,0,.48,.12,2.79,walnut,.055)
b(5.879,1.799,.01,.015,.016,2.71,bronze)
b(5.854,1.958,-.768,.23,.194,.617,ink,.087)
b(5.729,1.966,-.768,.016,.128,.412,obsidian,.008)
for(let i of [-1,1]){
 const gauge=mesh(new T.TorusGeometry(.043,.004,4,32),diode,5.718,1.968,-.768+i*.128)
 gauge.rotation.y=Math.PI/2
}
for(let i=0;i<7;i++)b(5.855,1.619,.02+i*.048,.032,.025,.023,i%2===0?alloy:ink,.004)
b(5.825,1.649,.616,.073,.203,.319,obsidian,.031)
b(5.773,1.65,.616,.031,.16,.289,ink,.015)
for(let j=0;j<6;j++)b(5.755,1.65,.515+j*.039,.018,.124,.006,polish,.002)
b(5.48,2.141,-.78,.147,.262,.408,leather,.071)
b(5.504,2.265,-.78,.142,.116,.424,leather,.055)

mesh(new T.TorusGeometry(.204,.019,9,42),black,5.76,1.846,-.75).rotation.y=1.14
b(5.81,1.77,-.75,.18,.142,.132,black,.044)
b(5.68,1.59,-.78,.43,.24,.64,textile,.09)
b(5.51,1.914,-.78,.12,.623,.62,leather,.055)
b(-.317,3.53,0,12.15,.055,2.97,satin)
b(-.317,3.5,0,12.15,.06,.71,pearl)
const display=document.createElement('canvas');display.width=640;display.height=338
const dc=display.getContext('2d')
const monitor=new T.CanvasTexture(display);monitor.colorSpace=T.SRGBColorSpace
function paintMonitor(){
 if(!tv.image)return
 dc.fillStyle='#041829';dc.fillRect(0,0,640,338)
 const img=backdrop?.image?.width?backdrop.image:tv.image
 dc.drawImage(img,img.width*.445,img.height*.32,img.width*.34,img.height*.209,0,0,640,272)
 dc.fillStyle='#001229aa';dc.fillRect(0,0,640,272)
 dc.fillStyle='white';dc.font='normal 61px Georgia';dc.fillText(window.sceneState?.location?.name||'On the road',46,154,545)
 dc.font='21px Arial';dc.fillText('A U R E L    /    D E S T I N A T I O N',49,69)
 dc.fillStyle='#dfbd86';dc.fillRect(40,303,237,6)
 dc.fillStyle='#79859d';dc.fillRect(277,303,323,6)
 monitor.needsUpdate=true
}
const bays=[];const cabinRoof=S.children.slice(-2)
for(let x=-5;x<=5;x+=2){
 cabinRoof.push(b(x,3.458,0,.36,.03,.223,satin,.013),b(x,3.438,0,.291,.01,.147,led))}
for(let s of [-1,1]){
 cabinRoof.push(b(-.32,3.46,s*.355,12.1,.018,.013,led),b(-.32,3.44,s*.417,12.1,.11,.094,skirt),b(-.32,3.46,s*.54,12.1,.03,.019,bronze))
 b(-1,1.229,s*.34,10.82,.01,.014,led)
 b(-1,1.217,s*.3,10.82,.006,.012,gold)
 const upperStart=S.children.length
 for(let i=0;i<4;i++){
 let x=3.2-i*2.1,z=s*.97

 b(x,1.752,z,2.1,.118,1.02,satin,.038)
 b(x,1.773,s*.465,2.09,.031,.018,gold)
 b(x,1.894,z,2.05,.233,.965,ivory,.096)
 cloth(1,1,110,56,(u,v)=>{
 const stitch=Math.pow(Math.cos((u+.5*v)*Math.PI*8),18)+Math.pow(Math.cos((u-.5*v)*Math.PI*8),18)
 return [x+u*2.026,2.044-.014*stitch+.004*Math.sin(19*u+4*v)-.082*((2*u)**14+(2*v)**14),z+v*.959]},ivory)
 // Pillowcase with pinched corners and a double turned hem
 const pad=ivory.clone();pad.color.setHex(0xfff8e7)
 bounce(pad)
 const ripple=(u,v)=>.007*Math.sin(45*u+11*v)*Math.abs(v)+.003*Math.sin(31*v-7*u)
 for(let face of [1,-1]){
 cloth(1,1,40,38,(u,v)=>{
 let puff=Math.pow(Math.max(0,(1-16*u**4)*(1-16*v**4)),.48)
 return [x-.587+.558*u-.019*Math.cos(5.6*v),2.115+.087*face*puff+ripple(u,v),z+.767*v+.018*Math.sin(6*v)*Math.cos(6*u)]},pad)}
 pipe(Array.from({length:26},(_,j)=>{let v=j/25-.5;return[x-.308-.019*Math.cos(5.6*v),2.115+ripple(.5,v),z+.767*v+.018*Math.sin(6*v)*Math.cos(3)]}),.005,pad)
 const throwMat=mat(0xc3ab8d)
 bounce(throwMat);throwMat.normalMap=scanFabric;throwMat.normalScale.setScalar(.57)
 // Continuous folded woven throw with curled lip and narrow edge binding.
 const fold=(t,v)=>{
 const f=t*3,k=Math.min(2,Math.floor(f)),a=f-k
 const dx=k===1?1-a:a
 const bias=.066*Math.sin(v*5+.35)+.006*Math.sin(v*30)
 return[x-.77+dx*(.512-.056*k)+bias+.065*k,2.199+.052*k+.014*Math.sin(Math.PI*a)+.012*Math.sin(10*v+3*a)+.003*Math.sin(v*41+5*t)+.052*smoothFold(a)-.052*(v*2)**4,z+.675*v+.029*k*s+.015*Math.sin(t*10+v*5)]}
 function smoothFold(a){return Math.pow(a,9)}
 cloth(1,1,96,40,(u,v)=>fold(u+.5,v),throwMat)
 for(let y of [-.499,.499]){
 const path=Array.from({length:95},(_,j)=>fold(j/94,y))
 pipe(path,.017,throwMat);pipe(path.map(([u,v,w])=>[u,v+.009,w+.012*Math.sign(y)]),.003,pearl)}
 for(let k=0;k<3;k++){
 pipe(Array.from({length:35},(_,j)=>fold((k+(k===1?.01:.976))/3,j/34-.5)),.022,throwMat)}
 for(let j=0;j<4;j++){
 pipe(Array.from({length:31},(_,i)=>{const [a,b,c]=fold(.775+j*.014,i/30-.5);return[a,b+.003,c]}),.0038,bronze)}
 cloth(1,1,52,44,(u,v)=>[x+.76+u*.427+.009*Math.sin(21*v),2.061+.008*Math.sin(21*v+u*4)-.108*(2*v)**14,z+v*.951],velvet)
 for(let j=0;j<2;j++)pipe(Array.from({length:31},(_,i)=>{let v=i/30-.5;return[x+.582+j*.023+.009*Math.sin(21*v),2.063+.008*Math.sin(21*v-1.5)-.108*(2*v)**14,z+v*.951]}),.004,bronze)
 for(let j=0;j<3;j++)b(x+.122,3.475,z+.038*j,.33,.02,.015,skirt,.006)
 b(x-1,2.67,z,.081,1.94,1.011,satin,.036)
 b(x-.934,2.84,z,.023,.798,.833,walnut,.011)
 b(x-.921,2.84,z,.008,.744,.789,bronze,.004)
 b(x-.95,2.685,z,.035,1.47,.938,pearl,.016)
 b(x-.916,2.848,z,.047,.537,.659,ink,.015)
 let screen=mesh(new T.PlaneGeometry(.612,.468),new T.MeshBasicMaterial({map:monitor}),x-.889,2.848,z)
 screen.rotation.y=Math.PI/2
 b(x-.89,2.593,z,.008,.008,.092,white)
 b(x-.891,3.274,z,.08,.029,.684,white)
 // Berth number, side controls, USB charging and reading light
 const id='U'+(i*2+(s<0?1:2))
 b(x-.806,2.225,s*.436,.26,.166,.031,walnut,.015)
 badge(id,x-.806,2.224,s*.416,.155,.119,s<0?0:Math.PI)
 b(x-.895,2.329,z+s*.271,.047,.195,.187,skirt,.012)
 for(let j=0;j<2;j++)b(x-.868,2.351-j*.036,z+s*.27,.012,.013,.067,polish)
 b(x-.866,2.396,z+s*.27,.009,.006,.015,white)
 b(x-.86,3.194,z-s*.37,.16,.091,.095,bronze,.036)
 b(x-.82,3.141,z-s*.37,.061,.017,.061,white,.008)
 b(x,2.105,s*1.426,2.01,.08,.11,satin,.033)
 b(x,2.15,s*1.385,2.01,.009,.032,bronze)
 b(x,3.395,s*1.417,2.01,.125,.12,satin)
 b(x,3.302,s*1.419,2.01,.016,.033,white)
 // Full-height hanging fabric gathered on the overhead track
 cloth(1,1,116,46,(u,v)=>{
 const f=1-.13*Math.exp(-((v+.07)**2)*28)
 return [x-.997+(.5+u)*.61*f+.012*Math.sin(v*5+u*11),2.701+1.587*v+.012*Math.cos(u*34),s*(.496+.052*Math.sin(49*u+.59*Math.cos(v*5))*f+.004*Math.sin(u*100))]},velvet)
 b(x,3.493,s*.466,2.07,.052,.09,polish)
 b(x,1.717,s*.473,2.04,.014,.014,white)
 shadow(x-.55,2.061,z,1.32,1.195,.62)
 b(x,1.986,s*.464,2.098,.3,.056,satin,.024)
 b(x,2.142,s*.46,2.083,.015,.048,bronze)
 pipe([[x+.05,1.89,s*.445],[x+.05,2.24,s*.445],[x+.12,2.29,s*.445],[x+.875,2.29,s*.445],[x+.951,2.24,s*.445],[x+.951,1.89,s*.445]],.016,alloy)


 }
 const deck=new T.Group()
 deck.position.y=1.355;deck.scale.y=.614
 deck.add(...S.children.slice(upperStart))
 S.add(deck);bays.push(deck)
}

b(-6.19,2.48,0,.04,1.98,.9,satin);badge('AUREL',-6.15,2.55,0,.69,.18,Math.PI/2,'#675336')

const banner=createLetters();S.add(banner);roadway.add(banner)
let lamp=new T.PointLight(0xffc283,4,5);S.add(lamp)
const chairs=[]
for(let j=0;j<9;j++)for(let column=0;column<3;column++){
const start=S.children.length,x=3.84-j*.988,z=[-.98,.457,1.113][column]

shadow(x,1.232,z,1.38,1.38,.92)
shadow(x,1.233,z,.95,1.025,.83)
b(x,1.485,z,.56,.48,.57,black,.09)
b(x,1.72,z,.7,.175,.763,leather,.084)
b(x-.32,2.13,z,.19,1.08,.753,leather,.09).rotation.z=.16
b(x-.235,2.125,z,.103,.72,.554,lightFabric,.049).rotation.z=.16
for(let j=0;j<9;j++){
 let yy=1.865+j*.066
 b(x-.14-(yy-1.86)*.16,yy,z,.035,.078,.504,lightFabric,.025).rotation.z=.16
}
for(let side of [-1,1]){
 b(x-.216,2.124,z+.32*side,.217,.818,.119,leather,.056).rotation.z=.16
 b(x+.014,1.815,z+.302*side,.57,.107,.096,leather,.044)
 b(x,1.878,z+.393*side,.411,.191,.069,black,.029)
 b(x,1.977,z+.393*side,.546,.064,.088,wood,.031)
 b(x,1.949,z+.441*side,.489,.014,.009,gold)
 b(x-.31,2.54,z+.261*side,.194,.264,.12,leather,.057)
}
b(x-.284,2.54,z,.176,.26,.49,ivory,.086).rotation.z=.16
b(x-.182,2.54,z,.012,.008,.356,bronze,.004)
 for(let side of [-1,1]){
 pipe(Array.from({length:15},(_,i)=>[x-.137-.012*i,1.858+i*.043,z+side*(.237-.02*Math.sin(i*.235))]),.005,bronze)
 pipe([[x-.27,2.42,z+side*.264],[x-.183,2.47,z+side*.25],[x-.189,2.608,z+side*.242],[x-.255,2.648,z+side*.231]],.005,ivory)
 }
 b(x-.243,2.456,z,.121,.028,.219,walnut,.013)
 b(x+.047,1.805,z,.09,.031,.439,leather,.012)
b(x-.451,2.21,z,.065,.47,.603,skirt,.032).rotation.z=.16
b(x-.49,2.21,z,.023,.416,.549,walnut,.011).rotation.z=.16
b(x-.52,2.34,z,.039,.04,.138,alloy,.017)
b(x-.435,1.83,z,.094,.242,.57,leather,.043)
for(let s of [-1,1]){
 pipe([[x-.219,1.823,z+s*.258],[x-.223,2.037,z+s*.278],[x-.285,2.332,z+s*.27],[x-.309,2.477,z+s*.248]],.005,ivory)
 b(x+.182,1.996,z+s*.392,.13,.028,.059,polish,.012)
}
b(x+.28,1.58,z,.14,.265,.61,leather,.05).rotation.z=.23

const place=new T.Group()
place.scale.set(.85,.716,.745); place.position.set(x*.15,.31,z*.255)
place.add(...S.children.slice(start));S.add(place);chairs.push(place)
}



let clay=new T.MeshStandardMaterial({color:0xbcbcbc,roughness:.88}),hidden=S.children.filter(o=>o.userData.hide)

// Viewpoints are in coach space, measured along the aisle from the front.
const upperCoords = Array.from({length:8},(_,i)=>[3.2-Math.floor(i/2)*2.1,2.725,i%2?.97:-.97])
const lowerCoords = chairs.map((_,i)=>[3.84-Math.floor(i/3)*.988,1.67,[-.98,.457,1.113][i%3]])
const roofParts=S.children.filter(o=>o!==banner&&o.isMesh&&o.position.y>3.39)
const curtains=[]
for(let s of [-1,1]){
 for(let i=0;i<9;i++){
  const x=4.26-i*.99
  b(x,1.97,s*1.45,.04,.87,.042,skirt)
  b(x-.41,1.51,s*1.447,.93,.033,.086,satin)
  b(x-.43,2.376,s*1.428,.855,.014,.026,white)
 }
 for(let i=0;i<4;i++){
  const x=3.2-i*2.1
  b(x-1,2.01,s*.278,.023,.825,.03,polish)
  b(x,2.4,s*.864,2.1,.052,1.16,satin)
  b(x,2.355,s*.31,2.02,.009,.011,white)
  b(x,2.403,s*.307,2.09,.052,.014,bronze)
  const bar=b(x,2.4,s*.873,2.1,.041,1.15,satin)
  curtains.push(bar)
 }
}
const deckTrim=S.children.filter(o=>o.position.y>2.34&&o.position.y<=2.41&&o.isMesh)
const chromeTrim=mat(0x7e8c9c,.95)
for(let s of [-1,1]){
}
for(let s of [-1,1]){
 b(-1,1.418,s*1.434,10.9,.414,.078,satin,.024)
 b(-1,1.638,s*1.433,10.9,.042,.108,wood,.014)
 b(-1,2.424,s*1.457,10.9,.165,.099,satin,.023)
 b(5.695,2.49,s*1.426,.097,2.22,.127,ink,.031).rotation.z=.044
 pipe([[5.71,1.41,s*1.521],[5.69,2.18,s*1.528],[5.587,3.602,s*1.482]],.046,ink)
 pipe([[6.403,1.483,s*1.485],[6.261,2.242,s*1.514],[5.751,3.603,s*1.457]],.046,ink)
}
const guardStart=S.children.length
for(let j=-12;j<=12;j++)b(j*3,.329,13,.084,.68,.083,skirt)
b(0,.536,13,75,.188,.098,polish)
b(0,.012,12.44,73,.018,.126,ivory)
const roadGroup=new T.Group;S.add(roadGroup)
for(let i=-12;i<=12;i++){
 b(i*5,.451,-5,.013,.18,.11,black,0,roadGroup)
 b(i*5,.636,-5,.097,.049,.16,led,0,roadGroup)
}
b(0,.624,-5,155,.045,.18,chromeTrim)
b(0,.484,-5,155,.024,.14,chromeTrim)
b(0,.001,-4.58,160,.006,.205,mat(0xaf6339))
S.children.slice(guardStart).forEach(o=>roadway.add(o))
// Batch static parts by material. Keep the decks and roof independently removable.
function batch(root,parts){
 const groups=new Map
 for(const o of parts){
 if(!o.isMesh||o===ground||o.userData.hide||o===banner||o.material.transparent||o.material.isShaderMaterial)continue
 const m=o.material
 if(!groups.has(m))groups.set(m,[])
 groups.get(m).push(o)
 }
 for(const [m,all] of groups){
 if(all.length<2)continue
 let vertices=0,indices=0
 for(let {geometry:g} of all){vertices+=g.attributes.position.count;indices+=g.index?.count||g.attributes.position.count}
 let out=new T.BufferGeometry(),ix=new Uint32Array(indices),i=0,j=0
 for(const [k,n] of [['position',3],['normal',3],['uv',2]])out.setAttribute(k,new T.BufferAttribute(new Float32Array(vertices*n),n))
 for(let o of all){
 let g=o.geometry;o.updateMatrix();g.applyMatrix4(o.matrix)
 for(let k of ['position','normal','uv'])if(g.attributes[k])out.attributes[k].array.set(g.attributes[k].array,i*out.attributes[k].itemSize)
 let n=g.attributes.position.count
 if(g.index)for(let v of g.index.array)ix[j++]=v+i
 else for(let v=0;v<n;v++)ix[j++]=v+i
 i+=n;root.remove(o);g.dispose()
 }
 out.setIndex(new T.BufferAttribute(ix,1))
 mesh(out,m,0,0,0,root)
 }
}
for(let deck of bays)batch(deck,deck.children)
const seatSet=new T.Group;S.add(seatSet)
for(let o of chairs){o.updateMatrix();for(let part of [...o.children]){part.applyMatrix4(o.matrix);seatSet.add(part)}S.remove(o)}
batch(seatSet,seatSet.children)
const vehicle=new T.Group
vehicle.add(...S.children.filter(o=>!roadway.has(o)&&!o.isLight))
S.add(vehicle)
for(const w of rolling)batch(w,w.children)
batch(vehicle,vehicle.children.filter(x=>!roofParts.includes(x)&&!deckTrim.includes(x)))
batch(S,S.children.filter(o=>roadway.has(o)))
batch(roadGroup,roadGroup.children)


const glow=new T.PointLight(0xffac5e,1.3,2.1);S.add(glow)
const mixes=T.MathUtils, smooth=(x,a,b)=>mixes.smoothstep(x,a,b)
const aislePath=new T.CatmullRomCurve3([[9.33,2.44,15.34],[8.61,2.342,12.39],[7.018,1.81,7.79],[5.602,1.635,4.76],[5.13,1.78,2.131],[5.11,2.151,.40],[4.154,2.835,-.022],[2.427,2.954,-.021],[.644,2.956,-.017],[-1.24,2.96,-.02],[-2.43,2.985,-.055]].map(v=>new T.Vector3(...v)))
const lowerPath=new T.CatmullRomCurve3([[-2.43,2.985,-.055],[-3.27,2.8,-.08],[-3.473,2.036,-.09],[-2.52,1.988,-.09],[.62,1.998,-.09],[2.5,1.995,-.09],[3.99,2.034,-.088]].map(v=>new T.Vector3(...v)))
const v3=(...args)=>new T.Vector3(...args)
function moveCamera(state){
 const {p,yaw=0,zoom=1,focus,deck}=state
 const orbit=state.swap?(state.swap.startOrbit||0)*(1-smooth(state.swap.t,0,.35)):(state.orbit||0)
 const pitch=state.swap?(state.swap.startPitch||0)*(1-smooth(state.swap.t,0,.35)):(state.pitch||0)
 let t=Math.min(p,10),a=smooth(t,.78,4.925)
 C.position.copy(aislePath.getPoint(t/10))
 C.rotation.order='YXZ'
 const u=1-smooth(t,.26,2.79)
 C.position.applyAxisAngle(v3(0,1,0),orbit*u)
 if(state.swap){
 const lift=Math.sin(Math.PI*state.swap.t)**2
 C.position.y+=lift*.54
 C.position.z+=lift*1.35
 }
 C.position.y+=pitch*6*u
 const approach=Math.atan2(C.position.x-mixes.lerp(.82,5.05,smooth(t,.2,3.37)),Math.max(.14,C.position.z))
 C.rotation.y=approach*(1-smooth(t,3.62,4.69))+smooth(t,4.26,5.78)*Math.PI/2
 C.rotation.x=(-Math.atan2(C.position.y-1.895,Math.hypot(C.position.x-.82,C.position.z)))*(1-a)-.045*a-.059*Math.sin(Math.PI*smooth(t,2.31,5.47))
 C.fov=33.7+43.6*a

 if(p>10){
  C.position.copy(lowerPath.getPoint(Math.min(1,(p-10)/6)))
  C.rotation.x=-.052-.326*Math.sin(Math.PI*smooth(p,10,12.8))-.071*smooth(p,12,14)
  C.rotation.y=Math.PI/2
 }
 if(focus){
  const upper=focus[0]==='U'
  let idx=upper?Number(focus.slice(1))-1:(parseInt(focus)-1)*3+'ABC'.indexOf(focus.slice(-1))
  const [x,,z]=upper?upperCoords[idx]:lowerCoords[idx]
  let f=state.blend??1
  const dest=upper?v3(x+.869,2.93,z*.923):v3(x+.034,1.947,z)
  C.position.lerp(dest,f)
  C.rotation.y=mixes.lerp(C.rotation.y,upper?Math.PI/2:(z<0?-.117:3.234),f)
  C.rotation.x=mixes.lerp(C.rotation.x,upper?-.145:-.018,f)
  C.fov=mixes.lerp(C.fov,upper?74:78,f)
 }
 C.rotation.y+=yaw
 C.rotation.x+=pitch*(1-u)
 C.zoom=zoom
}
// Select by coastal distance, elevation and population. The view direction
// follows the journey bearing so nearby destinations also have distinct skies.
const skies={beach,metro,city,ridge,hills,plain},environments=new Map()
let currentPlace='',backdrop=env
function changePlace(location){
 if(!location)return
 const {view,name,lat,lon,bearing}=location
 const id=[view,lat,lon,bearing].join(':')
 if(currentPlace===id)return
 currentPlace=id;window.placeLoaded=''
 if(!environments.has(view)){
 const tex=new T.TextureLoader().load(skies[view],()=>{
 if(backdrop===tex){window.placeLoaded=currentPlace;paintMonitor();window.showCoach?.(window.sceneState)}
 })
 tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace
 environments.set(view,tex)
 }
 backdrop=environments.get(view);if(backdrop.image?.width)window.placeLoaded=id
 paintMonitor()
 const angle={metro:3.09,beach:2.72,city:3.2,ridge:2.91,hills:2.96,plain:2.97}[view]
 S.backgroundRotation.y=S.environmentRotation.y=angle+.22*Math.sin(lon*2.19+lat*1.63+bearing)
 
 S.backgroundIntensity=view==='metro'?1.4:1.12
}
export function draw(state,grey=false){
 const {p,deck,color,overhead}=state
 const upper=deck==='upper'
 const stage=document.getElementById('stage')
 const active=state.swap||state.inMotion
 const density=state.resolution||Math.min(devicePixelRatio,1.7)
 const w=Math.min(Math.round(innerWidth*density),state.resolution?1920:active?1050:1690)
 const h=Math.round(w*stage.clientHeight/innerWidth)
 if(R.domElement.width!==w||R.domElement.height!==h)R.setSize(w,h,false)
 C.clearViewOffset();C.aspect=w/h
 moveCamera(state)
 const inside=smooth(p,3.4,5)
 const fit=mixes.lerp(Math.min(1,C.aspect/1.64,innerWidth>740?Math.max(.81,innerHeight/800):1),1,smooth(p,.2,3.6))
 C.zoom*=fit
 let offset=innerWidth>740?Math.min(.069,42/innerHeight):.004
 C.setViewOffset(w,h,0,h*(offset*(1-smooth(p,.8,3.1))+.018*inside),w,h)
 let cutRoof=overhead,cutBays=overhead&&!upper
 if(overhead){
  const top=v3(0,upper?12.08:11.25,0),endZoom=Math.min(1,C.aspect/1.58)
  if(state.lift){
   const {start,t}=state.lift
   const pull=start.focus?smooth(t,0,.34):1
   const climb=smooth(t,start.focus?.29:0,1)
   moveCamera({...start,blend:(start.blend??1)*(1-pull),yaw:start.yaw*(1-pull),pitch:start.pitch*(1-pull)})
   const base=C.position.clone()
   C.position.lerp(top,climb)
   C.position.y=base.y+(top.y-base.y)*Math.pow(climb,1.16)
   C.position.z+=(.82*Math.sin(climb*Math.PI))*smooth(climb,.22,.7)
   const end=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0,'YXZ'))
   C.quaternion.slerp(end,smooth(climb,0,.97))
   C.fov=mixes.lerp(C.fov,54,climb)
   C.zoom=mixes.lerp(C.zoom,endZoom,climb)
   cutRoof=C.position.y>3.27
   cutBays=!upper&&C.position.y>2.26
   C.setViewOffset(w,h,0,h*mixes.lerp(.018,innerWidth<=740?.015:.05,climb),w,h)
  }else{
   C.position.copy(top);C.rotation.set(-Math.PI/2,0,0)
   C.fov=54;C.zoom=endZoom
   C.setViewOffset(w,h,0,h*(innerWidth<=740?.015:.05),w,h)
  }
 }
 C.updateProjectionMatrix();C.updateMatrixWorld()
 door.position.x=-1.321*smooth(p,1.25,2.89)
 door.position.z=.078+.182*smooth(p,.96,1.64)
 sidePanes.forEach(([m,alpha])=>m.uniforms.density.value=mixes.lerp(alpha,.083,inside))

 // Drive the outgoing and incoming vehicles along the road. Switch geometry
 // outside the frustum, and rotate each wheel by the distance actually travelled.
 const swap=p<.01&&!overhead?state.swap:null
 const t=swap?.t??1,dir=swap?.sign??1
 const leaving=swap&&t<.421
 const paint=leaving?swap.from:color
 const positive=dir>0
 const runout=positive?19:35,runin=positive?35:19
 const distance=swap?(leaving?dir*runout*(t/.421)**2.55:-dir*runin*((1-t)/.579)**3.06):0
 vehicle.position.x=distance
 for(const hub of rolling)hub.rotation.z=-distance/.634
 const tint=paint==='Garnet'?0xad0a1d:paint==='Jade'?0x00725d:0x0345a5
 navy.color.setHex(tint)
 velvet.color.setHex(paint==='Garnet'?0x71212c:paint==='Jade'?0x145345:0x192f57)
 banner.present(color,swap,swap?(swap.startOrbit||0)*(1-smooth(swap.t,0,.35)):state.orbit||0,p)
 banner.visible=!overhead&&p<1.54

 lamp.position.copy(C.position);lamp.position.y=upper?3.335:2.26;lamp.position.x-=.42
 lamp.intensity=overhead?0:inside*.074
 glow.position.set(C.position.x-1.65,upper?3.33:2.27,0);glow.intensity=inside*.079
 skyLight.intensity=grey?1.12:overhead?1.15:1.09-inside*.64
 S.environmentIntensity=grey?.4:(overhead?.84:1.21-inside*.76)
 sun.intensity=grey?2.8:(overhead?1.7:2.64-inside*2.38);sun.position.set(grey?5:-3,grey?8:4,grey?5:-9)
 changePlace(state.location)
 const ready=backdrop.image?.width>0
 S.background=grey?new T.Color(0x303136):ready?backdrop:env
 S.environment=ready?backdrop:env
 for(const [m] of sidePanes)m.uniforms.reflection.value=ready?backdrop:projection
 S.overrideMaterial=grey?clay:null
 hidden.forEach(o=>o.visible=!grey)
 for(const [name,o] of Object.entries(seriesLabels))o.visible=!grey&&name===paint
 roofParts.forEach(o=>o.visible=!cutRoof)
 bays.forEach(o=>o.visible=!cutBays)
 deckTrim.forEach(o=>o.visible=!cutBays)
 // Only the cutaway view hides overhead structure
 const entries=upper?upperCoords:lowerCoords
 const points=entries.map(([x,y,z],i)=>{
  const pt=v3(x,y,z).project(C)
  return {id:upper?'U'+(i+1):Math.floor(i/3)+1+'ABC'[i%3],x:50*(pt.x+1),y:50*(1-pt.y),on:pt.z>-1&&pt.z<1}
 })
 renderPass(grey,overhead?0:inside)
 return {canvas:R.domElement,points}
}



