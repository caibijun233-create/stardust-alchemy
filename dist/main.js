export function activate(ctx){
 const view=readingPanel(ctx)
 const undoLanguage=supplement(ctx)
 const root=document.documentElement
 root.classList.add('sa093')
 const unmark=markEmpty()
 let current=null,art='',hidden=false,alive=true,rev=0,cleanup=()=>{}
 let graph=null,release=()=>{}
 const refresh=()=>{
  view.mount()
  const next=document.querySelector('[data-testid="home-mode-switch"]')?
   document.querySelector('.relative.h-full.w-full > canvas.block.h-full.w-full.touch-none:first-child'):null
  if(next!==graph){
   release();graph=next;release=graph?constellation(graph):()=>{}
  }
  const box=document.querySelector('[data-testid="home-mode-switch"]')?document.querySelector('.flex.flex-col.items-center.gap-3.text-center.text-muted-foreground:has(>svg.size-10)'):null
  if(current===box)return
  cleanup();current=box
  if(!box)return
  const stage=box.parentElement,tools=document.createElement('div'),pic=new Image(),pick=document.createElement('input'),add=document.createElement('button'),toggle=document.createElement('button')
  stage.classList.add('sa-stage');tools.className='sa-tools';pic.className='sa-art';pic.alt='';pick.type='file';pick.accept='image/png';pick.hidden=true
  add.type=toggle.type='button'
  let land=()=>{};const render=()=>{land()
   if(art)pic.src='data:image/png;base64,'+art
   add.textContent=art?'更换插画':'＋ 导入魔女插画'
   toggle.hidden=!art;toggle.textContent=hidden?'显示插画':'隐藏插画'
   box.classList.toggle('sa-with',!!art&&!hidden);land=hidden?()=>{}:flight(pic,box,art)
  }
  add.onclick=()=>pick.click()
  toggle.onclick=()=>{hidden=!hidden;render()}
  pick.onchange=async()=>{
   const f=pick.files[0];if(!f)return
   pick.value=''
   if(f.size>4400000||f.type!=='image/png'){add.textContent='请选择 4 MB 内的 PNG';return}
   add.disabled=true
   try{
    const data=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(f)})
    const test=new Image();test.src='data:image/png;base64,'+data;await test.decode()
    if(test.width>4096||test.height>4096)throw Error()
    if(!alive||current!==box)return;rev++;add.textContent='保存中…'
    await ctx.call('beginArt',null)
    for(let i=0;i<data.length;i+=48000)await ctx.call('partArt',data.slice(i,i+48000))
    await ctx.call('finishArt',null)
    if(!alive)return
    art=data;hidden=false
    if(current===box)render()
    else {cleanup();current=null;refresh()}
   }catch{add.textContent='未保存，点击重试'}finally{add.disabled=false}
  }
  render();tools.append(add,toggle,pick);box.append(pic,tools);view.mount()
  cleanup=()=>{land();stage.classList.remove('sa-stage');box.classList.remove('sa-with');tools.remove();pic.remove()}
 }
 let frame=0
 const obs=new MutationObserver(records=>{
  if(frame)return
  if(records.every(r=>r.type==='childList'&&r.target.closest?.('[data-transcript-row],.cm-content,.fc-root')))return
  frame=requestAnimationFrame(()=>{frame=0;refresh()})
 })
 obs.observe(document.body,{childList:true,subtree:true})
 obs.observe(root,{attributes:true,attributeFilter:['lang','data-lh-zh-pack']});refresh()
 ctx.call('getArt',null).then(v=>{if(alive&&v&&!rev){art=v;cleanup();current=null;refresh()}}).catch(()=>{})
 ctx.cleanup(()=>{alive=false;view.dispose();unmark();undoLanguage();obs.disconnect();cancelAnimationFrame(frame);release();cleanup();root.classList.remove('sa093')})
}

// LearnHarness 0.9.3 batches shafts, arrowheads and node disks separately.
// Scope all overrides to the home graph instance. Never patch a prototype.



