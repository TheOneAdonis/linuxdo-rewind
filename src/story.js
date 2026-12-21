'use strict'
let D,chapterNames
const artOrder=[0,1,2,3,4,5,6,7,10,11,12,13,14,8,9]
const fmt=x=>String(x).padStart(2,'0'),md=s=>s.slice(5).replace('-','.')
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const shorten=(s,n)=>Array.from(s).length<=n?s:Array.from(s).slice(0,n-1).join('')+'…'
const nice=x=>typeof x==='number'?x.toLocaleString('en-US'):x
function postLink(path,label){
  const a=document.createElement('a')
  a.textContent=label+' ↗'
  if(/^\d+\/\d+$/.test(path)&&!D.demo){
    a.target='_blank';a.rel='noreferrer noopener'
    a.href='https://linux.do/t/topic/'+path
  }
  return a
}
function dayOf(i){
  const date=new Date(Date.UTC(D.year,0,i+1))
  return (date.getUTCMonth()+1)+' 月 '+date.getUTCDate()+' 日'
}
function sections(){
  const {tot:t,d,peaks,late,popular,unique}=D
  const daily=d[peaks[1]][1],allThree=d.filter(r=>r[1]&&r[2]&&r[3]).length
  const clips=D.arc.length+D.quotes.length,awards=D.badges.reduce((a,v)=>a+v[1],0)
  const stories=[
    ['pad','年度报告'],
    ['calendar','活跃轨迹','这一年，你来过 LINUX DO',D.visited,'天','最长连续到访 <b>'+D.longest+'</b> 天。<br>点亮日历，看看那天你做了什么。'],
    ['book','翻过千页','你在这里读过',t[2],'帖',D.visited?'每个到访日，平均读了 <b>'+nice(round(t[2]/D.visited))+'</b> 帖。':'归档中没有到访记录。'],
    ['chat','畅聊时刻',daily?dayOf(peaks[1])+'，你写下了':'这一年，你写下了',daily,'条发言',daily?'这是你聊得最多的一天。<br>这一年，你参与了 <b>'+nice(D.topics)+'</b> 个话题。':'今年，你更喜欢静静地看。'],
    late?['moon','夜深未眠',late[0].replace('.',' 月 ')+' 日，凌晨',late[5].slice(0,5),'','你还在回帖。<br>这是凌晨 0–5 点里最晚的一条回复。']
        :['moon','夜深未眠','夜里十点到次日清晨五点，你写了',D.night,'条发言','凌晨 0–5 点，没有留下回复。'],
    ['heart','收到的心意',unique?'最受欢迎的那条'+(popular[6]?'主题帖':'回复')+'收获了':'这一年，你收到了',unique?popular[3]:t[5],'个赞',
      unique?popular[0]+' 发出，今年的发言共收获 <b>'+nice(t[5])+'</b> 个赞。':t[5]?'有多条发言并列第一，每条 <b>'+popular[3]+'</b> 个赞。':'每一次发言，都是一次相遇。'],
    ['thumb','送出喜欢','你给佬友们点了',t[3],'次赞',t[3]?dayOf(peaks[3])+' 这天，你送出了 <b>'+d[peaks[3]][3]+'</b> 个赞。':'点赞记录里，暂时还没有足迹。'],
    ['bolt','三连打卡','这一年，有',allThree,'天','你读了帖、写了发言，还给佬友点了赞。'],
    ['trophy','徽章收藏','这一年，你获得了',awards,'枚徽章','共 <b>'+D.badges.length+'</b> 种，收藏了你在社区里的足迹。'],
    ['star','下次见','截至 '+md(D.cutoff)+'，连续到访',D.tail,'天',D.tail>D.visited?'从上一年，一直走到今天。':'下一个话题里见。'],
    ['book','阅读习惯','今年，你在这里读了',0,'小时',''],
    ['chart','季度画像','这一季，你写下了',0,'条发言',''],
    ['tag','话题偏好','这一年，你参与了',D.topics,'个话题','暂时没有可统计的分区。'],
    ['chat','字里行间','这一年，你留下了',t[1],'条发言','本年度没有匹配的关键词。'],
    ['film','高光回放','你在社区留下了',t[1],'条发言',D.excerpts?'还没有可以回放的发言。':'你开了 '+nice(t[6])+' 个话题，写了 '+nice(D.replies)+' 条回复。<br>重新导入时可开启原文回放。']
  ]
  chapterNames=artOrder.map(i=>stories[i][1])
  const preview='<div class="player part">'+icon('pad')+'<strong>'+esc(shorten(D.name,17))+'</strong>'+(D.demo?' · 演示':'')+'</div>'+
    '<h1 class="part titleArt" aria-label="'+D.year+' 年度报告">'+number(String(D.year))+'<b>年度报告</b></h1>'+
    '<div class="pre part">在 LINUX DO 的这一年</div><button id="start" class="key cta yellow part">'+tools.play+' 开始回顾</button>'
  const end='<div class="actions part"><button class="key cta yellow" data-stats>'+tools.chart+'数据册</button><button class="key cta" id="save">'+tools.download+'保存纪念卡</button></div>'
  $('reader').innerHTML=artOrder.map(i=>{
    let [ic,title,pre,score,unit,post]=stories[i],body=preview
    const dark=[2,4,5,7,8,11,13,14].includes(i)
    if(i){
      const s=nice(score),svg=number(s),ratio=+svg.split('viewBox="0 0 ')[1].split(' ')[0]/10.8
      body='<div class="tag part">'+icon(ic,21)+title+'</div><div class="pre part">'+pre+'</div><h1 class="record part" aria-label="'+s+' '+unit+'"><span class="digits" style="--ratio:'+ratio.toFixed(4)+'" aria-hidden="true" data-score="'+s+'">'+svg+'</span><span class="unit" aria-hidden="true">'+unit+'</span></h1><div class="post part">'+post+'</div>'
      if(i===8)body+='<button id="badgesLink" class="sourcebtn part">查看徽章与成就 →</button>'
      if(i===9)body+=end
      if(i===14&&clips)body+='<div class="pick part" id="clipType"></div>'
    }
    const skip=(i===12&&!D.cats.length)||(i===13&&!D.cloud.some(r=>r.length))||(i===14&&!clips)
    return '<section id="scene'+i+'" data-night="'+(+dark)+'" '+(i?'inert hidden':'')+' aria-label="'+title+'"><div class="copy">'+body+'</div>'+(skip?'':panel(i,title))+'</section>'
  }).join('')
  if(!D.demo)for(const [i,p] of [[4,late],[5,unique&&popular]]){
    if(!p?.[2])continue
    const a=postLink(p[2],p[6]?'查看主题帖':'查看这条回复')
    a.className='sourcebtn part'
    $('scene'+i).querySelector('.copy').append(a)
  }
  document.querySelector('.catalog').innerHTML=artOrder.map((i,j)=>'<button data-go="'+j+'"><small>'+fmt(j+1)+'</small>'+icon(stories[i][0],24)+'<span>'+stories[i][1]+'</span></button>').join('')
  document.querySelector('#game .brand span').textContent=String(D.year)+(D.demo?' 演示':'')
  $('restart').onclick=()=>location.reload()
}
function dataBook(){
  const t=D.tot
  const achievements=[
    ['calendar','常驻居民',D.visited+' 天到访',D.visited>=100,'到访 100 天'],
    ['flame','连续打卡',D.longest+' 天连访',D.longest>=30,'年内连续到访 30 天'],
    ['book','一目十行',nice(t[2])+' 帖',t[2]>=10000,'阅读 1 万帖'],
    ['chat','聊得尽兴',nice(D.d[D.peaks[1]][1])+' 条',D.d[D.peaks[1]][1]>=20,'单日发言 20 条'],
    ['moon','深夜回声',D.late?.[5]||'无记录',!!D.late,'凌晨 0–5 点回帖'],
    ['heart','千次喜欢',nice(t[3])+' 次',t[3]>=1000,'送出 1,000 个赞'],
    ['star','点亮话题',nice(t[6])+' 个',t[6]>=10,'发布 10 个主题帖'],
    ['trophy','赢得共鸣',nice(D.popular?.[3]||0)+' 个赞',D.popular?.[3]>=50,'单帖获赞 50 个']
  ]
  const line=(name,vals)=>'<tr><th scope="row">'+name+'</th>'+[1,6,2,4,3,5,7].map(k=>'<td>'+(k===4?(vals[k]/3600).toFixed(1):nice(vals[k]))+'</td>').join('')+'</tr>'
  const rows=Array.from({length:D.d.at(-1)[0]},(_,m)=>line((m+1)+' 月',D.d.filter(r=>r[0]===m+1).reduce((v,r)=>v.map((a,i)=>a+r[i]),Array(8).fill(0))))
  $('details').innerHTML='<article><small>LINUX DO　/　'+D.year+'　'+(D.demo?'虚构示例':'')+'</small><h2>'+esc(D.name)+' 的年度数据册</h2><p>统计至 '+D.cutoff+'（UTC+8），期间到访 '+D.visited+' 天，参与 '+nice(D.topics)+' 个话题。</p>'+
    '<div class="ledger"><table><thead><tr>'+['月份','发言','开帖','阅读帖数','阅读小时','送赞','获赞','收到回复'].map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody><tfoot>'+line('合计',t)+'</tfoot></table></div>'+
    '<p>发言含主题帖与回复。获赞和收到的回复按原帖发表日期归入月份，数值截至导出时。没有记录的项目按 0 显示。</p>'+
    '<h2 id="awards">年度成就　'+achievements.filter(a=>a[3]).length+' / '+achievements.length+'</h2><div class="medals">'+achievements.map(([ic,n,v,on,rule])=>'<div class="'+(on?'lit':'locked')+'">'+icon(ic,32)+'<b>'+n+'</b><span>'+rule+'</span><small>'+(on?'达成':'未达成')+' · '+v+'</small></div>').join('')+'</div>'+
    '<h2>社区徽章</h2><div class="pins">'+(D.badges.map(([s,v])=>'<span>'+esc(s)+' × '+v+'</span>').join('')||'没有当年授予的徽章记录。')+'</div><p>词云统计内置词表'+(D.discover?'和在至少 3 条发言中出现的高频词':'')+'，同一条发言中的重复词只记一次。季度日均值按该季度已覆盖的日历天数计算。</p></article>'
}
function poster(){
  const c=mk(1200,780),g=c.getContext('2d'),S=newScene(0,env(null,1200,780)),G=init(S.w,S.h)
  drawScene(S,G,1.2)
  g.imageSmoothingEnabled=false
  g.drawImage(G.cvs,0,0,c.width,c.height)
  g.fillStyle=K;g.fillRect(64,74,550,421)
  g.fillStyle=F;g.fillRect(70,80,538,408)
  g.fillStyle=K
  function line(s,y,size){g.font='900 '+size+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';g.fillText(s,102,y,472)}
  line('LINUX DO   /   '+D.year+(D.demo?'   演示':''),142,31)
  line(shorten(D.name,16),213,54)
  line('来过 '+nice(D.visited)+' 天，读过 '+nice(D.tot[2])+' 帖',290,32)
  line('写了 '+nice(D.tot[1])+' 条发言',343,32)
  line('送出 '+nice(D.tot[3])+' 个赞',396,32)
  line('截至 '+D.cutoff,459,22)
  $('download').download='LINUX_DO_'+D.year+'.png'
  $('posterImg').src=$('download').href=c.toDataURL()
}
