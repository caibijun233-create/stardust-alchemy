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
    art=data;hidden=false;view.useCustom()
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
 const loadArt=()=>{
  const request=++rev
  ctx.call('getArt',root.dataset.saOriginal==='true').then(v=>{
   if(alive&&v&&rev===request){art=v;cleanup();current=null;refresh()}
  }).catch(()=>{})
 }
 document.addEventListener('sa-original',loadArt);loadArt()
 ctx.cleanup(()=>{alive=false;document.removeEventListener('sa-original',loadArt);view.dispose();unmark();undoLanguage();obs.disconnect();cancelAnimationFrame(frame);release();cleanup();root.classList.remove('sa093')})
}

// LearnHarness 0.9.3 batches shafts, arrowheads and node disks separately.
// Scope all overrides to the home graph instance. Never patch a prototype.


