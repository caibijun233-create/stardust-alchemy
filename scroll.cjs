const fs=require('fs')
const uri=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")'
const paper='<svg xmlns="http://www.w3.org/2000/svg" width="190" height="190"><filter id="n"><feTurbulence baseFrequency=".46 .64" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter><rect filter="url(#n)" width="100%" height="100%" opacity=".048"/></svg>'
const art=require('./celestial.cjs').map
fs.writeFileSync('margins.svg',art)
const sky=require('./celestial.cjs').sky
const layer=(svg,alpha)=>uri(svg.replace('><','><g opacity="'+alpha+'"><').replace('</svg>','</g></svg>'))
const css=`
.sa093{--sa-stars:${uri(sky)};--sa-map:${uri(art)};--sa-paper-grain:${uri(paper)}}
.sa093[data-sa-sky=soft]{--sa-stars:${layer(sky,.5)};--sa-map:${layer(art,.52)}}
.sa093:is([data-sa-sky=off],[data-sa-look=plain],[data-sa-look=quiet]){--sa-stars:none;--sa-map:none}
.sa093[data-sa-paper=soft]{--sa-paper-grain:${uri(paper.replace('.048','.022'))}}
.sa093:is([data-sa-paper=off],[data-sa-look=plain]){--sa-paper-grain:none}
.sa093 canvas.sa-atlas{background:var(--sa-stars) center/cover no-repeat,radial-gradient(ellipse at 40% 55%,#24211f,#15161a 85%)}
.sa093[data-sa-look=plain] canvas.sa-atlas{background:#141518}
`
fs.appendFileSync('dist/styles.css','\n'+css+fs.readFileSync('scroll.css','utf8').replace('MAP','var(--sa-map)').replace('PAPER','var(--sa-paper-grain)'))
fs.appendFileSync('dist/styles.css','\n'+fs.readFileSync('sidebar.css','utf8').replace('TEXTURE','var(--sa-paper-grain)').replace('QUILL',uri(fs.readFileSync('quill.svg','utf8'))))
