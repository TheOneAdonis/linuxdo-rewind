// Reproducible fictional data. No archive is bundled with this project.
function exampleData(){
  const t={user_archive:[],visits:[],badges:[],likes:[]}
  const year=2026
  const subjects=[
    ['开发调优','用 Python 拼了一张像素地图','第一次把代码里的坐标变成画面，感觉还挺神奇。'],
    ['资源荟萃','周末开源项目分享','我觉得这个小工具最有用的功能是自动保存。'],
    ['搞七捻三','你最喜欢哪款像素游戏','小时候在电脑上玩的第一款游戏，现在还有人在维护。'],
    ['文档共建','在 Linux 上配置开发环境','建议先看看社区里的配置说明，感谢大佬分享。'],
    ['扬帆起航','给自己的第一个网站加个彩蛋','不知道有没有人发现，点一下星星就会下雪。'],
    ['日常生活','今年读完的第一本书','有没有人也喜欢给书做个索引？我记得以前用的是纸卡。'],
    ['技术分享','本地模型能做什么','小模型也可以试试，推理成本和上下文长度都很重要。']
  ]
  let n=19
  function rand(max){n=(n*48271)%2147483647;return Math.floor(n/2147483647*max)}
  const date=i=>new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10)
  for(let i=-365;i<365;i++){
    if(rand(7)===0&&i<320)continue
    const day=date(i),stamp=day+' 10:30:00 UTC'
    const reads=30+rand(800)+Math.floor((Math.sin(i/60)+1)*100)
    t.visits.push({visited_at:day,posts_read:reads,time_read:reads*(3+rand(9))})
    if(i<0)continue
    for(let j=rand(41);j>0;j--)t.likes.push({created_at:stamp})
    if(i%17===0)t.badges.push({granted_at:stamp,badge_name:['初次分享','热心读者','耐心解答','好奇心'][rand(4)]})
    for(let j=0,k=i===200?27:rand(11);j<k;j++){
      let u=t.user_archive.length,first=u%29===0,index=rand(subjects.length)
      const [categories,topic_title,post_raw]=subjects[u<15?u%subjects.length:index]
      t.user_archive.push({categories,topic_title,post_raw,created_at:i===212&&j===0?day+' 19:47:00 UTC':stamp,
        is_pm:'no',post_id:u+1,url:'https://linux.do/t/topic/'+(u+1)+'/'+(first?1:2+rand(39)),
        like_count:u===200?98:u<14?49-u:rand(8),reply_count:rand(3)})
    }
  }
  const data=Rewind.summarize(t,year,{name:'PLAYER 01',excerpts:true,discover:true,asOf:year+'-12-31'})
  data.demo=true
  return data
}
if(typeof module!=='undefined')module.exports=exampleData
