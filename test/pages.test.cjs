const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const build=require('../scripts/build.cjs')
const root=path.resolve(__dirname,'..')
const read=p=>fs.readFileSync(path.join(root,p),'utf8')

test('项目子路径下的脚本、样式、离线下载均在仓库内',()=>{
  const html=read('index.html')
  const base=new URL('https://example.org/linuxdo-rewind/')
  assert.match(html,/script-src 'self';/)
  assert.match(html,/connect-src 'none'/)
  assert.match(html,/href="dist\/ldo-rewind.html" id="offline" download/)
  for(const [,p] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    if(p.startsWith('https://'))continue
    assert.ok(new URL(p,base).href.startsWith(base.href))
    assert.ok(fs.statSync(path.join(root,p)).isFile())
  }
  assert.doesNotMatch(html,/<(?:script|link|img)\b[^>]*(?:href|src)="https?:/i)
})

test('离线文件是当前源码的完整构建，无需另行加载资源',()=>{
  const html=read('dist/ldo-rewind.html')
  assert.ok(html===build(),'离线文件已过期，请运行 node scripts/build.cjs')
  assert.match(html,/connect-src 'none'/)
  assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"|id="offline"/i)
  assert.match(html,/MIT License/)
})
