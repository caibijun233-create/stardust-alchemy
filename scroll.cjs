const fs=require('fs')
const uri=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")'
const paper='<svg xmlns="http://www.w3.org/2000/svg" width="190" height="190"><filter id="n"><feTurbulence baseFrequency=".46 .64" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter><rect filter="url(#n)" width="100%" height="100%" opacity=".048"/></svg>'
let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 780" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#c09a5d" stroke-width=".9">'
function chart(x,y,r,rot){
 let a='<g opacity=".42" transform="translate('+x+' '+y+') rotate('+rot+') scale('+r/110+')">'
 for(let i=0;i<120;i++)a+='<path transform="rotate('+3*i+')" d="M0 -110v'+(i%10?3:10)+'"/>'
 return a+'<circle r="110"/><circle r="99"/><circle r="68" stroke-dasharray="3 4"/><circle r="24"/><ellipse rx="132" ry="38" transform="rotate(-27)"/><path d="M-150 0H150M0-148V148M0-98L85 49H-85Z M0 98L85-49H-85Z M-105-105L106 106M-106 106L106-106" stroke-width=".55"/><path d="M0-61L5-6L55 0L5 6L0 61L-5 6L-55 0L-5-6Z"/><circle r="6" fill="#bb9b63"/></g>'
}
art+=chart(174,218,88,-13)+chart(1035,478,104,21)
art+='<g opacity=".38"><path d="M76 545L143 454L203 480L274 408L300 418M887 173L982 115L1012 188L1093 153L1117 223"/><path d="M143 454L274 408M887 173L1012 188M982 115L1093 153M77 545Q123 398 300 418" stroke-dasharray="3 6"/>'
for(const [x,y] of [[76,545],[143,454],[203,480],[274,408],[300,418],[887,173],[982,115],[1012,188],[1093,153],[1117,223]])art+='<path transform="translate('+x+' '+y+')" fill="#d6b679" d="M0-6L1-1L5 0L1 1L0 6L-1 1L-5 0L-1-1Z"/>'
art+='</g>'
for(const [x,y,s] of [[88,74,'I.  Sphaera mundi'],[103,353,'De motu stellarum'],[114,577,'α   ·   β   ·   γ'],[909,94,'II.   Stella polaris'],[992,298,'Aurum  et  Luna'],[954,644,'III.   Orbis']]){
 art+='<g transform="translate('+x+' '+y+') rotate(-6)" opacity=".45"><text fill="#c4a373" stroke="none" font-family="Pristina, Segoe Script, cursive" font-size="23">'+s+'</text><path d="M-3 9Q65 5 132 10M6 12Q61 9 85 13" stroke-width=".65"/></g>'
}
art+='</svg>'
fs.writeFileSync('margins.svg',art)
fs.appendFileSync('dist/styles.css','\n'+fs.readFileSync('scroll.css','utf8').replace('MAP',uri(art)).replace('PAPER',uri(paper)))

fs.appendFileSync('dist/styles.css','\n'+fs.readFileSync('sidebar.css','utf8').replace('TEXTURE',uri(paper)).replace('QUILL',uri(fs.readFileSync('quill.svg','utf8'))))