function readingPanel(ctx){
 const root=document.documentElement
 const trigger=document.createElement('button'),panel=document.createElement('div')
 trigger.type='button';trigger.className='sa-reading-button'
 trigger.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 3h16v18H4zM7 8h10M7 12h7M7 16h5M2 3h20M2 21h20"/></svg><span></span>'
 panel.id='sa-reading';panel.popover='auto';panel.setAttribute('role','dialog')
 trigger.popoverTargetElement=panel
 document.body.append(panel)
 panel.innerHTML='<header><strong></strong><button type="button" class="sa-dismiss">×</button></header><fieldset><legend></legend><div><button data-look="folio"></button><button data-look="quiet"></button><button data-look="plain"></button></div></fieldset><label><span></span><output></output><input type="range" min="14" max="22" step="1"></label><label><input type="checkbox"><span></span></label><footer><button type="button"></button><small role="status"></small></footer>'
 const q=s=>panel.querySelector(s),size=q('[type=range]'),notes=q('[type=checkbox]'),status=q('small')
 const modes=[...panel.querySelectorAll('[data-look]')]
 const defaults={look:'folio',size:16,notes:true}
 let value={...defaults},dirty=false,live=true,lang,queue=Promise.resolve(),revision=0
 function apply(){
  root.dataset.saLook=value.look
  root.classList.toggle('sa-no-notes',!value.notes)
  root.style.setProperty('--sa-reading-size',value.size+'px')
  size.value=value.size;notes.checked=value.notes;notes.parentElement.hidden=value.look!=='folio';q('output').textContent=value.size+' px'
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.look===value.look)))
 }
 function mount(){
  const anchor=document.querySelector('[data-testid=settings-entry]')
  if(anchor&&anchor.parentElement!==trigger.parentElement)anchor.after(trigger)
  if(!anchor&&trigger.isConnected)trigger.remove()
  const tools=document.querySelector('.sa-stage .sa-tools,#sa-reading .sa-tools')
  const box=document.querySelector('.sa-stage .sa-art')?.parentElement
  if(tools&&box){
   if(anchor&&tools.parentElement!==panel)q('footer').before(tools)
   if(!anchor&&tools.parentElement!==box)box.append(tools)
  }
  const zh=root.lang.toLowerCase().startsWith('zh')||root.hasAttribute('data-lh-zh-pack')
  if(lang===zh)return
  lang=zh
  const t=zh?['阅读外观','卷面','手稿','素纸','夜读','正文字号','显示天文边注','恢复默认','关闭']:['Reading','Page','Manuscript','Paper','Night','Text size','Margin drawings','Reset','Close']
  trigger.lastElementChild.textContent=t[0];trigger.title=q('strong').textContent=t[0];trigger.setAttribute('aria-label',t[0]);panel.setAttribute('aria-label',t[0])
  q('legend').textContent=t[1];modes.forEach((b,i)=>b.textContent=t[i+2])
  q('label span').textContent=t[5];q('label:last-of-type span').textContent=t[6]
  q('footer button').textContent=t[7];q('.sa-dismiss').setAttribute('aria-label',t[8])
 }
 function save(){
  dirty=true;apply()
  const data={...value},rev=++revision
  status.textContent=lang?'保存中…':'Saving…'
  queue=queue.then(()=>ctx.call('saveAppearance',data)).then(()=>{
   if(live&&rev===revision)status.textContent=lang?'已保存':'Saved'
  }).catch(()=>{if(live&&rev===revision)status.textContent=lang?'保存失败，仅本次生效':'Not saved'})
 }
 size.oninput=()=>{dirty=true;value.size=Number(size.value);apply()}
 size.onchange=save
 notes.onchange=()=>{value.notes=notes.checked;save()}
 for(const b of modes)b.onclick=()=>{value.look=b.dataset.look;save()}
 q('footer button').onclick=()=>{value={...defaults};save()}
 q('.sa-dismiss').onclick=()=>panel.hidePopover()
 panel.addEventListener('beforetoggle',e=>{
  if(e.newState==='open'){
   const rect=trigger.getBoundingClientRect()
   panel.style.left=Math.max(8,Math.min(innerWidth-316,rect.left))+'px'
   panel.style.bottom=Math.max(8,innerHeight-rect.top+8)+'px'
  }
 })
 mount();apply()
 ctx.call('getAppearance',null).then(data=>{
  if(!live||dirty||!data||!['folio','quiet','plain'].includes(data.look)||!Number.isInteger(data.size)||data.size<14||data.size>22||typeof data.notes!=='boolean')return
  value=data;apply()
 }).catch(()=>{})
 return {mount,dispose(){live=false;panel.remove();trigger.remove();delete root.dataset.saLook;root.classList.remove('sa-no-notes');root.style.removeProperty('--sa-reading-size')}}
}

