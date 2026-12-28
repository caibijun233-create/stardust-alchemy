const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const group=(x,y,a,s,body)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`
const ring=(r,o=1,w=.8,d='')=>`<circle r="${r}" opacity="${o}" stroke-width="${w}" stroke-dasharray="${d||'none'}"/>`
const path=(d,o=1,w=.8,extra='')=>`<path d="${d}" opacity="${o}" stroke-width="${w}" ${extra}/>`
const text=(x,y,label,size=12,o=.72,font='Georgia,serif')=>`<text x="${x}" y="${y}" opacity="${o}" font-family="${font}" font-size="${size}" stroke="none" fill="#d5b477">${label}</text>`
const spark=(x,y,r)=>group(x,y,0,r/10,'<path fill="#ebce90" stroke="none" d="M0-11Q.7-1 8 0Q.7 1 0 11Q-.7 1-8 0Q-.7-1 0-11"/>')
function ticks(r,n){
 let d=''
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,xy=l=>[Math.sin(a)*l,-Math.cos(a)*l].map(t=>+t.toFixed(2)).join(' ')
  d+='M'+xy(r)+'L'+xy(r-(i%12===0?9:i%3===0?5:2.4))
 }
 return path(d,.86,.78)
}
const orbit=(rx,ry,a,o)=>`<ellipse rx="${rx}" ry="${ry}" transform="rotate(${a})" opacity="${o}"/>`
const edge=ring(103,.8,.65)+ring(100,1,1.1)+ticks(100,144)+ring(90,.78)
const axes=path('M-119 0H119M0-122V122',.58,.7,'stroke-dasharray="12 3 2 3"')
const sphere=edge+axes+ring(69)+ring(66,.5)+orbit(32,69,0,.86)+orbit(54,69,0,.45)+orbit(69,23,0,.9)+orbit(69,45,0,.4)+orbit(107,19,-29,.95)+orbit(107,22,-29,.64)+ring(12)+spark(0,0,11)+seq(12,i=>group(0,0,30*i,1,text(-5,-76,String(i||12),10)))+spark(0,-116,9)+spark(-92,54,7)
const moon=(r,k)=>ring(r,.87,.95)+`<path fill="#daba78" opacity=".82" stroke="none" d="M0 -${r}A${r} ${r} 0 0 1 0 ${r}A${Math.max(.01,Math.abs(k)*r)} ${r} 0 0 ${k>0?0:1} 0 -${r}Z"/>`
const lunar=edge+ring(84,.55,.7,'1 4')+ring(59)+ring(55,.7)+ring(41,.58,.8,'3 4')+axes+
 seq(8,i=>group(0,0,45*i,1,group(0,-72,(i>4?180:0)-i*45-9,1,moon(8,Math.cos(i*Math.PI/4)))) )+
 group(0,0,-25,1,moon(28,.47))+orbit(114,37,28,.64)+spark(35,-24,7)+spark(-94,-54,8)+spark(0,111,9)
let seed=71
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function field(x,y,points,labels){
 let s=seq(4,i=>path('M-108 '+(i*38-66)+'q98 49 216 -17',.31,.68))+
 seq(5,i=>path('M'+(i*43-100)+' -92l'+(43-i*17)+' 173',.28,.65,'stroke-dasharray="2 4"'))
 s+=seq(82,i=>{
  const x=rand()*220-110,y=rand()*158-79
  return i%17===0?spark(x,y,3.5):`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.45+rand()*.95).toFixed(1)}" fill="#ddbb80" stroke="none" opacity="${(.4+.6*rand()).toFixed(1)}"/>`
 })
 s+=path('M'+points.map(([x,y])=>x+' '+y).join('L'),.98,1)
 points.forEach(([x,y,r],i)=>{
  s+=spark(x,y,r)
  if(r>=8)s+=group(x,y,0,1,ring(r+2,.82,.72)+ring(r+6,.66,.8,'1 4')+text(10,-11,labels[i],14))
 })
 return group(x,y,-8,1,s)
}
const note=(x,y,label)=>group(x,y,-5,1,text(0,0,label,21,.94,'Pristina, Segoe Script, cursive')+path('M-2 7Q51 4 104 7M5 10Q30 8 55 9',.74,.64))
exports.map='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 780" fill="none" stroke="#c4a066" stroke-width=".86" stroke-linecap="round"><g opacity=".51">'+
 group(178,213,-14,1,sphere)+note(98,77,'I.  Sphaera mundi')+
 field(182,493,[[-91,48,6],[-47,-20,10],[-10,13,5],[35,-53,8],[89,-24,5]],'βαγδε')+note(117,613,'III.  Cassiopeia')+
 field(1022,196,[[-94,36,10],[-63,-8,5],[-30,-29,7],[9,-39,5],[33,15,9],[90,1,5],[75,-53,6]],'αδεζηβγ')+
 group(1022,196,-8,1,path('M75 -53L9 -39'))+note(932,81,'II.  Ursa minor')+
 group(1020,483,9,1.06,lunar)+note(950,643,'IV.  Phases Lunae')+'</g></svg>'
exports.dial='<g stroke-width=".75">'+edge+ring(86,.56,.72,'14 4 2 4')+orbit(114,35,-28,.85)+orbit(114,37,-28,.48)+seq(12,i=>group(0,0,i*30,1,spark(0,-81,i%3?3:7)))+ring(65,.55)+axes+spark(0,0,19)+'</g>'

// Subtle equatorial grid, baked once into the CSS background.
const sky=seq(210,i=>{
 const x=rand()*1320-660,y=rand()*900-450,r=.38+rand()*.9
 return i%23===0?spark(x,y,3.6):`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" stroke="none" fill="#e6cda0" opacity="${(.2+rand()*.55).toFixed(2)}"/>`
})
const net=seq(7,i=>ring(89+i*76,.26,.8,i%2?'2 6':''))+seq(24,i=>group(0,0,15*i,1,path('M0 -100V-690',.16,.8)))+ring(326,.38)+ticks(326,288)
exports.sky='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-660 -450 1320 900" fill="none" stroke="#ae8d54"><g opacity=".42">'+sky+group(-147,114,-18,1,net)+'</g></svg>'
