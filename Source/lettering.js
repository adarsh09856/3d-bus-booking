import * as T from './three.mjs'

// Condensed display lettering. The bottom hinge and the bevel are in local glyph space.
const forms={
 M:[88,'0 0 0 100 25 100 44 54 63 100 88 100 88 0 66 0 66 57 51 18 37 18 22 57 22 0'],
 I:[23,'0 0 0 100 23 100 23 0'],
 D:[68,'0 0 0 100 29 100 Q 68 100 68 63 68 37 Q 68 0 29 0','23 19 29 19 Q 45 19 45 37 45 63 Q 45 81 29 81 23 81'],
 N:[68,'0 0 0 100 21 100 46 47 46 100 68 100 68 0 47 0 22 53 22 0'],
 G:[70,'70 68 47 68 Q 47 82 35 82 Q 23 82 23 64 23 36 Q 23 18 35 18 Q 48 18 48 34 48 40 34 40 34 57 70 57 70 34 Q 70 -1 35 -1 Q 0 -1 0 36 0 64 Q 0 101 35 101 Q 70 101 70 68'],
 H:[68,'0 0 0 100 23 100 23 61 45 61 45 100 68 100 68 0 45 0 45 41 23 41 23 0'],
 T:[66,'0 80 0 100 66 100 66 80 44 80 44 0 22 0 22 80'],
 A:[74,'0 0 23 100 51 100 74 0 51 0 48 18 26 18 23 0','29 36 45 36 37 78'],
 R:[69,'0 0 0 100 35 100 Q 67 100 67 69 Q 67 49 52 41 70 0 45 0 31 36 23 36 23 0','23 54 32 54 Q 45 54 45 68 Q 45 81 32 81 23 81'],
 E:[59,'0 0 0 100 59 100 59 81 23 81 23 61 54 61 54 42 23 42 23 19 59 19 59 0'],
 J:[58,'0 36 20 36 20 29 Q 20 18 28 18 Q 36 18 36 30 36 100 58 100 58 30 Q 58 -1 28 -1 Q 0 -1 0 29']
}
function outline(path,s){
 const tokens=s.split(' ');let n=0
 const v=()=>parseFloat(tokens[n++])*.01
 path.moveTo(v(),v())
 while(n<tokens.length){
 if(tokens[n]==='Q'){n++;path.quadraticCurveTo(v(),v(),v(),v())}
 else path.lineTo(v(),v())
 }
 path.closePath();return path
}
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>x*x*(3-2*x)
export function createLetters(){
 const root=new T.Group(),geometry={},words={}
 for(const [name,tone] of Object.entries({Midnight:0x165ab6,Garnet:0xc62a3a,Jade:0x08826c})){
 const group=new T.Group();root.add(group);words[name]=group
 const face=new T.MeshStandardMaterial({color:tone,roughness:.32,metalness:.22})
 face.emissive.copy(face.color).multiplyScalar(.21)
 const edge=face.clone();edge.color.multiplyScalar(.36);edge.emissive.multiplyScalar(.34)
 let x=0
 for(let letter of name.toUpperCase()){
 const [width,outer,...holes]=forms[letter]
 if(!geometry[letter]){
 const shape=outline(new T.Shape(),outer)
 for(const p of holes)shape.holes.push(outline(new T.Path(),p))
 geometry[letter]=new T.ExtrudeGeometry(shape,{depth:.093,bevelEnabled:true,bevelSegments:2,bevelSize:.006,bevelThickness:.006,curveSegments:10})
 }
 const piece=new T.Mesh(geometry[letter],[face,edge])
 piece.position.x=x;group.add(piece);x+=width*.01+.056
 }
 const span=x-.056
 for(let letter of group.children)letter.position.x-=span/2
 group.scale.set((name==='Jade'?12.6:16.94)/span,6.86,6.45)
 }
 function pose(name,progress,sign,exit){
 const group=words[name];group.visible=true
 group.position.x=-1.35+sign*(exit?progress**2:-((1-progress)**2))*3.9
 group.children.forEach((m,i)=>{
 let delay=(sign>0?i:group.children.length-1-i)/(group.children.length-1)
 const f=clamp((progress-.39*delay)/.61)
 const fold=exit?ease(f):Math.pow(1-f,3)*Math.cos(f*3.75)
 m.rotation.x=-fold*1.54
 m.position.y=-fold*.15
 m.visible=fold<.995
 })
 }
 root.present=(color,swap,orbit,p)=>{
 for(const w of Object.values(words))w.visible=false
 const a=.44+orbit*.94
 root.rotation.y=a
 root.position.set(.36-8.1*Math.sin(a),.06-7.3*ease(clamp((p-.1)/1.43)),-8.1*Math.cos(a))
 root.visible=p<1.54
 if(swap){
 const {t,from,sign}=swap
 if(t<.55)pose(from,clamp(t/.55),sign,true)
 if(t>.335)pose(color,clamp((t-.335)/.64),sign,false)
 }else pose(color,1,1,false)
 }
 return root
}



