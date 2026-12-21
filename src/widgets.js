const heatColors=[['#eee1c4','#f8ca75','#ff9b43','#f76737','#d33731','#8e1e39'],['#eee1c4','#a2e5dc','#5cc9c3','#3199ad','#196797','#203d69'],['#eee1c4','#ffbfbb','#fb8493','#ed5875','#c52760','#821746']]
const heatBins=[[0,1,5,10,20,30],[0,1,250,500,750,1000],[0,1,20,40,60,80]]
function heatColor(metric,value){
 return heatColors[metric][heatBins[metric].filter(n=>value>=n).length-1]
}
// Charts use the same daily rows and period definitions as the data book.
function bootWidgets({tone,stats}){
 const nice=n=>n.toLocaleString('en-US'),idx=m=>new Date(Date.UTC(D.year,0,m+1)),week=n=>(idx(n).getUTCDay()+6)%7
 const dayLabel=n=>fmt(idx(n).getUTCMonth()+1)+'.'+fmt(idx(n).getUTCDate())+' 周'+'一二三四五六日'[week(n)]
 const total=(rows,k)=>rows.reduce((s,row)=>s+row[k],0)
 function pick(id,labels,first,fn){
 let el=$(id)
 el.innerHTML=labels.map(label=>'<button>'+label+'</button>').join('')
 let mark=i=>[...el.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'))
 mark(first)
 Array.from(el.children).forEach((b,j)=>b.onclick=()=>{mark(j);fn(j);tone(494)})
 }
 function update(i,pre,num,unit,post){
 const s=$('scene'+i),heading=s.querySelector('h1'),n=s.querySelector('.digits')
 s.querySelector('.pre').textContent=pre
 n.dataset.score=num;n.dataset.show=num
 const graphic=number(num);n.style.setProperty('--ratio',(+graphic.split('viewBox="0 0 ')[1].split(' ')[0]/10.8).toFixed(4));n.innerHTML=graphic
 s.querySelector('.unit').textContent=unit
 s.querySelector('.post').innerHTML=post
 heading.setAttribute('aria-label',num+' '+unit)
 if(!s.hidden)$('alive').textContent=pre+' '+num+' '+unit+' '+s.querySelector('.post').textContent
 }
 // Each half-year starts at its real weekday. A hatch denotes dates outside the export.
 let met=0,chosen=0,days=[],values=D.d
 const labelAt=i=>dayLabel(i)+'  ·  '+['发言','阅读','送赞'][met]+' '+nice(values[i][met+1])+' '+['条','帖','次'][met]
 let origin=0
 for(let z=0;z<2;z++){
 let box=document.createElement('div');box.className='half'
 let lead=week(origin),until=z?D.nDays:(Date.UTC(D.year,6,1)-Date.UTC(D.year,0,1))/86400000
 for(let m=z*6;m<(z+1)*6;m++){
 let col=1+Math.floor(((Date.UTC(D.year,m,1)-Date.UTC(D.year,0,1))/86400000-origin+lead+2)/7)
 box.insertAdjacentHTML('beforeend','<small style="grid-area:1/'+col+'/2/span 3">'+(m+1)+'月</small>')
 }
 for(let i=origin;i<until;i++){
 let j=i-origin+lead,el=document.createElement(i>=values.length?'i':'button')
 el.style.gridArea=(2+j%7)+'/'+(1+int(j/7))
 el.style.setProperty('--w',int(j/7))
 if(i<values.length){
 el.onpointerenter=e=>{if(e.pointerType==='mouse')selectDay(i)}
 el.onclick=el.onfocus=()=>selectDay(i)
 el.onkeydown=e=>{
 let ofs={ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1,Home:-i,End:values.length-i-1}[e.key]
 if(ofs===undefined)return
 e.preventDefault();days[lim(i+ofs,0,values.length-1)].focus({preventScroll:true})
 }
 days.push(el)
 }else el.title='导出日期之后'
 box.appendChild(el)
 }
 $('days').appendChild(box);origin=until
 }
 function selectDay(i){
 days[chosen]?.removeAttribute('aria-current');if(days[chosen])days[chosen].tabIndex=-1
 chosen=lim(i,0,days.length-1)
 days[chosen].setAttribute('aria-current','date');days[chosen].tabIndex=0
 $('when').textContent=labelAt(chosen)
 $('calLeft').disabled=!chosen;$('calRight').disabled=chosen===days.length-1
 }
 function heat(j){
 met=j
 let mx=Math.max(...values.map(r=>r[met+1]))
 days.forEach((b,i)=>{
 let n=values[i][met+1]
 b.style.backgroundColor=heatColor(met,n);b.setAttribute('aria-label',labelAt(i));b.tabIndex=-1
 })
 $('tones').innerHTML='少'+heatColors[met].map((color,k)=>'<i style="background:'+color+'" title="'+heatBins[met][k]+(k===5?' 以上':' 至 '+(heatBins[met][k+1]-1))+'"></i>').join('')+'多'
 selectDay(values.findIndex(r=>r[met+1]===mx))
 }
 $('calLeft').onclick=()=>selectDay(chosen-1);$('calRight').onclick=()=>selectDay(chosen+1)
 pick('calpick',['发言','阅读','送赞'],0,heat);heat(0)
 // Month and quarter plots.
 let months=Array.from({length:12},(_,m)=>Array.from({length:7},(_,i)=>total(values.filter(x=>x[0]===m+1),i+1)))
 let byQ=a=>[0,1,2,3].map(q=>a[0].map((_,k)=>total(a.slice(q*3,q*3+3),k)))
 let qs=byQ(months),basis=0,period=0
 function bars(){
 let a=period?qs:months,b=period?byQ(D.prev):D.prev,k=basis?1:3,scale=Math.max(1,...a.concat(b).map(r=>r[k]))
 let now=a.map(r=>r[k]),old=b.map(r=>r[k]),best=now.indexOf(Math.max(...now))
 let amount=n=>basis?nice(n):(n/3600).toFixed(1),u=basis?'帖':'小时',mark=i=>period?'Q'+(i+1):(i+1)+'月'
 let val=(i,s)=>'<span><i></i>'+s+' <b>'+amount((s===D.year?now:old)[i])+'</b></span>'
 let phr=i=>mark(i)+' · '+D.year+' 年 '+amount(now[i])+u+'，'+(D.year-1)+' 年 '+amount(old[i])+u
 let box=$('rplot')
 box.innerHTML=now.map((v,i)=>'<button class="couple" aria-label="'+phr(i)+'"><i style="--size:'+old[i]/scale*100+'%"></i><i style="--size:'+v/scale*100+'%"></i><span>'+(period?mark(i):i+1)+'</span></button>').join('')
 function info(i){
 Array.from(box.children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
 $('readInfo').innerHTML='<strong>'+mark(i)+'</strong>'+val(i,D.year)+val(i,D.year-1)+'<small>'+u+'</small>'
 }
 Array.from(box.children).forEach((b,i)=>{
 b.onclick=b.onfocus=()=>info(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')info(i)}
 })
 info(best)
 update(10,'今年，你在 L 站'+(basis?'读过':'读了'),amount(total(months,k)),u,(period?mark(best)+' ':(best+1)+' 月')+'读得最'+(basis?'多':'久')+'，共 <b>'+amount(now[best])+'</b> '+u+'。')
 $('scene10').classList.toggle('longNum',!!basis)
 }
 pick('readUnit',['时长','帖数'],0,i=>{basis=i;bars()});pick('period',['按月','按季'],0,i=>{period=i;bars()});bars()
 // Normalize dimensions independently by the real quarterly maximum.
 const axes=(a,d)=>[a[0]/d,a[1]/d,a[3]/60/d,a[2]/d,a[4]/(a[0]||1),a[5]*30/d]
 let profile=qs.map((a,j)=>axes(a,D.qDays[j]||1)),avg=axes(qs[0].map((_,i)=>total(qs,i)),D.days),caps=avg.map((_,i)=>Math.max(.001,...profile.map(a=>a[i])))
 function radar(q){
 const labels=['日均发言','日均阅读','日均时长','日均送赞','每条获赞','30 天开帖'],units=['条','帖','分','次','个','篇']
 const pt=(i,r)=>[202+Math.sin(i*Math.PI/3)*r,139-Math.cos(i*Math.PI/3)*r]
 let poly=(a,style)=>'<polygon points="'+a.map((r,i)=>pt(i,93*r).join(',')).join(' ')+'" '+style+'/>'
 let vals=profile[q],ratios=vals.map((v,i)=>v/caps[i]),s='<svg viewBox="0 0 404 284" role="img" aria-label="第 '+(q+1)+' 季度六维雷达图">'
 for(let j=4;j>0;j--)s+=poly(Array(6).fill(j/4),'fill="#203e60" fill-opacity=".42" stroke="#46617a"')
 for(let i=0;i<6;i++){let [x,y]=pt(i,93);s+='<path d="M202 139L'+x+' '+y+'" stroke="#456380"/>'}
 s+=poly(ratios,'fill="#4adbd5" fill-opacity=".36" stroke="#74f5d2" stroke-width="2.5"')
 s+=poly(avg.map((v,i)=>v/caps[i]),'fill="none" stroke="#ffd474" stroke-dasharray="5 4" stroke-width="1.8"')
 vals.forEach((n,i)=>{
 let [x,y]=pt(i,93*ratios[i]),[xx,yy]=pt(i,i%3?166:118)
 let value=n.toFixed(i===1?0:i===4?2:1)+' '+units[i]
 s+='<rect x="'+(x-3.5)+'" y="'+(y-3.5)+'" width="7" height="7" fill="#76f6d1" stroke="#18313a"/><text x="'+xx+'" y="'+(yy-4)+'" fill="#b9cde6" font-size="14" text-anchor="middle">'+labels[i]+'</text><text x="'+xx+'" y="'+(yy+15)+'" text-anchor="middle" fill="#fff6da" font-size="16" font-weight="bold">'+value+'</text>'
 })
 $('web').innerHTML=s+'</svg>'
 let insight='日均阅读 '+Math.round(profile[q][1])+' 帖，<br>在 L 站读了 '+(qs[q][3]/3600).toFixed(1)+' 小时。'
 update(11,'第'+'一二三四'[q]+'季度，你写下了',nice(qs[q][0]),'条发言',insight)
 }
 const peakQuarter=qs.reduce((best,row,i)=>row[0]>qs[best][0]?i:best,0)
 pick('quarters',['Q1','Q2','Q3','Q4'],peakQuarter,radar);radar(peakQuarter)
 Array.from($('quarters').children).forEach((b,j)=>b.disabled=!D.qDays[j])
 let field=1,page=0
 function ranking(){
 let a=[...D.cats].sort((x,y)=>y[field]-x[field]),n=Math.ceil(a.length/5),tmp=a.slice(page*5,page*5+5),box=$('rankList')
 let sum=total(a,field)||1
 box.innerHTML=tmp.map((r,i)=>'<button><span class="place">'+fmt(page*5+i+1)+'</span><span class="placeName">'+esc(r[0])+'</span><span class="level"><i style="width:'+r[field]/(a[0][field]||1)*100+'%"></i></span><strong>'+nice(r[field])+'</strong></button>').join('')
 function choose(i){
 let r=tmp[i]
 Array.from(box.children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j))
 update(12,'在「'+r[0]+'」，你'+(field===1?'留下了':'收获了'),nice(r[field]),field===1?'条发言':'个赞','你在这里聊过 <b>'+nice(r[2])+'</b> 个话题，<br>'+(field===1?'发言':'获赞')+'占全年'+(field===1?'发言':'获赞')+'的 <b>'+(r[field]/sum*100).toFixed(1)+'%</b>。')
 }
 Array.from(box.children).forEach((b,i)=>b.onclick=()=>choose(i));choose(0)
 $('rankInd').textContent=(page*5+1)+'–'+(page*5+tmp.length)+' / '+a.length+' 个分区'
 $('rankPrev').disabled=page===0;$('rankNext').disabled=page===n-1
 }
 if(D.cats.length){
 $('rankPrev').onclick=()=>{page--;ranking()};$('rankNext').onclick=()=>{page++;ranking()}
 pick('catBy',['发言','获赞'],0,i=>{field=i?3:1;page=0;ranking()});ranking()
 }
 function cloud(kind){
 let g=[],swatch=['#ffd973','#94f2ed','#feaaba','#cfbdff','#99e3c9','#e9efe6'],words=D.cloud[kind],W=456,H=251
 for(let [i,[word,n]] of words.entries()){
 if(!n||g.length>=21)continue
 let fs=Math.min(18+round(33*(n/words[0][1])**1.53),Math.floor(392/word.length)),en=/^[a-z]+$/i.test(word),tw=fs*(en?.61:1)*word.length
 let ww=tw+10,hh=fs*(en?.84:1)+8
 for(let j=0;j<2000;j++){
 let r=Math.sqrt(j)*4.9,theta=j*2.39996+i*.85,x=W/2+Math.cos(theta)*r*1.62,y=H/2+Math.sin(theta)*r*.94
 if(x<ww/2||x>W-ww/2||y<hh/2||y>H-hh/2||Math.hypot((x-W/2)/(W*.54),(y-H/2)/(H*.57))>1)continue
 if(g.some(a=>Math.abs(x-a.x)<(a.ww+ww)/2&&Math.abs(y-a.y)<(a.hh+hh)/2))continue
 g.push({x,y,ww,hh,tw,fs,word,n,i});break
 }
 }
 $('cloud').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" aria-label="选择一个词查看所在发言数">'+g.map(({x,y,tw,fs,word,n,i})=>'<text x="'+x+'" y="'+(y+.36*fs)+'" role="button" tabindex="0" font-size="'+fs+'" text-anchor="middle" textLength="'+tw+'" lengthAdjust="spacingAndGlyphs" fill="'+swatch[i%6]+'" aria-label="'+esc(word)+' '+n+' 条">'+esc(word)+'</text>').join('')+'</svg>'
 const elems=Array.from($('cloud').querySelectorAll('text'))
 function choose(j){
 let [w,n,list]=words[g[j].i],mx=Math.max(...list),m=list.flatMap((v,k)=>v===mx?[k+1]:[])
 update(13,'「'+w+'」出现在你的',nice(n),'条发言里',m.join('、')+' 月提到得最多，'+(m.length>1?'每月':'共')+' <b>'+mx+'</b> 条。')
 $('wave').innerHTML=list.map((v,i)=>'<i style="height:'+Math.max(4,v/mx*100)+'%;background:'+(v===mx?'#ffdb76':'#77c2c3')+'" title="'+(i+1)+' 月 · '+v+' 条"></i>').join('')
 $('wordstat').textContent='「'+w+'」 · 1–12 月'
 elems.forEach((el,index)=>el.setAttribute('aria-pressed',index===j?'true':'false'))
 }
 elems.forEach((el,j)=>{
 el.onclick=el.onfocus=()=>choose(j);el.onpointerenter=e=>{if(e.pointerType==='mouse')choose(j)}
 el.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();choose(j)}}
 });choose(0)
 }
 if($('wordsBy')){
 const first=D.cloud[0].length?0:1
 pick('wordsBy',['关键词','口头禅'],first,cloud);cloud(first)
 ;[...$('wordsBy').children].forEach((b,i)=>b.disabled=!D.cloud[i].length)
 }
 if($('clipType')){
   let mode=D.arc.length?0:1,cursor=0
   function film() {
     const list=mode?D.quotes:D.arc
     cursor=(cursor+list.length)%list.length
     const [date,title,path,likes,txt,time]=list[cursor]
     $('filmTime').textContent=D.year+'.'+date+'　'+(mode?(path?'第 '+path.split('/')[1]+' 楼':'回复'):'主题帖')
     $('filmLikes').innerHTML=icon('heart',20)+likes
     const box=$('filmBody')
     box.replaceChildren()
     const h=document.createElement(mode?'blockquote':'h3'),p=document.createElement('p')
     h.textContent=shorten(mode?txt||title:title,35)
     p.textContent=shorten(mode?title:txt,51)
     box.append(h,p)
     if(!D.excerpts){
       h.textContent=time.slice(0,5)+'，你'+(mode?'写下的回复':'发起的话题')+'收到了 '+likes+' 个赞。'
       p.textContent='已隐藏原文。重新导入时可开启原文和楼层链接。'
     }
     if(!D.demo&&path)box.append(postLink(path,mode?'查看回复':'查看原帖'))
     $('clipNum').textContent=fmt(cursor+1)+' / '+fmt(list.length)
     $('prevClip').disabled=$('nextClip').disabled=list.length<2
   }
   function select(i){
     mode=i; cursor=0
     update(14,mode?'你写下了':'你开了',nice(mode?D.replies:D.tot[6]),mode?'条回复':'个话题','按获得的赞数回顾其中的 '+(mode?D.quotes:D.arc).length+' 条。')
     film()
   }
   pick('clipType',['主题帖','精选回复'],mode,select)
   $('clipType').children[0].disabled=!D.arc.length
   $('clipType').children[1].disabled=!D.quotes.length
   $('prevClip').onclick=()=>{cursor--;tone(392);film()}
   $('nextClip').onclick=()=>{cursor++;tone(587);film()}
   select(mode)
 }
 $('badgesLink').onclick=()=>{stats();$('awards').scrollIntoView({block:'start'})}
}
