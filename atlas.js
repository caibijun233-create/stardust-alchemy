// LearnHarness 0.9.3 draws one Path2D per layer. Only inspect synthetic
// geometry on a bounded scratch surface, never read the user's canvas.
function starSurvey(){
 const scratch=document.createElement('canvas'),s=scratch.getContext('2d',{willReadFrequently:true})
 let previous=null
 return (canvas,m,nodes,edges,heads)=>{
  const k=m.a/devicePixelRatio
  const key=[m.a,m.e,m.f,canvas.width,canvas.height].join('/')
  if(previous?.nodes===nodes&&key===previous.key&&edges===previous.edges)return previous.points
  if(!s||k<.5||!Number.isFinite(k))return []
  const f=Math.min(1/devicePixelRatio,1250/canvas.width,850/canvas.height)
  const w=Math.ceil(canvas.width*f),h=Math.ceil(canvas.height*f)
  if(!w||!h)return []
  if(scratch.width!==w||scratch.height!==h){scratch.width=w;scratch.height=h}
  else {s.resetTransform();s.clearRect(0,0,w,h)}
  s.setTransform(m.a*f,0,0,m.d*f,m.e*f,m.f*f)
  s.fillStyle='#fff';s.fill(nodes)
  const data=s.getImageData(0,0,w,h).data
  const points=[]
  // Detect the middle scanline of each separate disk. Skip clipped/merged shapes.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const j=y*w+x
   if(data[4*j+3]<128||data[4*(j-w)+3]>=128)continue
   const start=x
   while(x<w&&data[(y*w+x)*4+3]>=128&&data[((y-1)*w+x)*4+3]<128)x++
   const mid=(start+x)>>1
   let end=y
   while(end<h&&end-y<96&&data[(end*w+mid)*4+3]>=128)end++
   const diameter=end-y
   if(diameter<5||end>=h||diameter>=96)continue
   const row=(y+end)>>1
   let a=mid,b=mid
   while(a>0&&data[(row*w+a-1)*4+3]>=128)a--
   while(b<w&&data[(row*w+b)*4+3]>=128)b++
   if(Math.abs(b-a-diameter)>1||Math.abs(a+b-start-x)>2)continue
   const u=(a+b)/2,v=(y+end)/2
   if(points.some(p=>Math.abs(p.u-u)<2&&Math.abs(p.v-v)<2))continue
   points.push({u,v,x:(u/f-m.e)/m.a,y:(v/f-m.f)/m.a,r:diameter/(2*f*m.a),degree:0})
   if(points.length>600)return []
  }
  if(edges){
   s.clearRect(-m.e/m.a,-m.f/m.a,w/(m.a*f),h/(m.a*f))
   s.lineWidth=1.45/(m.a*f);s.stroke(edges);if(heads)s.fill(heads)
   const lines=s.getImageData(0,0,w,h).data
   // Confirm that the ray follows a drawn edge before accenting it.
   points.connected=(from,to)=>{
    const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy)
    if(d<from.r+to.r+3)return false
    for(let i=0;i<=14;i++){
     const t=(from.r+1+(d-to.r-from.r-2)*i/14)/d
     const a=Math.floor((m.e+(from.x+dx*t)*m.a)*f),b=Math.floor((m.f+(from.y+dy*t)*m.a)*f)
     const j=4*(a+b*w)+3
     if(![j,j-4,j+4,j-4*w,j+4*w].some(q=>lines[q]>24))return false
    }
    return true
   }
   for(const p of points){
    const r=p.r*f*m.a+3
    let prev=false
    for(let i=0;i<=64;i++){
     const angle=i*Math.PI/32,x=Math.floor(p.u+r*Math.cos(angle)),y=Math.floor(p.v+r*Math.sin(angle))
     const on=x>=0&&x<w&&y>=0&&y<h&&lines[(y*w+x)*4+3]>50
     if(i&&on&&!prev)p.degree++
     prev=on
    }
   }
  }
  previous={key,nodes,edges,points}
  return points
 }
}
function constellation(canvas){
 const c=canvas.getContext('2d')
 if(!c)return ()=>{}
 const {stroke,fill,clearRect,createRadialGradient,drawImage,fillText,restore}=c
 let phase='',hover=null,edges=null,heads=null,points=[],pending=[],occupied=[],highlight=false
 const survey=starSurvey()
 const crown=document.createElement('span')
 crown.className='sa-crown';crown.hidden=true;crown.setAttribute('aria-hidden','true')
 function placeCrown(x,y,r){
  const m=c.getTransform(),d=devicePixelRatio
  crown.style.left=(canvas.offsetLeft+(m.a*x+m.e)/d)+'px'
  crown.style.top=(canvas.offsetTop+(m.d*y+m.f)/d)+'px'
  crown.style.width=(2*r*m.a/d+22)+'px'
  crown.hidden=false
 }
 function paint(fn){c.save();try{return fn()}finally{restore.call(c)}}
 function star(x,y,r,n,color){
  const p=new Path2D()
  for(let i=0;i<n*2;i++){
   const a=i*Math.PI/n,d=i%2?r*.26:i%4&&n===8?r*.64:r
   p.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
  }
  p.closePath();c.fillStyle=color;fill.call(c,p)
 }
 function flush(){
  if(!pending.length)return
  const m=c.getTransform(),k=m.a/devicePixelRatio
  const list=pending;pending=[]
  const byX=new Map()
  for(const p of points){
   const x=Math.round(p.x*k)
   if(!byX.has(x))byX.set(x,[])
   byX.get(x).push(p)
  }
  for(const entry of list){
   const x=Math.round(entry.x*k)
   for(let j=x-1;j<=x+1;j++)for(const p of byX.get(j)||[]){
    if(Math.abs((entry.y-p.y-p.r-2.9)*k)<2)entry.rank=p.degree
   }
  }
  list.sort((a,b)=>b.rank-a.rank)
  paint(()=>{
   const px=1/k
   c.lineJoin='round';c.lineWidth=3*px;c.strokeStyle='#17171bed'
   for(const e of list){
    const {x,y,lines,focus,cluster}=e
    let step=e.step
    if(focus&&step*k<17){
     c.font=c.font.replace(/[\d.]+px/,(13*px)+'px');step=17*px
    }
    if(!focus&&!cluster&&step*k<12)continue
    const width=Math.max(...lines.map(l=>c.measureText(l).width))
    const left=(4*devicePixelRatio-m.e)/m.a,right=(canvas.width-4*devicePixelRatio-m.e)/m.a
    const top=(4*devicePixelRatio-m.f)/m.a,bottom=(canvas.height-4*devicePixelRatio-m.f)/m.a
    const w=Math.min(width,right-left),h=step*lines.length
    if(w<=0||x<left||x>right||y>bottom+h||y<top-h)continue
    const cx=Math.max(left+w/2,Math.min(right-w/2,x))
    let cy=y-(cluster?step/2:0)
    if(focus&&cy+h>bottom)cy=Math.max(top,hover.y-hover.r-h-5*px)
    const rect={l:cx-w/2-4*px,r:cx+w/2+4*px,t:cy-2*px,b:cy+h+2*px}
    if(!focus&&(cy<top||cy+h>bottom||occupied.some(o=>o.r>rect.l&&o.l<rect.r&&o.b>rect.t&&o.t<rect.b)))continue
    occupied.push(rect)
    if(focus){
     c.fillStyle='#19191af5';c.fillRect(rect.l,rect.t,rect.r-rect.l,rect.b-rect.t)
    }
    c.fillStyle=focus?'#ffe6ae':cluster?'#e6cc96':'#dfd8c9'
    lines.forEach((line,i)=>{
     const yy=cy+i*step+(cluster?step/2:0)
     c.strokeText(line,cx,yy,w);fillText.call(c,line,cx,yy,w)
    })
   }
  })
 }
 const hooks={
  clearRect(...args){
   if(!crown.hidden)queueMicrotask(()=>{if(!hover)crown.hidden=true})
   phase='start';hover=edges=heads=null;highlight=false;pending=[];occupied=[];points=[]
   return clearRect.apply(c,args)
  },
  drawImage(image,...args){
   if(phase!=='start'||args.length!==4||!(image instanceof HTMLCanvasElement))return drawImage.apply(c,arguments)
   return paint(()=>{c.globalAlpha*=.115;drawImage.call(c,image,...args)})
  },
  fillText(label,x,y){
   if(phase!=='labels'||c.textAlign!=='center'||!['middle','top'].includes(c.textBaseline))return fillText.apply(c,arguments)
   const step=parseFloat(c.font.match(/[\d.]+(?=px)/)?.[0]||'14')*1.3
   const prev=pending.at(-1)
   if(prev&&prev.x===x&&Math.abs(prev.y+prev.lines.length*step-y)<.01)prev.lines.push(label)
   else pending.push({x,y,step,lines:[label],focus:highlight,cluster:c.textBaseline==='middle',rank:0})
  },
  restore(){flush();highlight=false;return restore.call(c)},
  stroke(path,...args){
   if(phase!=='start'||!(path instanceof Path2D)||c.lineCap!=='round')return stroke.call(c,...arguments)
   phase='heads';edges=path
   return paint(()=>{c.strokeStyle='#bc9d6a';c.globalAlpha*=.78;c.lineWidth*=.85;stroke.call(c,path,...args)})
  },
  createRadialGradient(x,y,r,x2,y2,r2){
   if(phase==='labels'&&x===x2&&y===y2&&r>0&&Math.abs(r2-1.7*r)<.001)hover={x,y,r}
   return createRadialGradient.apply(c,arguments)
  },
  fill(path,...args){
   if(path instanceof Path2D){
    if(phase==='heads'){
     phase='nodes';heads=path
     return paint(()=>{c.fillStyle='#bca16d';fill.call(c,path,...args)})
    }
    if(phase==='nodes'||phase==='start'){
     phase='labels'
     return paint(()=>{
      const m=c.getTransform(),px=devicePixelRatio/m.a
      c.fillStyle='#dfc48c';fill.call(c,path,...args)
      try{points=survey(canvas,m,path,edges,heads)}catch{points=[]}
      for(const {x,y,r,degree} of points){
       if(r<3*px)continue
       const core=degree>=4,disk=new Path2D()
       disk.arc(x,y,r,0,2*Math.PI)
       c.fillStyle='#211f1d';fill.call(c,disk)
       if(degree<2){
        c.strokeStyle='#967b4d';c.lineWidth=.85*px;stroke.call(c,disk)
        const seed=new Path2D()
        seed.arc(x,y,Math.max(1.9*px,r*.41),0,Math.PI*2)
        c.fillStyle='#dcc18c';fill.call(c,seed)
        continue
       }
       c.strokeStyle=core?'#d8b470':'#997c4f';c.lineWidth=.85*px;stroke.call(c,disk)
       star(x,y,r*(core?1.55:1.18),core?8:4,core?'#ffe6a8':'#eace91')
      }
     })
    }
   }
   const result=fill.apply(c,arguments)
   if(path==='evenodd'&&hover){
    highlight=true
    const {x,y,r}=hover
    paint(()=>{
     const px=devicePixelRatio/c.getTransform().a
     placeCrown(x,y,r)
     if(edges&&points.connected&&points.length){
      const rays=new Path2D()
      for(const p of points)if(points.connected(hover,p)){
       const d=Math.hypot(p.x-x,p.y-y)
       rays.moveTo(x+(p.x-x)*r/d,y+(p.y-y)*r/d)
       rays.lineTo(p.x-(p.x-x)*p.r/d,p.y-(p.y-y)*p.r/d)
      }
      c.strokeStyle='#e7c585';c.lineWidth=1.35*px;stroke.call(c,rays)
     }else if(edges){
      const fade=createRadialGradient.call(c,x,y,r,x,y,r+142*px)
      fade.addColorStop(0,'#ffe2a1');fade.addColorStop(1,'#ffe2a100')
      c.strokeStyle=fade;c.lineWidth=1.4*px;stroke.call(c,edges)
     }
     const dial=new Path2D(),radius=r+4*px
     dial.arc(x,y,radius,.86*Math.PI,2.14*Math.PI)
     for(let i=0;i<24;i++){
      const a=i*Math.PI/12,u=Math.cos(a),v=Math.sin(a)
      if(v>.43)continue
      const outer=radius+(i%6===0?5:i%3===0?3:1.5)*px
      dial.moveTo(x+radius*u,y+radius*v);dial.lineTo(x+outer*u,y+outer*v)
     }
     c.strokeStyle='#c5a66a';c.lineWidth=.85*px;stroke.call(c,dial)
     star(x,y,radius,8,'#fff0c2')
    })
   }
   return result
  }
 }
 if(Object.keys(hooks).some(k=>Object.hasOwn(c,k)))return ()=>{}
 canvas.after(crown)
 Object.assign(c,hooks);canvas.classList.add('sa-atlas')
 return ()=>{crown.remove();for(const k in hooks)if(c[k]===hooks[k])delete c[k];canvas.classList.remove('sa-atlas')}
}

