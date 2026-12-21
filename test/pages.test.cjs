const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const {createHash}=require('node:crypto')
const build=require('../scripts/build.cjs')
const root=path.resolve(__dirname,'..')
const read=p=>fs.readFileSync(path.join(root,p),'utf8')

for(const [file,offline] of [['index.html',false],['dist/ldo-rewind.html',true]]){
  test(file+' 与源码一致，首屏静态可见，无外部脚本、样式或图片请求',()=>{
    const html=read(file)
    assert.ok(html===build({offline}),'请执行 node scripts/build.cjs 重建页面')
    assert.match(html,/connect-src 'none'/)
    assert.match(html,/MIT License/)
    assert.doesNotMatch(html,/<script [^>]*src=|<link rel="stylesheet"|<img[^>]*src=|\burl\((?!data:)/i)
    const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    assert.equal(scripts.length,1)
    const js=scripts[0][1]
    new vm.Script(js)
    const hash=createHash('sha256').update(js).digest('base64')
    assert.ok(html.includes("script-src 'sha256-"+hash+"';"))
    const firstPaint=html.slice(0,scripts[0].index)
    assert.match(firstPaint,/<h1>像素年报<\/h1>/)
    assert.match(firstPaint,/#welcome:before\{[^}]*background:url\(data:image\/webp;base64,/)
    for(const asset of ['wide','tall']){
      const data=fs.readFileSync(path.join(root,'assets',asset+'.webp'))
      assert.equal(data.toString('ascii',8,12),'WEBP')
      assert.ok(firstPaint.includes(data.toString('base64')))
    }
    if(offline)assert.doesNotMatch(firstPaint,/id="offline"/)
    else assert.match(firstPaint,/href="dist\/ldo-rewind.html" id="offline" download/)
  })
}