// LearnHarness 0.9.3 batches shafts, arrowheads and node disks separately.
// Scope all overrides to the home graph instance. Never patch a prototype.
function constellation(canvas){
 const c=canvas.getContext('2d')
 if(!c || ['stroke','fill','clearRect','createRadialGradient','drawImage','fillText'].some(k=>Object.hasOwn(c,k)))return ()=>{}
 const {stroke,fill,clearRect,createRadialGradient,drawImage,fillText}=c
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
  drawImage(image,...args){
   if(phase!=='start'||args.length!==4||!(image instanceof HTMLCanvasElement))return drawImage.apply(c,arguments)
   return paint(()=>{
    c.globalAlpha*=.115

    drawImage.call(c,image,...args)
   })
  },
  fillText(label,...args){
   if(phase!=='labels'||c.textAlign!=='center')return fillText.apply(c,arguments)
   return paint(()=>{
    const cluster=c.textBaseline==='middle'
    c.lineWidth=(cluster?3:2.5)*devicePixelRatio/(Math.abs(c.getTransform().a)||1)
    c.lineJoin='round';c.strokeStyle='#19191af0'
    c.strokeText(label,...args)
    c.fillStyle=cluster?'#e6cc96':'#dfd8c9'
    fillText.call(c,label,...args)
   })
  },
  stroke(path,...args){
   if(phase!=='start'||!(path instanceof Path2D)||c.lineCap!=='round')return stroke.call(c,...arguments)
   phase='heads'
   return paint(()=>{
    c.strokeStyle='#bc9d6a';c.globalAlpha*=.78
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
      const px=devicePixelRatio/scale
      c.fillStyle='#f4d899'
      fill.call(c,path,...args)
      c.save()
      c.clip(path)
      c.strokeStyle='#27211c';c.lineWidth=5.6*px
      stroke.call(c,path)
      c.restore()
      c.strokeStyle='#d3af6e';c.lineWidth=1.05*px
      stroke.call(c,path)
      c.strokeStyle='rgba(201,166,102,.15)';c.lineWidth=3.6*px
      stroke.call(c,path)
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



function supplement(ctx){
 const strings=new Map(Object.entries({
  'Restricted mode':'受限模式','Turn on restricted mode':'启用受限模式','Turn off restricted mode':'关闭受限模式','Manual installation':'手动安装',
  'Turn off community plugins without changing your saved choices.':'暂停所有社区插件，保留各插件的启用设置。','Community plugins are off.':'社区插件已暂停。','Find and install plugins made by the community.':'浏览并安装社区开发的插件。',
  'Install and sign in to Antigravity CLI (agy) in your terminal, then select a model in Models.':'在终端安装并登录 Antigravity CLI（agy），然后到模型页选择模型。',
  'LearnHarness starts it on demand; no background process required.':'LearnHarness 会按需启动，无需常驻后台。',
  'Checks version and discovers models without inference—not a guarantee of quota or successful inference. Antigravity controls billing. Requires v':'仅检查版本并发现模型，不发起推理，无法保证可用额度或调用成功。费用由 Antigravity 管理。所需版本 v',
  'Antigravity uses its native tool permissions. Actions already allowed by the CLI may not request LearnHarness approval.':'Antigravity 使用自身的工具权限。CLI 已授权的操作可能不会再向 LearnHarness 请求确认。',
  'Session Notes':'会话笔记','Generate':'生成','Generate from file…':'从文件生成…','Generate from file...':'从文件生成…',
  'Generate flashcards':'生成闪卡','Edit cue':'编辑提示','Delete flashcards?':'删除闪卡？','Deck memberships':'所属卡组',
  'Cancel':'取消','Save':'保存','Create':'创建','Close':'关闭','Delete':'删除','New deck':'新建卡组','Edit deck':'编辑卡组',
  'Propositions':'命题','Due':'到期','New today':'今日新增','New':'新卡','Learning':'学习中','Relearning':'重新学习',
  'Installed':'已安装','Community plugins':'社区插件','Core plugins':'核心插件','Search plugins':'搜索插件','Check for updates':'检查更新',
  'Refresh':'刷新','Retry':'重试','Loading models…':'正在加载模型…','Rediscover':'重新发现','Model selector':'模型选择','Thinking':'思考'
 }))
 const root=document.documentElement, changed=new Map()
 const scope='[data-testid=settings-nav] button span,[data-testid=settings-content] :is(button,strong,p,summary,div,span),[data-testid=setup-stage-loading],.fc-root .fc-toolbar button,.fc-root .fc-state-legend span,.fc-root .fc-selection-summary .fc-muted,.fc-dialog-heading,.fc-dialog .fc-actions button,.fc-dialog .fc-actions button span,.fc-root .fc-tree :is(div,span,th)'
 function restore(){
  for(const [node,[before,after]] of changed)if(node.data===after)node.data=before
  changed.clear()
 }
 function sync(){
  if(!root.hasAttribute('data-lh-zh-pack'))return restore()
  for(const n of changed.keys())if(!n.isConnected)changed.delete(n)
  for(const el of document.querySelectorAll(scope)){
   if(el.closest('[role=treeitem],[role=row],.fc-tree-name,.fc-tree-label,.fc-markdown,pre,code,[contenteditable=true],[data-testid=community-plugin-readme]'))continue
   for(const n of el.childNodes){
    if(n.nodeType!==3)continue
    const before=n.data,key=before.trim()
    let value
    if(el.closest('.fc-tree')){
     value=({'propositions':'命题','due':'到期','new today':'今日新增'})[key.toLowerCase()]
     if(typeof value!=='string')continue
    }else if(el.closest('.fc-selection-summary')){
     const count=key.match(/^(\d+) selected$/)
     if(count)value='已选 '+count[1]+' 项'
    }else if(el.closest('.fc-dialog'))value=strings.get(key)
    else if(!['Cancel','Save','Create','Close','Delete','New deck','Edit deck','Generate flashcards','Edit cue','Delete flashcards?','Deck memberships'].includes(key))value=strings.get(key)
    if(!value)continue
    const after=before.replace(key,value)
    changed.set(n,[before,after]);n.data=after
   }
  }
 }
 let frame=0
 const area='[data-testid=settings-dialog],[data-testid=settings-nav],[data-testid=settings-content],[data-testid=setup-stage-loading],.fc-root'
 const obs=new MutationObserver(records=>{
  if(frame)return
  if(records.some(r=>r.type==='attributes'||(r.type==="characterData"?r.target.parentElement?.closest(".fc-selection-summary"):r.target.closest?.(area))||Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches(area)||n.querySelector(area)))))
   frame=requestAnimationFrame(()=>{frame=0;sync()})
 })
 obs.observe(root,{attributes:true,attributeFilter:['data-lh-zh-pack']})
 obs.observe(document.body,{subtree:true,childList:true,characterData:true})
 sync()
 return ()=>{obs.disconnect();cancelAnimationFrame(frame);restore()}
}


function markEmpty(){
 let box=null,mode='',cancel=()=>{}
 const mq=matchMedia('(prefers-reduced-motion: reduce)')
 function paint(){
  cancel()
  let live=true,release=()=>{}
  cancel=()=>{live=false;release()}
  if(!mode||mq.matches)return
  const image=new Image()
  const url=getComputedStyle(box,'::before').backgroundImage
  if(!url.startsWith('url('))return
  image.src=url.slice(4,-1).replace(/^"|"$/g,'')
  image.decode().then(()=>{
   if(live&&box?.isConnected)release=wind(image,box,mode==='practice')
  }).catch(console.error)
 }
 mq.addEventListener('change',paint)
 function update(){
  const b=document.querySelector('[role=log] .size-full.text-center > .space-y-1:has(>h3.font-medium + p.text-muted-foreground)')
  if(box&&box!==b)box.classList.remove('sa-teach','sa-practice')
  if(box!==b){cancel();mode=""}
  box=b
  if(!b)return
  const title=b.querySelector('h3').textContent.trim()
  b.classList.toggle('sa-teach',/^(新建会话|New session)$/.test(title))
  b.classList.toggle('sa-practice',/^(新建练习会话|New practice session)$/.test(title))
  const next=b.classList.contains('sa-teach')?'teach':b.classList.contains('sa-practice')?'practice':''
  if(mode!==next){mode=next;paint()}
 }
 let frame=0
 const observer=new MutationObserver(records=>{
  if(!frame&&records.some(r=>r.type==='childList'&&!r.target.closest?.('[data-transcript-row],.fc-root,.cm-content')||r.target.parentElement?.tagName==='H3'))
   frame=requestAnimationFrame(()=>{frame=0;update()})
 })
 observer.observe(document.body,{subtree:true,childList:true,characterData:true})
 update()
 return ()=>{observer.disconnect();mq.removeEventListener('change',paint);cancel();cancelAnimationFrame(frame);box?.classList.remove('sa-teach','sa-practice')}
}


function flight(pic,box,art){
 const mq=matchMedia('(prefers-reduced-motion: reduce)')
 let dead=false,stop=()=>{}
 function sync(){
  stop();stop=()=>{}
  if(!dead&&!mq.matches&&box.classList.contains('sa-with')&&pic.isConnected)
   stop=wind(pic)
 }
 async function check(){
  await pic.decode()
  if(dead||pic.naturalWidth!==1536||art.length<1800000)return
  const digest=await crypto.subtle.digest('SHA-256',Uint8Array.from(atob(art),c=>c.charCodeAt(0)))
  if(dead||Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!=='de86606292fe3df4c7c2dbf6fdb6a411ab81a2094d838e89a70adc2a88b0ec41')return
  mq.addEventListener('change',sync);sync()
 }
 if(art)check().catch(()=>{})
 return ()=>{dead=true;mq.removeEventListener('change',sync);stop()}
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
   elapsed+=dt
   const smooth=1-Math.exp(-dt*3.4)
   x+=(tx-x)*smooth;y+=(ty-y)*smooth
   if(elapsed>glide+7)glide=elapsed+22+Math.random()*19
   if(elapsed>gust+5)gust=elapsed+6+Math.random()*9
   const phase=Math.max(0,(elapsed-glide)/7)*Math.PI
   const dip=Math.sin(phase*2)*Math.sin(phase)
   const wind=Math.sin(Math.max(0,elapsed-gust)*Math.PI/5)**2
   gl.uniform4f(motion,x*5,y*4,wind,dip)
   wrap.style.transform='translate('+(-2*x)+'px,'+(-1.6*y)+'px)'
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
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume()})
 io.observe(wrap);document.addEventListener('visibilitychange',resume)
 function dispose(){
  if(ended)return
  ended=true;io.disconnect();cancelAnimationFrame(frame)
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
