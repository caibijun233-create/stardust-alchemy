function flight(pic,box,art){
 const mq=matchMedia('(prefers-reduced-motion: reduce)')
 let dead=false,stop=()=>{}
 function sync(){
  stop();stop=()=>{}
  if(!dead&&!mq.matches&&document.documentElement.dataset.saMotion!=='off'&&box.classList.contains('sa-with')&&pic.isConnected)
   stop=wind(pic)
 }
 async function check(){
  await pic.decode()
  if(dead||pic.naturalWidth!==1536||art.length<1800000)return
  const digest=await crypto.subtle.digest('SHA-256',Uint8Array.from(atob(art),c=>c.charCodeAt(0)))
  if(dead||Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!=='de86606292fe3df4c7c2dbf6fdb6a411ab81a2094d838e89a70adc2a88b0ec41')return
  document.addEventListener('sa-motion',sync);mq.addEventListener('change',sync);sync()
 }
 if(art)check().catch(()=>{})
 return ()=>{dead=true;document.removeEventListener('sa-motion',sync);mq.removeEventListener('change',sync);stop()}
}
function wind(pic,box=null,practice=false){
 const wrap=document.createElement('div'),canvas=document.createElement('canvas')
 wrap.className='sa-art sa-flight';wrap.setAttribute('aria-hidden','true')
 canvas.width=1152;canvas.height=768;wrap.append(canvas)
 if(box){
  canvas.width=canvas.height=768
  wrap.className='sa-plate'
  wrap.style.filter=getComputedStyle(box,'::before').filter
 }
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false})
 if(!gl)return ()=>{}
 const program=gl.createProgram()
 function shader(type,src){
  const sh=gl.createShader(type)
  gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src)
  gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 if(box) plateShaders(shader,gl,practice)
 else {
 shader(gl.VERTEX_SHADER,`
 out vec2 uv;
 uniform float t;
 uniform vec4 motion;
 uniform float strength;
 float breeze(float phase){
  return sin(phase+.36*sin(t*.49))+.19*sin(phase*1.84)+motion.z*.55*sin(phase+.8);
 }
 float zone(vec2 p,vec2 center,vec2 size){
  return 1.-smoothstep(.4,1.,length((p-center)/size));
 }
 void main(){
  int i=gl_VertexID;
  int k=i%6;
  vec2 p=vec2((i/6)%128,(i/6)/128)*6.;
  if(k==1||k==2||k==4)p.x+=6.;
  if(k==2||k==4||k==5)p.y+=6.;
  uv=p/vec2(768.,512.);
  float x=p.x;
  // Keep the etched orbit still around the moving figure.
  vec2 q=p-vec2(355.,245.);
  float body=max(zone(p,vec2(310,221),vec2(286,330)),
                 zone(p,vec2(377,95),vec2(151,147)));
  body=max(body,zone(p,vec2(428,336),vec2(194,186)));
  float shaft=abs(p.y-228.-(x-110.)*.39);
  body=max(body,(1.-smoothstep(15.,47.,shaft))*smoothstep(70.,108.,x)*(1.-smoothstep(484.,539.,x)));
  body=max(body,zone(p,vec2(586,390),vec2(111,68)));
  float wave=breeze(t*1.58-x*.021);
  float hair=zone(p,vec2(421,196),vec2(120,40))*smoothstep(300.,445.,x);
  float ribbon=zone(p,vec2(422,81),vec2(90,41))*smoothstep(354.,450.,x);
  float hem=zone(p,vec2(467,296),vec2(126,69))*smoothstep(332.,496.,x);
  float bow=zone(p,vec2(359,233),vec2(40,18));
  float broom=zone(p,vec2(604,395),vec2(102,64))*smoothstep(506.,655.,x);
  p.y+=hair*7.*wave+ribbon*6.*breeze(t*1.58-x*.021+.6)+hem*5.*breeze(t*1.58-x*.021-1.)+bow*1.8*wave+broom*2.8*breeze(t*1.58-x*.021-1.45);
  p.x+=zone(p,vec2(215,207),vec2(22,31))*2.5*sin(t*1.7)+hem*2.*wave;
  float bank=.013*motion.w+.005*sin(t*.77);
  p+=body*(motion.xy+vec2(-q.y,q.x)*bank+vec2(-3.*motion.w,7.*motion.w+3.*sin(t*.79)));
  p=mix(uv*vec2(768.,512.),p,strength);
  gl_Position=vec4(p/vec2(384.,-256.)+vec2(-1.,1.),0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 in vec2 uv;uniform sampler2D art;out vec4 color;
 void main(){color=texture(art,uv);}`)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const tex=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic)
 gl.generateMipmap(gl.TEXTURE_2D)
 const strength=gl.getUniformLocation(program,'strength')
 const time=gl.getUniformLocation(program,'t')
 const motion=gl.getUniformLocation(program,'motion')
 let frame=0,last=null,visible=false,ended=false,elapsed=0
 let x=0,y=0,tx=0,ty=0,glide=18+Math.random()*12,gust=4+Math.random()*5
 function aim(e){
  tx=e.clientX/innerWidth*2-1
  ty=e.clientY/innerHeight*2-1
 }
 function center(){tx=ty=0}
 window.addEventListener('pointermove',aim,{passive:true})
 window.addEventListener('blur',center)
 document.documentElement.addEventListener('pointerleave',center)
 function draw(now){
  if(ended||!visible||document.hidden)return
  if(last===null||now-last>=40){
   const dt=last===null?0:Math.min(.1,(now-last)*.001)
   const amount=document.documentElement.dataset.saMotion==='soft'?.48:1
   gl.uniform1f(strength,amount)
   elapsed+=dt*(amount===1?1:.76)
   const smooth=1-Math.exp(-dt*3.4)
   x+=(tx-x)*smooth;y+=(ty-y)*smooth
   if(elapsed>glide+7)glide=elapsed+22+Math.random()*19
   if(elapsed>gust+5)gust=elapsed+6+Math.random()*9
   const phase=Math.max(0,(elapsed-glide)/7)*Math.PI
   const dip=Math.sin(phase*2)*Math.sin(phase)
   const wind=Math.sin(Math.max(0,elapsed-gust)*Math.PI/5)**2
   gl.uniform4f(motion,x*5,y*4,wind,dip)
   wrap.style.transform='translate('+(-2*x*amount)+'px,'+(-1.6*y*amount)+'px)'
   wrap.style.setProperty('--dust-x', (x*1.25-dip*.5)+'%')
   wrap.style.setProperty('--dust-y', (y*1.3+dip*1.9+.58*Math.sin(elapsed*.79))+'%')
   gl.uniform1f(time,elapsed);gl.drawArrays(gl.TRIANGLES,0,box?96*96*6:128*86*6);last=now
  }
  frame=requestAnimationFrame(draw)
 }
 function resume(){
  cancelAnimationFrame(frame);last=null
  wrap.classList.toggle('sa-paused',!visible||document.hidden)
  draw(performance.now())
 }
 if(!box) for(const [x,y] of [[11.7,12],[69.3,47],[89.5,75.5],[71,89],[83,81],[80,76],[85,83],[81,84]]){
  const dot=document.createElement('i')
  dot.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+wrap.children.length*1.37+'s'
  wrap.append(dot)
 }
 if(box){box.prepend(wrap);box.classList.add('sa-moving')}
 else {pic.after(wrap);pic.classList.add('sa-ground')}
 const resize=new ResizeObserver(()=>{
  if(ended||!wrap.clientWidth)return
  const ratio=box?1:1.5
  const width=Math.min(box?768:1152,Math.ceil(wrap.clientWidth*devicePixelRatio/6)*6)
  if(width!==canvas.width){
   canvas.width=width;canvas.height=Math.round(width/ratio)
   gl.viewport(0,0,canvas.width,canvas.height)
   resume()
  }
 })
 resize.observe(wrap)
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume()})
 io.observe(wrap);document.addEventListener('visibilitychange',resume)
 function dispose(){
  if(ended)return
  ended=true;resize.disconnect();io.disconnect();cancelAnimationFrame(frame)
  document.removeEventListener('visibilitychange',resume)
  window.removeEventListener('pointermove',aim)
  window.removeEventListener('blur',center)
  document.documentElement.removeEventListener('pointerleave',center)
  wrap.remove();box?.classList.remove('sa-moving');pic.classList.remove('sa-ground')
  gl.deleteTexture(tex);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()
 }
 canvas.addEventListener('webglcontextlost',dispose,{once:true})
 return dispose
}

