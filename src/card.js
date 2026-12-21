// Keep the shareable PNG restricted to the chosen display name and aggregate stats.
// In particular, never draw excerpts, URLs, keywords, categories or badge names.
function cardMetrics(data){
  const {tot:t,d,peaks}=data
  return [
    ['book','阅读帖数',nice(t[2]),'帖'],
    ['clock','阅读时长',(t[4]/3600).toFixed(1),'小时'],
    ['star','参与话题',nice(data.topics),'个'],
    ['chat','全部发言',nice(t[1]),'条'],
    ['flag','发布主题',nice(t[6]),'篇'],
    ['pad','写下回复',nice(data.replies),'条'],
    ['heart','收获点赞',nice(t[5]),'个'],
    ['thumb','送出点赞',nice(t[3]),'个'],
    ['pin','收到回复',nice(t[7]),'条'],
    ['bolt','单日最多发言',nice(d[peaks[1]][1]),'条'],
    ['crown','单帖最高获赞',nice(data.popular?.[3]||0),'个'],
    ['gem','社区徽章',nice(data.awards),'枚']
  ]
}
function poster(){
  const card=init(1080,1440),{cvs,g,b}=card
  const paper='#fffcf0',muted='#4c4b59',line='#dfd8bf'
  function print(text,x,y,size,width,color=K,align='left',weight=800){
    g.font=weight+' '+size+'px Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
    g.fillStyle=color
    g.textAlign=align
    g.fillText(text,x,y,width)
  }
  b(0,0,1080,1440,K)
  b(8,8,1064,1424,paper)
  b(8,8,1064,92,A)
  iconOn(card,'pad',74,54,4)
  print('LINUX DO  /  '+D.year+' 年报',122,69,40,480)
  print((D.demo?'示例  ·  ':'')+shorten(D.name,18),1027,67,34,410,K,'right')

  const S=newScene(0,env(null,536,240)),scene=init(S.w,S.h)
  drawScene(S,scene,1.31)
  g.drawImage(scene.cvs,0,17,S.w,193,8,106,1064,384)
  b(8,100,1064,6,K)
  b(8,490,1064,7,K)
  b(62,164,468,244,K)
  b(54,156,468,244,K)
  b(60,162,456,232,paper)
  print('今年到访',88,218,33,300)
  iconOn(card,'calendar',456,205,3)
  const width=pixelDigits(String(D.visited),(x,y)=>b(90+x*10,241+y*10,10,10,K))
  print('天',108+width*10,329,48,80)
  print(D.year+'.01.01  —  '+md(D.cutoff),89,375,29,396,muted,'left',600)

  const metrics=cardMetrics(D)
  metrics.forEach(([ic,label,value,unit],i)=>{
    const col=i%3,row=Math.floor(i/3),x=57+col*330,y=520+row*143
    if(row&&col===0)b(55,y-23,970,2,line)
    if(col)b(x-32,y+2,2,93,line)
    iconOn(card,ic,x+24,y+24,3)
    print(label,x+65,y+35,31,214,muted)
    print(value,x,y+102,55,unit.length>1?212:246)
    const end=x+Math.min(g.measureText(value).width,unit.length>1?212:246)
    print(unit,end+9,y+101,27,61,muted,'left',600)
  })

  // Weeks start on Monday. Uncovered days have an outline, never a zero count.
  b(54,1070,972,3,K)
  print('发言日历',55,1127,33,170)
  print('同日读帖、发言、点赞 '+D.allThree+' 天',229,1126,27,465,muted)
  print('少',761,1124,24,32,muted,'right')
  heatColors[0].forEach((color,k)=>b(778+k*35,1101,27,27,color))
  print('多',1025,1124,24,32,muted,'right')
  const offset=(new Date(Date.UTC(D.year,0,1)).getUTCDay()+6)%7
  const weeks=Math.ceil((offset+D.nDays)/7),start=540-weeks*9
  for(let i=0;i<D.nDays;i++){
    const index=i+offset,x=start+Math.floor(index/7)*18,y=1188+(index%7)*18
    const date=new Date(Date.UTC(D.year,0,1+i))
    if(date.getUTCDate()===1)print((date.getUTCMonth()+1)+'月',x,1174,23,62,muted)
    if(i<D.days)b(x,y,15,15,heatColor(0,D.d[i][1]))
    else{b(x,y,15,15,line);b(x+2,y+2,11,11,paper)}
  }
  b(8,1335,1064,6,K)
  b(8,1341,1064,91,A)
  iconOn(card,'trophy',78,1386,4)
  print('年内最长连访 '+nice(D.longest)+' 天',132,1401,36,415)
  print((D.tail>D.days?'跨年':'截至 '+md(D.cutoff)+' ')+'连续到访 '+nice(D.tail)+' 天',1025,1400,32,465,K,'right')
  $('download').download='LINUX_DO_'+D.year+'.png'
  $('posterImg').alt=D.name+' 的 '+D.year+' 年度纪念卡，到访 '+D.visited+' 天，'+
    metrics.map(([,label,value,unit])=>label+' '+value+' '+unit).join('，')+
    '，三连打卡 '+D.allThree+' 天，年内最长连访 '+D.longest+' 天，截止日连续到访 '+D.tail+' 天。'
  $('posterImg').src=$('download').href=cvs.toDataURL('image/png')
}
