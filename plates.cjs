const fs=require('fs')
const art=fs.readFileSync('pair.png').toString('base64')
fs.appendFileSync('dist/styles.css','\n.sa093 :is(.sa-teach,.sa-practice){isolation:auto;max-width:100%}.sa093 :is(.sa-teach,.sa-practice)::before{background-image:url(data:image/png;base64,'+art+');max-width:100%}.sa093 .sa-practice::before{background-position:right center}')

