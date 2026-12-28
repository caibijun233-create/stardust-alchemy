const fs=require('fs')
const uri=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")'
const paper='<svg xmlns="http://www.w3.org/2000/svg" width="190" height="190"><filter id="n"><feTurbulence baseFrequency=".46 .64" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter><rect filter="url(#n)" width="100%" height="100%" opacity=".048"/></svg>'
const art=require('./celestial.cjs').map
fs.writeFileSync('margins.svg',art)
fs.appendFileSync('dist/styles.css','\n'+fs.readFileSync('scroll.css','utf8').replace('MAP',uri(art)).replace('PAPER',uri(paper)))

fs.appendFileSync('dist/styles.css','\n'+fs.readFileSync('sidebar.css','utf8').replace('TEXTURE',uri(paper)).replace('QUILL',uri(fs.readFileSync('quill.svg','utf8'))))

fs.appendFileSync('dist/styles.css','\n.sa093 canvas.sa-atlas{background:'+uri(require('./celestial.cjs').sky)+' center/cover no-repeat, radial-gradient(ellipse at 40% 55%,#24211f,#15161a 85%)}')
