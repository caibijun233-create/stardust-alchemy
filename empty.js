function markEmpty(){
 let box=null,mode='',cancel=()=>{}
 const mq=matchMedia('(prefers-reduced-motion: reduce)')
 function paint(){
  cancel()
  let live=true,release=()=>{}
  cancel=()=>{live=false;release()}
  if(!mode||mq.matches||document.documentElement.dataset.saMotion==='off')return
  const image=new Image()
  const url=getComputedStyle(box,'::before').backgroundImage
  if(!url.startsWith('url('))return
  image.src=url.slice(4,-1).replace(/^"|"$/g,'')
  image.decode().then(()=>{
   if(live&&box?.isConnected)release=wind(image,box,mode==='practice')
  }).catch(console.error)
 }
 document.addEventListener('sa-motion',paint)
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
 return ()=>{observer.disconnect();document.removeEventListener('sa-motion',paint);mq.removeEventListener('change',paint);cancel();cancelAnimationFrame(frame);box?.classList.remove('sa-teach','sa-practice')}
}

