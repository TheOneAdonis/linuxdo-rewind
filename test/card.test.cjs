const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const path=require('node:path')
const R=require('../src/stats.js')
const source=['bits','widgets','story','card'].map(f=>
  fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8')).join('\n;\n')

// Capture the actual labels destined for the canvas without a browser or native dependencies.
function render(data){
  const labels=[],cells=[],nodes={posterImg:{},download:{}}
  const g={drawImage(){},fillText(s){labels.push(String(s))},measureText(){return {width:40}}}
  const init=(width,height)=>({cvs:{toDataURL:type=>'data:'+type+','+width+'x'+height},
    g,b(x,y,w,h,color){if(w===15&&h===15)cells.push([x,y,color])}})
  const context={data,init,$:id=>nodes[id],K:'#111',A:'#ff0',iconOn(){},env(){},newScene:()=>({}),drawScene(){}}
  vm.runInNewContext(source+'\nD=data;poster()',context)
  assert.equal(nodes.download.href,'data:image/png,1080x1440')
  assert.equal(nodes.posterImg.src,nodes.download.href)
  return {text:labels.join(' '),alt:nodes.posterImg.alt,cells}
}

test('纪念卡包含收发互动、时长、连访和徽章，开启回放仍不导出原文或专名',()=>{
  const stamp='2024-01-01 03:00:00 UTC'
  const post={is_pm:'no',created_at:stamp,post_raw:'HiddenWord',topic_title:'HiddenTitle',categories:'HiddenCategory'}
  const data=R.summarize({
    visits:[{visited_at:'2023-12-31'},{visited_at:'2024-01-01',posts_read:1234,time_read:5400}],
    user_archive:[1,2,3].map(i=>({...post,post_id:i,url:'https://linux.do/t/topic/555/'+i,like_count:i,reply_count:i+1})),
    badges:[1,2].map(()=>({badge_name:'HiddenBadge',granted_at:stamp})),
    likes:[{created_at:stamp}]
  },2024,{name:'测试',excerpts:true,discover:true})
  const {text,alt,cells}=render(data)
  for(const phrase of ['阅读帖数 1,234 帖','阅读时长 1.5 小时','参与话题 1 个','全部发言 3 条',
    '发布主题 1 篇','写下回复 2 条','收获点赞 6 个','送出点赞 1 个','收到回复 9 条',
    '单日最多发言 3 条','单帖最高获赞 3 个','社区徽章 2 枚','同日读帖、发言、点赞 1 天',
    '年内最长连访 1 天','跨年连续到访 2 天'])assert.ok(text.includes(phrase),phrase)
  assert.doesNotMatch(text+alt,/Hidden|555|https:|NaN|undefined/i)
  assert.equal(cells.length,366)
  assert.notEqual(cells[0][2],cells[1][2])
  assert.equal(cells[0][1],cells[7][1])
})
test('只有访问记录时保留零值，未覆盖日期与零发言日分开显示',()=>{
  const data=R.summarize({visits:[{visited_at:'2023-01-01'}],user_archive:[],likes:[],badges:[]},2023)
  const {text,cells}=render(data)
  assert.match(text,/单帖最高获赞 0 个/)
  assert.match(text,/阅读时长 0.0 小时/)
  assert.doesNotMatch(text,/NaN|undefined/)
  assert.equal(cells.length,365)
  assert.ok(cells[1][0]>cells[0][0]) // Jan 1 was a Sunday
  assert.notEqual(cells[0][2],cells[1][2])
})
