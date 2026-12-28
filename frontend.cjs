const fs=require('fs')
fs.writeFileSync('dist/main.js',['activate','reading','atlas','supplement','empty','flight'].map(name=>fs.readFileSync(name+'.js','utf8')).join('\n'))

