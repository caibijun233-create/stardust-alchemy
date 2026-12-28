const fs=require('node:fs')
const paths={
logo:'M13 1l1.7 7.3L22 10l-7.3 1.7L13 19l-1.7-7.3L4 10l7.3-1.7Z M2 19Q10 12 21 5 M5 22l1-3 3-1',
book:'M12 7Q7 4 2 5v14q5-1 10 2 5-3 10-2V5q-5-1-10 2v14 M17 2v6m-3-3h6',
flask:'M9 2h6m-5 0v7L3 20q0 2 2 2h14q2 0 2-2L14 9V2 M7 14q3-2 6 0t4 0 M18 4h4m-2-2v4',
folder:'M2 6V4h7l3 3h10v13H2V6 M12 10v7m-3.5-3.5h7',
gear:'M12 2l8.7 5v10L12 22l-8.7-5V7Z M12 7l1.2 3.8L17 12l-3.8 1.2L12 17l-1.2-3.8L7 12l3.8-1.2Z',
chain:'M3 18l6-9 6 6 6-10 M9 6v6M6 9h6M18 5h6m-3-3v6 M1 18h4m-2-2v4',
import:'M3 12v9h18v-9 M12 2v13m-5-5 5 5 5-5',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M16 16l6 6M10 6v8M6 10h8',
pen:'M3 21 14 10M6 18Q3 6 21 3q-1 10-5 11h-4l2 2q-4 3-8 2Z',
star:'M12 1l2 9 9 2-9 2-2 9-2-9-9-2 9-2Z',
clock:'M3 12a9 9 0 1 0 3-7L2 9m0-5v5h5m5-3v6l4 2',
send:'M2 10 22 2l-8 20-3-9Z M11 13 22 2',
close:'M5 5l14 14M19 5 5 19',
trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
attachment:'M10 12l6-6q4-2 3 2L9 19q-6 3-6-3L15 3q8-4 7 5L10 21',
note:'M4 2h12l4 4v16H4Z M15 2v5h5M8 11h8M8 15h6',
cards:'M7 3h14v16H7Z M3 6v16h14M14 6l1 4 3 1-3 1-1 4-1-4-3-1 3-1Z',
eye:'M1 12Q12-3 23 12 12 27 1 12Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
moon:'M19 18A10 10 0 0 1 8 2a10 10 0 1 0 11 16Z',
back:'M20 12H4l7-7M4 12l7 7',
check:'M3 12l6 6L21 5',
menu:'M3 5h18M3 12h13M3 19h18',
split:'M2 3h20v18H2Z M9 3v18M17 9l-3 3 3 3',
magic:'M2 22 16 8M12 2v6M9 5h6M19 11v8M15 15h8M19 2v4M17 4h4'}
const svg=(body,v='0 0 24 24')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+v+'" fill="none" stroke="#c4a264" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>'
const url=x=>'url("data:image/svg+xml,'+encodeURIComponent(x)+'")'
fs.mkdirSync('icons',{recursive:true})
let css=fs.readFileSync('base.css','utf8')
for(const [k,d] of Object.entries(paths)){
 let icon=svg('<path d="'+d+'"/>');fs.writeFileSync('icons/'+k+'.svg',icon)
 let sel={logo:'a[href="/"].lh-no-drag',book:'[data-testid="new-session"],[data-testid="home-mode-teach"]',flask:'[data-testid="new-session-practice"],[data-testid="home-mode-practice"]',folder:'[data-testid="sidebar-add-folder"]',gear:'[data-testid="settings-entry"]',chain:'[data-testid="open-chain-table"]',import:'[data-testid="import-notes"]'}[k]
 if(sel && !["book","flask","folder","gear"].includes(k))css+='\n.sa093 :is('+sel+')>svg{background:#c5a669!important;mask:'+url(icon)+' center/contain no-repeat!important}.sa093 :is('+sel+')>svg>*{display:none!important}'
}
let dial='<g stroke-width=".8"><circle r="100" opacity=".55"/><circle r="82" stroke-dasharray="91 38"/><ellipse rx="113" ry="39" transform="rotate(-28)" opacity=".65"/><path d="M-80 0H80 M0-80V80" opacity=".35"/>'
for(let j=0;j<120;j++)dial+='<path transform="rotate('+3*j+')" d="M0 -100v'+(j%10?3:10)+'" opacity="'+(j%10?.48:1)+'"/>'
for(let [x,y,r] of [[0,0,24],[75,-39,8],[-74,39,7],[0,-82,6],[0,82,5]])dial+='<path transform="translate('+x+' '+y+') scale('+r/12+') translate(-12 -12)" fill="#d9ba79" d="'+paths.star+'"/>'
dial=svg(dial+'</g>','-116 -116 232 232');fs.writeFileSync('dial.svg',dial)



// Original astrolabe: a graduated brass ring and an independent inner seal.
let rim='<circle r="53" stroke-width=".8"/><circle r="44" opacity=".6"/><path d="M0 -44 38 22H-38Z M0 44 38 -22H-38Z" opacity=".48" stroke-width=".9"/>'
for(let i=0;i<60;i++){
 rim+='<path transform="rotate('+6*i+')" d="M0 -52v'+(i%5?2:6)+'" stroke-width="'+(i%5?.8:1.6)+'"/>'
}
for(let i=0;i<6;i++)rim+='<path transform="rotate('+60*i+')" fill="#d9b776" d="M0 -59 2 -54 0 -49 -2 -54Z"/>'
const core='<circle r="32" stroke-dasharray="42 8.265"/><circle r="25" stroke-width=".8"/><path d="M0-24 4-6 18-18 6-4 24 0 6 4 18 18 4 6 0 24 -4 6 -18 18 -6 4 -24 0 -6-4 -18-18 -4-6Z" fill="#dcbc79"/><circle r="4" fill="#141518"/>'
const small='<circle r="9" stroke-width="1.3" stroke-dasharray="21 7.27"/><path fill="#e3c588" d="M12 5 13.5 10.5 19 12 13.5 13.5 12 19 10.5 13.5 5 12 10.5 10.5Z"/>'
const assets={RIM:svg(rim,'-60 -60 120 120'),CORE:svg(core,'-60 -60 120 120'),SIGN:svg(small.replace('<circle','<circle cx="12" cy="12"'))}
for(const [key,value] of Object.entries(assets)){
 fs.writeFileSync(key+'.svg',value)
 css=css.replaceAll(key+'_URL',url(value))
}
fs.writeFileSync('dist/styles.css',css.replace('DIAL_URL',url(dial)))
require('./frontend.cjs')
require('./plates.cjs')

require('./micro.cjs')
require('./scroll.cjs')
fs.appendFileSync('dist/styles.css',fs.readFileSync('reading.css'))
fs.appendFileSync('dist/styles.css',fs.readFileSync('study.css'))
fs.appendFileSync('dist/styles.css',fs.readFileSync('polish.css'))
fs.appendFileSync('dist/styles.css',fs.readFileSync('lettering.css'))
