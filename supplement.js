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

