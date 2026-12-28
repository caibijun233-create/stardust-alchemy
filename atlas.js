// LearnHarness 0.9.3 batches shafts, arrowheads and node disks separately.
// Scope all overrides to the home graph instance. Never patch a prototype.
function constellation(canvas){
 const c=canvas.getContext('2d')
 if(!c || ['stroke','fill','clearRect','createRadialGradient'].some(k=>Object.hasOwn(c,k)))return ()=>{}
 const {stroke,fill,clearRect,createRadialGradient}=c
 let phase='',hover=null
 function paint(fn){
  c.save()
  try{return fn()}finally{c.restore()}
 }
 const hooks={
  clearRect(...args){
   phase='start';hover=null
   return clearRect.apply(c,args)
  },
  stroke(path,...args){
   if(phase!=='start'||!(path instanceof Path2D)||c.lineCap!=='round')return stroke.call(c,...arguments)
   phase='heads'
   return paint(()=>{
    c.strokeStyle='#aa9266';c.globalAlpha*=.73
    c.lineWidth*=.85
    stroke.call(c,path,...args)
   })
  },
  createRadialGradient(x,y,r,x2,y2,r2){
   if(phase==='labels'&&x===x2&&y===y2&&r>0&&Math.abs(r2-1.7*r)<.001)hover={x,y,r}
   return createRadialGradient.apply(c,arguments)
  },
  fill(path,...args){
   if(path instanceof Path2D){
    if(phase==='heads'){
     phase='nodes'
     return paint(()=>{c.fillStyle='#bca16d';fill.call(c,path,...args)})
    }
    if(phase==='nodes'||phase==='start'){
     phase='labels'
     return paint(()=>{
      const scale=Math.abs(c.getTransform().a)||1
      c.strokeStyle='rgba(197,166,106,.32)'
      c.lineWidth=2.6*devicePixelRatio/scale
      stroke.call(c,path)
      c.fillStyle='#ecd49c'
      fill.call(c,path,...args)
     })
    }
   }
   const result=fill.apply(c,arguments)
   if(path==='evenodd'&&hover){
    const {x,y,r}=hover;hover=null
    paint(()=>{
     c.translate(x,y)
     const px=devicePixelRatio/(Math.abs(c.getTransform().a)||1)
     const radius=r+4*px
     const dial=new Path2D()
     dial.arc(0,0,radius,.86*Math.PI,2.14*Math.PI)
     for(let i=0;i<24;i++){
      const a=i*Math.PI/12,u=Math.cos(a),v=Math.sin(a)
      if(v>.43)continue;const outer=radius+(i%6===0?5:i%3===0?3:1.5)*px
      dial.moveTo(radius*u,radius*v);dial.lineTo(outer*u,outer*v)
     }
     c.strokeStyle='#c5a66a';c.lineWidth=.85*px;stroke.call(c,dial)
     const star=new Path2D()
     for(let i=0;i<8;i++){
      const a=i*Math.PI/4,d=i%2?r*.38:i===2?r:radius
      star.lineTo(Math.cos(a)*d,Math.sin(a)*d)
     }
     star.closePath();c.fillStyle='#fff0c2';fill.call(c,star)
    })
   }
   return result
  }
 }
 Object.assign(c,hooks)
 canvas.classList.add('sa-atlas')
 return ()=>{
  for(const k in hooks)if(c[k]===hooks[k])delete c[k]
  canvas.classList.remove('sa-atlas')
 }
}

