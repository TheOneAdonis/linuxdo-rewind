'use strict'
// All event timestamps are converted to UTC+8. Visit dates are already daily records.
const Rewind = (() => {
  const DAY=86400000
  const TERMS=[
    '模型 GPT AI 佬友 代码 API 项目 提示词 开发 服务器 工具 LDC 订阅 开源 游戏 设计 电脑 工作 数据 编程 面试 手机 配置 Linux 评测 Docker Python 网络 下载 网站 域名 系统 社区 分享 测试 硬件 路由器 显卡 摄影 旅行 音乐 电影 动漫 读书 考试 学习 健身 运动 咖啡 美食 宠物 日常 教程 插件 浏览器 自动化',
    '我觉得 是不是 为什么 感觉 其实 确实 我认为 判断标准 看看 有没有 建议 据我所知 不妨 我记得 好像 前提 定义 差不多 说到底 请问 我去 不知道 我好奇 我还以为 可能是 怎么 具体 我的意思 有点 意思是 抽我 佬友 可以试试 认真 真的 说实话 讲道理 好奇 离谱 笑死 我的建议 你说得对 举个例子 感谢 谢谢 大佬 支持'
  ].map(group=>group.split(' ').map(word=>[word,/^[a-z]+$/i.test(word)
    ?new RegExp('(?:^|[^a-z])'+word+'(?![a-z])','i'):new RegExp(word)]))
  const date=n=>new Date(n).toISOString().slice(0,10)
  const time=s=>{
    if (!s) return ''
    const ms=Date.parse(s.replace(' UTC','Z').replace(' ','T'))
    return Number.isFinite(ms)?new Date(ms+8*3600000).toISOString().slice(0,19):''
  }
  const count=s=>Number.isSafeInteger(+s)&&+s>0?+s:0
  const pathOf=x=>/^https:\/\/linux\.do\/t\/[^/?#]+\/(\d+\/\d+)\/?(?:[?#].*)?$/i.exec(x)?.[1]||''
  const nonPM=p=>/^(否|false|0|no|f)$/i.test(String(p.is_pm).trim())
  const clean=s=>s.replace(/\[(quote|code|details)\b[^\]]*\][\s\S]*?\[\/\1\]/gi,' ')
    .replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60|^\s*>.*$|https?:\/\/\S+|upload:\/\/\S+|<[^>]+>|\[[^\]]+\]|\x60[^\x60]*\x60|[a-z0-9_.%+-]{0,64}@[\p{L}\p{N}_.-]+/gimu,' ')
    .replace(/\s+/g,' ').trim()

  // Only opt-in reports may display vocabulary that did not ship with the app.
  const skipWords=new Set([
    ...TERMS.flat().map(([w])=>w.toLowerCase()),
    ...'这个 那个 这些 那些 自己 一个 一下 他们 我们 你们 大家 什么 这样 那样 可以 时候 还是 已经 没有 如果 但是 然后 所以 因为 就是 现在 比较 非常 需要 一些 知道 看到 还有 不是 也是 这里 那里 一直 怎么样 真的 喜欢 之前 今天 确实 应该 一定 其他 这样的话 the and for are you this that with have from not can'.split(' ')
  ])
  function vocabulary(){
    const segmenter=new Intl.Segmenter('zh',{granularity:'word'})
    const known=new Map()
    function add(text,month){
      const seen=new Set()
      for(const {segment,isWordLike} of segmenter.segment(text)){
        if(!isWordLike || !/^(?:[\p{Script=Han}]{2,8}|[a-zA-Z]{3,16})$/u.test(segment))continue
        const key=segment.toLowerCase()
        if(skipWords.has(key)||seen.has(key))continue
        // Cap distinct candidates even when parsing a large archive.
        if(!known.has(key)){
          if(known.size>=30000)continue
          known.set(key,[segment,0,Array(12).fill(0)])
        }
        seen.add(key)
        const entry=known.get(key)
        entry[1]++
        entry[2][month]++
      }
    }
    return {add,top:()=>[...known.values()].filter(r=>r[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,48)}
  }

  function available(t) {
    const list=new Set()
    const add=s=>{const y=Number(s?.slice(0,4));if(y>=2000&&y<=2100)list.add(y)}
    for(const r of t.visits) add(r.visited_at)
    for(const r of t.user_archive) if(nonPM(r))add(time(r.created_at))
    return [...list].sort((a,b)=>b-a)
  }
  function summarize(t,year,opts={}) {
    if(!available(t).includes(year))throw Error('该年份没有可用的访问或非私信记录。')
    const name=String(opts.name||'PLAYER 01').trim().slice(0,24)||'PLAYER 01'
    const begin=Date.UTC(year,0,1)
    const nDays=(Date.UTC(year+1,0,1)-begin)/DAY
    const latest=t.visits.map(v=>v.visited_at).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort().at(-1)
    const asOf=opts.asOf||date(Date.now()+8*3600000)
    const requested=String(opts.cutoff||'')
    const yend=year+'-12-31'
    let cutoff=asOf<yend?asOf:yend
    if(requested && /^\d{4}-\d\d-\d\d$/.test(requested) && requested.slice(0,4)===String(year))cutoff=requested
    else if(latest?.startsWith(year+'-')&&latest<cutoff){
      // Preserve later activity even if a visit row is missing.
      cutoff=latest
      for(const p of t.user_archive){
        const d=time(p.created_at).slice(0,10)
        if(nonPM(p)&&d.startsWith(year+'-')&&d>cutoff)cutoff=d
      }
      for(const [items,col] of [[t.likes,'created_at'],[t.badges,'granted_at']]){
        for(const item of items){
          let d=time(item[col]).slice(0,10)
          if(d.startsWith(year+'-')&&d>cutoff)cutoff=d
        }
      }
    }
    const days=(Date.parse(cutoff)-begin)/DAY+1
    if(!Number.isInteger(days)||days<1||days>nDays) throw Error('统计截止日期无效。')
    // Month, posts, reads, likes given, seconds, likes received, topics opened, replies received.
    const d=Array.from({length:days},(_,i)=>[new Date(begin+i*DAY).getUTCMonth()+1,0,0,0,0,0,0,0])
    const previous=Array.from({length:12},()=>Array(7).fill(0))
    const visits=new Set(),topics=new Set(),seen=new Set(),privateTopics=new Set(),cats=new Map()
    const words=TERMS.map(group=>group.map(()=>Array(12).fill(0)))
    const extra=opts.discover&&typeof Intl.Segmenter==='function'?vocabulary():null
    const posts=[],badges=new Map()
    const row=s=>s.slice(0,4)===String(year)?d[(Date.parse(s.slice(0,10))-begin)/DAY]:undefined
    function record(s,key,n) {
      let r=row(s)
      if(r) r[key]+=n
      else if(s.startsWith((year-1)+'-')&&s.slice(5,10)<=cutoff.slice(5)){
        const m=Number(s.slice(5,7))-1
        if(previous[m])previous[m][key-1]+=n
      }
    }
    for(const r of t.visits) {
      if(!/^\d{4}-\d\d-\d\d$/.test(r.visited_at)) continue
      visits.add(r.visited_at)
      record(r.visited_at,2,count(r.posts_read));record(r.visited_at,4,count(r.time_read))
    }
    for(const p of t.user_archive) {
      const path=pathOf(p.url),[topic,floor]=path.split('/')
      if(!nonPM(p)){if(topic)privateTopics.add(topic);continue}
      const s=time(p.created_at),raw=String(p.post_raw||'').trim(),id=p.post_id||path
      if(!path||!s||seen.has(id))continue
      seen.add(id)
      if(/^从 #[a-z0-9_:-]+ 到 #[a-z0-9_:-]+$/i.test(raw)||/^#[#\p{L}\p{N}_,， -]+(?:添加|移除)$/u.test(raw))continue
      const received=count(p.like_count),first=floor==='1'
      record(s,1,1);record(s,5,received);record(s,6,+first);record(s,7,count(p.reply_count))
      if(!row(s))continue
      topics.add(topic)
      const cat=(p.categories||'未分类').split('|')[0].slice(0,24)||'未分类'
      if(!cats.has(cat))cats.set(cat,[cat,0,new Set(),0,0])
      const info=cats.get(cat)
      info[1]++;info[2].add(topic);info[3]+=received;info[4]+=+first
      const txt=clean(raw)
      const month=Number(s.slice(5,7))-1
      if(extra)extra.add(txt,month)
      TERMS.forEach((group,k)=>group.forEach(([,re],j)=>{
        if(re.test(txt)) words[k][j][month]++
      }))
      posts.push({s,path,first,received,title:String(p.topic_title||'无标题').slice(0,80),text:txt.slice(0,160)})
    }
    for(const r of t.likes) if(!r.deleted_at&&!privateTopics.has(r.topic_id)) record(time(r.created_at),3,1)
    for(const r of t.badges)if(row(time(r.granted_at)))badges.set(r.badge_name,(badges.get(r.badge_name)||0)+1)
    const cloud=words.map((group,k)=>group.map((ms,i)=>[TERMS[k][i][0],ms.reduce((a,b)=>a+b,0),ms])
      .filter(r=>r[1]).sort((a,b)=>b[1]-a[1]))
    if(extra)cloud[0]=cloud[0].concat(extra.top()).sort((a,b)=>b[1]-a[1])
    const best=(a,key)=>a.reduce((b,p)=>!b||key(b)<key(p)?p:b,null)
    const late=best(posts.filter(p=>!p.first && +p.s.slice(11,13)<5),p=>p.s.slice(11))
    const popular=best(posts,p=>p.received)
    const unique=popular?.received>0 && posts.filter(p=>p.received===popular.received).length===1
    const night=posts.filter(p=>+p.s.slice(11,13)>=22||+p.s.slice(11,13)<5).length
    function highlight(p) {
      if(!p) return null
      // No private text is retained in the default report. Floor links are opt-in.
      return [p.s.slice(5,10).replace('-','.'),opts.excerpts?p.title:'',opts.excerpts?p.path:'',p.received,
        opts.excerpts?p.text:'',p.s.slice(11),p.first]
    }
    function picks(first){
      return posts.filter(p=>p.first===first).sort((a,b)=>b.received-a.received||a.s.localeCompare(b.s))
        .slice(0,5).map(highlight)
    }
    let streak=0,longest=0,visited=0,tail=0
    for(let i=0;i<days;i++){
      const here=visits.has(date(begin+i*DAY))
      if(here)visited++
      streak=here?streak+1:0;longest=Math.max(longest,streak)
    }
    while(visits.has(date(begin+(days-1-tail)*DAY)))tail++
    const tot=d[0].map((_,k)=>k?d.reduce((a,r)=>a+r[k],0):0)
    const peak=k=>d.reduce((a,r,i)=>r[k]>d[a][k]?i:a,0)
    const qDays=[0,1,2,3].map(q=>d.filter(r=>Math.floor((r[0]-1)/3)===q).length)
    const allThree=d.filter(r=>r[1]&&r[2]&&r[3]).length
    const awards=[...badges.values()].reduce((n,v)=>n+v,0)
    return {year,name,d,cutoff,days,nDays,qDays,visited,longest,tail,tot,allThree,awards,peaks:tot.map((_,i)=>peak(i)),
      badges:[...badges],topics:topics.size,prev:previous,cloud,
      cats:[...cats.values()].map(([n,v,set,likes,first])=>[n,v,set.size,likes,first]),
      unique,night,posts:tot[1],replies:tot[1]-tot[6],late:highlight(late),popular:highlight(popular),
      arc:picks(true),quotes:picks(false),excerpts:!!opts.excerpts,discover:!!extra}
  }
  return {available,summarize}
})()
if(typeof module!=='undefined')module.exports=Rewind