// Coordinates in the two 450-unit panels of pair.png.
function plateShaders(shader,gl,practice){
 shader(gl.VERTEX_SHADER,`
 out vec2 uv;
 uniform float t;
 uniform vec4 motion;
 uniform float strength;
 float maskAt(vec2 p,vec2 c,vec2 r){return 1.-smoothstep(.25,1.,length((p-c)/r));}
 void main(){
  int i=gl_VertexID,k=i%6;
  vec2 p=vec2((i/6)%96,(i/6)/96);
  if(k==1||k==2||k==4)p.x+=1.;
  if(k==2||k==4||k==5)p.y+=1.;
  p*=450./96.;
  uv=p;
  float wave=t*1.65-p.x*.029+.28*sin(t*.61);
  float gust=1.+motion.z*.42;
  float hair=maskAt(p,vec2(325,190),vec2(95,39));
  float hat=maskAt(p,vec2(336,90),vec2(53,30));
  float hem=maskAt(p,vec2(333,303),vec2(98,63));
  float braid=maskAt(p,vec2(189,207),vec2(14,31));
  p.y+=gust*(hair*4.*sin(wave)+hat*3.*sin(wave+.55)+hem*3.7*sin(wave-.9));
  p.x+=gust*(braid*2.*sin(wave-.65)+hem*1.6*cos(wave));
  ${practice?`
  p.y+=maskAt(p,vec2(110,239),vec2(17,7))*1.2*sin(2.6*t+(p.x-110.)*.18);
  `:`
  p.y+=maskAt(p,vec2(122,148),vec2(18,25))*3.*sin(t*1.3);
  p.y+=maskAt(p,vec2(97,179),vec2(22,9))*1.5*sin(t*1.65);
  `}
  float body=maskAt(p,vec2(223,218),vec2(238,280));
  p+=body*(motion.xy*.62+vec2(0.,2.8*sin(.86*t)+motion.w*3.));
  p=mix(uv,p,strength);
  gl_Position=vec4(p/vec2(225.,-225.)+vec2(-1.,1.),0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 in vec2 uv;uniform sampler2D art;uniform float t;out vec4 color;
 void main(){
  vec2 p=uv;
  float light=1.;
  ${practice?`
  float phase=fract(t/4.8);
  float fall=smoothstep(.48,.65,phase);
  if(abs(p.x-109.5)<4.7&&p.y>176.&&p.y<197.){
   float scale=.04+.96*smoothstep(.08,.43,phase)*(1.-smoothstep(.57,.65,phase));
   vec2 drop=(p-vec2(109.5,181.+5.*scale+10.*fall))/scale;
   p=abs(drop.x)<4.6&&abs(drop.y)<8.?vec2(109.5,186.)+drop:vec2(100.,187.);
  }
  light+=.65*exp(-abs(phase-.72)*23.)*(1.-smoothstep(3.,19.,distance(uv,vec2(110,235))));
  `:`
  light+=(.36*sin(t*1.6)-.08)*(1.-smoothstep(8.,28.,distance(p,vec2(122,149))));
  light+=.5*sin(t*2.2)*(1.-smoothstep(3.,11.,distance(p,vec2(152,202))));
  `}
  light+=.35*sin(t*1.8)*(1.-smoothstep(4.,15.,distance(p,vec2(66,80))));
  color=texture(art,vec2((p.x+${practice?'450.':'0.'})/900.,p.y/450.))*vec4(vec3(light),1.);
 }`)
}
