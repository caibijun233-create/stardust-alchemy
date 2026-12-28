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
 const defaults={look:'folio',size:16,notes:true,motion:'full',sky:'full',paper:'full',hand:true,focus:false,original:false}
 const controls=[
  ['motion','插画动效','Animation',['关闭','轻柔','标准'],['Off','Soft','Normal']],
  ['sky','星图浓度','Star charts',['关闭','淡','标准'],['Off','Faint','Normal']],
  ['paper','纸张纹理','Paper grain',['关闭','淡','标准'],['Off','Faint','Normal']],
  ['hand','手写标题与导航','Handwritten headings'],
  ['focus','专注阅读 · 淡化侧栏','Focus · dim sidebar'],
  ['original','使用内置原画（保留自选图）','Use original art (keep custom image)']
 ]
 const inputs={}
 for(const [key,,,opts] of controls){
  const label=document.createElement('label'),caption=document.createElement('span')
  label.className='sa-option'
  const input=document.createElement(opts?'select':'input')
  input.dataset.pref=key
  if(opts)for(const id of ['off','soft','full'])input.add(new Option(id,id))
  else input.type='checkbox'
  if(opts)label.append(caption,input)
  else label.append(input,caption)
  inputs[key]=input
  input.onchange=()=>{value[key]=opts?input.value:input.checked;save()}
  q('footer').before(label)
 }
 let value={...defaults},dirty=false,live=true,lang,queue=Promise.resolve(),revision=0
 function apply(){
  const prior=root.dataset.saMotion,oldArt=root.dataset.saOriginal
  root.dataset.saLook=value.look
  for(const [key,,,opts] of controls){
   const v=value[key],el=inputs[key]
   if(opts)el.value=v
   else el.checked=v
   root.dataset['sa'+key[0].toUpperCase()+key.slice(1)]=String(v)
  }
  if((prior==='off')!==(value.motion==='off'))document.dispatchEvent(new Event('sa-motion'))
  if(oldArt!==undefined&&oldArt!==String(value.original))document.dispatchEvent(new Event('sa-original'))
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
  for(const [key,cn,en,cnOptions,enOptions] of controls){
   const el=inputs[key]
   el.parentElement.querySelector('span').textContent=zh?cn:en
   if(cnOptions)(zh?cnOptions:enOptions).forEach((s,i)=>el.options[i].text=s)
  }
  const t=zh?['阅读外观','卷面','手稿','素纸','夜读','正文字号','显示天文边注','恢复默认','关闭']:['Reading','Page','Manuscript','Paper','Night','Text size','Margin drawings','Reset','Close']
  trigger.lastElementChild.textContent=t[0];trigger.title=q('strong').textContent=t[0];trigger.setAttribute('aria-label',t[0]);panel.setAttribute('aria-label',t[0])
  q('legend').textContent=t[1];modes.forEach((b,i)=>b.textContent=t[i+2])
  q('label span').textContent=t[5];notes.parentElement.querySelector('span').textContent=t[6]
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
   panel.style.bottom=Math.max(8,Math.min(56,innerHeight-rect.top+8))+'px'
  }
 })
 mount();apply()
 ctx.call('getAppearance',null).then(data=>{
  if(!live||dirty||!data||!['folio','quiet','plain'].includes(data.look)||!Number.isInteger(data.size)||data.size<14||data.size>22||typeof data.notes!=='boolean')return
  value={...defaults,...data};apply()
 }).catch(()=>{})
 return {mount,useCustom(){if(value.original){value.original=false;save()}},dispose(){live=false;panel.remove();trigger.remove();delete root.dataset.saLook;for(const [key] of controls)delete root.dataset['sa'+key[0].toUpperCase()+key.slice(1)];root.classList.remove('sa-no-notes');root.style.removeProperty('--sa-reading-size')}}
}
