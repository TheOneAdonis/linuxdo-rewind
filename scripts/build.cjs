const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=p=>fs.readFileSync(path.join(root,p),'utf8')

// The offline artifact is generated entirely from the public, empty import page.
function build(){
  return read('index.html')
    .replace(/^ +<a [^>]*id="offline".*<\/a>$/m,'      <span>离线版</span>')
    .replace(/<link rel="stylesheet" href="(styles\/[\w.-]+)">/g,(_,p)=>'<style>\n'+read(p)+'\n</style>')
    .replace(/<script src="(src\/[\w.-]+)"><\/script>/g,(_,p)=>'<script>\n'+read(p).replace(/<\/script/gi,'<\\/script')+'\n</script>')
    .replace("script-src 'self'", "script-src 'unsafe-inline'")
    .replace("style-src 'self' 'unsafe-inline'", "style-src 'unsafe-inline'")
    .replace('<!doctype html>','<!doctype html>\n<!--\n'+read('LICENSE').trim()+'\n-->')
}
if(require.main===module){
  fs.mkdirSync(path.join(root,'dist'),{recursive:true})
  fs.writeFileSync(path.join(root,'dist/ldo-rewind.html'),build())
}
module.exports=build
