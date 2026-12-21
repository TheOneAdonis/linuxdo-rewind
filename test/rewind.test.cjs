const {test}=require('node:test')
const assert=require('node:assert/strict')
const {deflateRawSync,crc32}=require('node:zlib')
const A=require('../src/archive.js')
const R=require('../src/stats.js')
const empty=()=>({visits:[],user_archive:[],badges:[],likes:[]})
const post=(id,data={})=>({
  post_id:String(id),is_pm:'否',created_at:'2024-01-31 19:31:00 UTC',
  post_raw:'Python Python 代码',topic_title:'保密的标题',like_count:7,
  url:'https://linux.do/t/topic/'+id+'/2',...data
})
const visit=d=>({visited_at:d,time_read:'90',posts_read:'6'})
function zip(text,method=8,breakCrc=false){
  const name=Buffer.from('folder/visits.csv'),raw=Buffer.from(text)
  const bytes=method===8?deflateRawSync(raw):raw
  const header=Buffer.alloc(30)
  header.writeUInt32LE(0x04034b50);header.writeUInt16LE(20,4);header.writeUInt16LE(method,8)
  header.writeUInt32LE(breakCrc?0:crc32(raw),14)
  header.writeUInt32LE(bytes.length,18);header.writeUInt32LE(raw.length,22)
  header.writeUInt16LE(name.length,26)
  const directory=Buffer.alloc(46)
  directory.writeUInt32LE(0x02014b50);header.copy(directory,6,4)
  const end=Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50);end.writeUInt16LE(1,8);end.writeUInt16LE(1,10)
  end.writeUInt32LE(directory.length+name.length,12)
  end.writeUInt32LE(header.length+name.length+bytes.length,16)
  return new Blob([header,name,bytes,directory,name,end])
}

test('CSV 支持多行、双引号、逗号和空列',()=>{
  const [row]=A.csv('a,b,c\r\n"星,光","a\n""b""",\r\n')
  assert.deepEqual({...row},{a:'星,光',b:'a\n"b"',c:''})
  assert.throws(()=>A.csv('a,b\n1,"2'))
  assert.throws(()=>A.csv('x,x\n1,2'))
})
test('从子目录读取 Store 和 Deflate，拒绝损坏的归档',async()=>{
  const csv='visited_at,posts_read\n2024-01-15,8\n'
  for(const method of [0,8]){
    const t=await A.unpack(zip(csv,method))
    assert.equal(R.summarize(t,2024).tot[2],8)
    assert.deepEqual(t.user_archive,[])
  }
  await assert.rejects(A.unpack(zip(csv,8,true)),/校验/)
  await assert.rejects(A.unpack(new Blob(['oops'])),/ZIP/)
})
test('时区换月、私信、非站内链接、重复发言和口头禅去重',()=>{
  const t=empty()
  t.user_archive=[post(1),post(1),post(2,{is_pm:'是'}),post(3,{is_pm:''}),post(4,{url:'https://example.org/t/evil/1/3'})]
  t.likes=[1,2].map(n=>({topic_id:String(n),created_at:'2024-01-10 00:00:00 UTC'}))
  const s=R.summarize(t,2024)
  assert.equal(s.tot[1],1);assert.equal(s.tot[3],1)
  assert.equal(s.late[5],'03:31:00');assert.equal(s.late[0],'02.01')
  assert.equal(s.cloud[0].find(a=>a[0]==='Python')[1],1)
  assert.ok(s.unique);assert.equal(s.quotes[0][2],'');assert.equal(s.quotes[0][4],'')
  assert.doesNotMatch(JSON.stringify(s),/保密的标题|Python Python/)
  const enabled=R.summarize(t,2024,{excerpts:true})
  assert.equal(enabled.popular[2],'1/2');assert.equal(enabled.popular[4],'Python Python 代码')
})
test('并列最高赞与零赞不会指向任意获选的单帖',()=>{
  const t=empty()
  t.user_archive=[post(1),post(2)]
  assert.equal(R.summarize(t,2024).unique,false)
  t.user_archive=[post(2,{like_count:0})]
  assert.equal(R.summarize(t,2024).unique,false)
})
test('仅访问记录也能统计闰年、跨年连续天数和上年同期',()=>{
  const t=empty()
  t.visits=['2023-01-01','2023-12-31','2024-01-01','2024-01-02'].map(visit)
  assert.deepEqual(R.available(t),[2024,2023])
  const s=R.summarize(t,2024)
  assert.equal(s.days,2);assert.equal(s.nDays,366);assert.equal(s.longest,2)
  assert.equal(s.tail,3);assert.equal(s.prev[0][1],6);assert.equal(s.prev[11][1],0)
  assert.deepEqual(s.qDays,[2,0,0,0]);assert.equal(s.popular,null);assert.deepEqual(s.arc,[])
})
test('私信不会单独生成可选年份',()=>{
  const t=empty()
  t.user_archive=[post(1,{is_pm:'yes'})]
  assert.deepEqual(R.available(t),[])
  assert.throws(()=>R.summarize(t,2024))
})

test('提取高频词须另行开启，按不同发言和月份计数，排除私信、引用及联系方式',()=>{
  const t=empty()
  t.user_archive=[1,2,3].map((id,i)=>post(id,{
    created_at:'2024-0'+(i+1)+'-02 02:00:00 UTC',
    post_raw:'Astronomy astronomy 天文 Python @HiddenUser zzzmail@example.org https://domain.test/path [quote]Quoted[/quote] `InlineSecret`'+(i<2?' Infrequent':'')
  }))
  t.user_archive.push(post(4,{is_pm:'是',post_raw:'Infrequent Astronomy'}),t.user_archive[0])
  const plain=R.summarize(t,2024)
  assert.doesNotMatch(JSON.stringify(plain),/astronomy|天文/i)
  const s=R.summarize(t,2024,{discover:true})
  assert.equal(s.excerpts,false)
  assert.equal(s.discover,true)
  assert.deepEqual(s.cloud[0].find(r=>r[0]==='Astronomy'),['Astronomy',3,[1,1,1,0,0,0,0,0,0,0,0,0]])
  assert.equal(s.cloud[0].filter(r=>r[0].toLowerCase()==='python').length,1)
  assert.doesNotMatch(JSON.stringify(s),/infrequent|hiddenuser|zzzmail|quoted|inlinesecret|domain|example|保密的标题/i)
  assert.equal(s.quotes[0][2],'')
  assert.equal(s.quotes[0][4],'')
})

test('不支持分词的浏览器仍可正常统计内置词表',()=>{
  const original=Intl.Segmenter
  try{
    Intl.Segmenter=undefined
    const s=R.summarize({...empty(),user_archive:[post(1)]},2024,{discover:true})
    assert.equal(s.discover,false)
    assert.equal(s.cloud[0].find(r=>r[0]==='Python')[1],1)
  }finally{Intl.Segmenter=original}
})
