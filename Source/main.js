import {draw} from './coach3d.js'
let previous=[]
window.refreshPins=()=>window.drawPins(previous)
window.showCoach=state=>{
 if(!window.skyReady)return
 let {canvas,points}=draw(state)
 if(!canvas.parentNode)document.getElementById('stage').append(canvas)
 previous=points;window.refreshPins()
}
function ready(){
 if(!window.skyReady)return requestAnimationFrame(ready)
 window.showCoach(window.sceneState)
 document.body.classList.add('ready')
}
ready()
export {draw}
