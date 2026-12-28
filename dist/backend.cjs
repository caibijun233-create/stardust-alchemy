const fs=require('node:fs'),path=require('node:path')
exports.activate=ctx=>{
 const file=path.join(ctx.dataDirectory,'art.png')
 const prefs=path.join(ctx.dataDirectory,'appearance.json')
 const valid=v=>v&&['folio','quiet','plain'].includes(v.look)&&Number.isInteger(v.size)&&v.size>=14&&v.size<=22&&typeof v.notes==='boolean'
 ctx.handle('getAppearance',async()=>{
  if(!fs.existsSync(prefs))return null
  const data=JSON.parse(fs.readFileSync(prefs,'utf8'))
  return valid(data)?data:null
 })
 ctx.handle('saveAppearance',async v=>{
  if(!valid(v))throw Error('Invalid appearance')
  fs.mkdirSync(ctx.dataDirectory,{recursive:true})
  fs.writeFileSync(prefs+'.tmp',JSON.stringify({look:v.look,size:v.size,notes:v.notes}))
  fs.renameSync(prefs+'.tmp',prefs)
  return true
 })
 let buf=''
 ctx.handle('beginArt',async()=>{buf='';return true})
 ctx.handle('partArt',async s=>{
  if(typeof s!=='string'||s.length>48000||buf.length+s.length>6000000||!/^[A-Za-z0-9+/=]+$/.test(s))throw Error('PNG size')
  buf+=s;return true
 })
 ctx.handle('finishArt',async()=>{
  const bytes=Buffer.from(buf,'base64');buf=''
  if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)>4096||bytes.readUInt32BE(20)>4096)throw Error('Invalid PNG')
  fs.mkdirSync(ctx.dataDirectory,{recursive:true})
  fs.writeFileSync(file+'.tmp',bytes);fs.renameSync(file+'.tmp',file);return true
 })
 ctx.handle('getArt',async()=>fs.readFileSync(fs.existsSync(file)?file:path.join(__dirname,'assets','flight.png')).toString('base64'))
 return ()=>{buf=''}
}

