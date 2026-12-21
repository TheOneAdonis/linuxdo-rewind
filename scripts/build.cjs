const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const root=path.resolve(__dirname,'..')
const file=p=>fs.readFileSync(path.join(root,p))
const read=p=>file(p).toString('utf8').replace(/\r\n?/g,'\n')

// Publish a single response. The browser can paint the cover as the rest of
// the HTML streams in, even if script execution is delayed or disabled.
function build({offline=true}={}){
  const scripts=[]
  let html=read('src/page.html')
    .replace(/<link rel="stylesheet" href="(styles\/[\w.-]+)">/g,(_,p)=>{
      const css=read(p).replace(/url\(\.\.\/(assets\/[\w-]+\.webp)\)/g,
        (_,asset)=>'url(data:image/webp;base64,'+file(asset).toString('base64')+')')
      return '<style>\n'+css+'</style>'
    })
    .replace(/<script src="(src\/[\w.-]+)"><\/script>\n/g,(_,p)=>{
      scripts.push(read(p))
      return ''
    })
  if(offline)html=html.replace(/^ +<a [^>]*id="offline".*<\/a>$/m,'      <span>离线版</span>')
  const js='\n'+scripts.join('\n;\n').replace(/<\/script/gi,'<\\/script')+'\n'
  const digest=createHash('sha256').update(js).digest('base64')
  return html
    .replace("script-src 'self'", "script-src 'sha256-"+digest+"'")
    .replace("style-src 'self' 'unsafe-inline'", "style-src 'unsafe-inline'")
    .replace('</body>',()=>'<script>'+js+'</script>\n<!--\n'+read('LICENSE').trim()+'\n-->\n</body>')
    .replace('<!doctype html>','<!doctype html>\n<!-- Generated from src/page.html by scripts/build.cjs -->')
}
if(require.main===module){
  fs.mkdirSync(path.join(root,'dist'),{recursive:true})
  fs.writeFileSync(path.join(root,'index.html'),build({offline:false}))
  fs.writeFileSync(path.join(root,'dist/ldo-rewind.html'),build())
}
module.exports=build
