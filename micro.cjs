const fs=require('fs')
const rules={
 book:['[data-testid=new-session],[data-testid=home-mode-teach]','rotate(45deg)'],
 flask:['[data-testid=new-session-practice],[data-testid=home-mode-practice]','translateY(-4px)'],
 cards:['button:has(svg.lucide-copy),button:has(svg.lucide-layers)'.split(',').map(s=>'div:has(>[data-testid=new-session])>'+s).join(','),'rotate(-10deg)'],
 gear:['[data-testid=settings-entry]','rotate(30deg)'],
 folder:['[data-testid=sidebar-add-folder],[data-testid=graph-folder-filter]','translateY(-3px)'],
 mic:['[data-testid=dictation-toggle]:not(.lh-dictation-stop,[data-dictation-error]),[data-testid=side-dictation-toggle]:not([aria-pressed=true])','scale(1.18)'],
 clip:['[data-testid=attach-files]','translateY(-3px)'],
 send:['[data-testid=composer] button[type=submit].bg-primary:not(:has(.lucide-square,.lucide-circle-stop,[data-testid=braille-spinner])):not([aria-label="Stop"],[aria-label="停止"])','translate(2px,-2px)'],
 search:['span.relative:has(>[data-testid=session-search])','rotate(45deg)'],
 atlas:['[data-testid=plugin-graph-actions] button:has(.lucide-network),[data-testid=settings-nav] button:has(.lucide-network)','rotate(45deg)'],
 note:['[data-testid=settings-nav] button:has(.lucide-notebook-pen),button:has(>.lucide-notebook-text)','translate(-2px,2px)'],
 history:['button:has(>.lucide-history)','rotate(25deg)']
}
let css=''
for(const [id,[selector,move]] of Object.entries(rules)){
 let icon=fs.readFileSync('manuscript/'+id+'-16.svg','utf8');if(id==='send')icon=icon.replaceAll('#c5a46d','#47351c').replaceAll('#ebcd8c','#241d13')
 const url=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")'
 const animated=icon.replace('</svg>','<style>.ink{transform-box:fill-box;transform-origin:center;animation:etch .52s ease-out}@keyframes etch{45%{transform:'+move+';stroke:#ffedb5}}</style></svg>')
 const button='.sa093 :is('+selector+')'
 const target=id==='search'?' svg.lucide-search':id==='cards'?' svg':'>svg:first-of-type'
 css+=button+target+'{background:'+url(icon)+' center/contain no-repeat!important;mask:none!important}'+button+target+'>*{display:none!important}'
 css+='@media(prefers-reduced-motion:no-preference){'+button+':not(:disabled):is(:hover,:focus-visible,:focus-within)'+target+'{background-image:'+url(animated)+'!important;transition:scale .16s}'+button+':enabled:active'+target+'{scale:.88}}\n'
}
fs.appendFileSync('dist/styles.css',css)

