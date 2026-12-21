const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s))
function startStory(){
const stage=$('stage'),out=stage.getContext('2d',{alpha:false}),game=$('game'),secs=all('#reader section'),len=secs.length,
 pageBits=secs.map(el=>[...el.querySelectorAll('.part')]),digits=secs.map(el=>el.querySelector('.digits')),grid=all('[data-go]'),colorsAt=secs.map(el=>+el.dataset.night?F:K)
let cfg,buf,buff,cache=new Map(),current=0,tr=null,swipe=null,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
let snd=false,audio=null,frame,paused=false,prevStamp=0,entryStamp=0,pausedAt=0,startAt=performance.now(),sparks=[],contour=[],lastWheel=-1000,wheelSum=0,wdir=0
const isOpen=()=>document.querySelector('dialog[open]'),fmt=x=>String(x).padStart(2,'0'),end=len-1
for(let s of terminalText){
 let cc=mk(52,15),ctx=cc.getContext('2d')
 ctx.fillStyle='#81ffbc';ctx.font='bold 12px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif'
 ctx.fillText(s,0,12,50);termGlyphs.push(cc)
}
function tone(base,n=0){
 if(!snd||!audio)return
 let x=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+n
 x.frequency.value=base;x.type='square';x.connect(gain);gain.connect(audio.destination)
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.025,now+.008)
 gain.gain.exponentialRampToValueAtTime(.0001,now+.14);x.start(now);x.stop(now+.16)
}
function effect(i){
 i=artOrder[i]
 let f=[392,523,440,659,330,784,587,494,698,523,440,587,659,523,392][i]
 tone(f);tone(f*1.5,.085)
 if(i===9||i===8)tone(f*2,.19)
}
$('sound').onclick=()=>{
 try{
 if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)()
 audio.resume();snd=!snd
 $('sound').setAttribute('aria-pressed',snd);$('sound').setAttribute('aria-label',$('sound').title=snd?'关闭音效':'开启音效')
 $('sound').innerHTML=snd?tools.music:tools.mute;effect(current)
 }catch(e){$('sound').title='当前浏览器不支持音效';$('sound').disabled=true}
}
function get(i){
 if(!cache.has(i)){
 if(cache.size>=3)cache.delete([...cache.keys()].find(n=>n!==current&&n!==tr?.to))
 cache.set(i,newScene(artOrder[i],cfg))
 }
 return cache.get(i)
}
function resize(){
 let size=env(null,Math.max(game.clientWidth,1),Math.max(game.clientHeight,1)),{w,h}=size
 if(cfg&&w===cfg.w&&h===cfg.h&&size.m===cfg.m)return
 cfg=size;cache.clear();stage.width=w;stage.height=h;out.imageSmoothingEnabled=false
 buf=init(w,h);buff=init(w,h);sparks=[]
 contour=[]
 for(let x=0;x<w;x+=5)contour.push({x,n:Math.sin(x*.064)*.052+Math.cos(x*.187)*.025+Math.sin(x*856.1)*.044+(x/w-.5)*.13})
 render(performance.now())
}
function pour(G,t){
 if(quiet||!sparks.length)return
 sparks=sparks.filter(p=>t-p.t<.86)
 for(let p of sparks){
 let f=(t-p.t)/.86
 if(f<0)continue
 G.g.globalAlpha=lim((1-f)*2.4)
 if(p.icon)iconOn(G,p.icon,p.x,round(p.y-32*f),1)
 else{
 let x=round(p.x+p.dx*f),y=round(p.y+p.dy*f+46*f*f)
 if(p.star)dotstar(G,x,y,1,p.color)
 else G.b(x,y,2,2,p.color)
 }
 }
 G.g.globalAlpha=1
}
function burst(e){
 if(quiet||tr||isOpen())return
 let x=round(e.clientX*cfg.w/game.clientWidth),y=round(e.clientY*cfg.h/game.clientHeight),t=(performance.now()-startAt)/1000
 if(sparks.length>100)sparks.splice(0,28)
 for(let i=0;i<14;i++){
 let angle=i/14*tau
 sparks.push({x,y,t,dx:Math.cos(angle)*(25+Math.random()*45),dy:Math.sin(angle)*33-52,star:i%3===0,color:[A,WH,'#ff5c51','#75fade'][i%4]})
 }
 let center=Math.abs(x-cfg.x)<63&&y>cfg.y-117&&y<cfg.y+10
 if(center){sparks.push({x,y,t,icon:['heart','star','book','heart','moon','heart','heart','bolt','gem','heart','book','star','heart','gem','pad'][artOrder[current]]});tone(988,.09)}
 tone(center?659:494)
}
function composite(a,b,p,dir){
 let {w,h}=cfg
 out.drawImage(a,0,0)
 if(p<=0)return
 if(p>=1){out.drawImage(b,0,0);return}
 let step=5,z=p*1.43-.21
 for(let {x,n} of contour){
 let cut=lim(round((z+n)*h/step)*step,0,h)
 let top=dir>0?h-cut:0,y=dir>0?top:cut
 if(cut>0)out.drawImage(b,x,top,step,cut,x,top,step,cut)
 if(cut>0&&cut<h){
 out.fillStyle=x%3===0?'#ffda48':'#fff7d9'
 out.fillRect(x,y-1,step,2)
 if(x%4===0){out.fillStyle='#fff9d5b3';out.fillRect(x,y-12*dir,3,3)}
 if(x%7===0){out.fillStyle='#2326428c';out.fillRect(x+1,y+8*dir,2,2)}
 }
 }
}
function showNumber(i,f=1){
 let node=digits[i]
 if(!node||node.classList.contains('fixed'))return
 let goal=node.dataset.score,s=goal
 if(f<1&&!goal.includes(':')){
 let total=Number(goal.replaceAll(',',''))
 if(goal.includes('.'))s=(total*(1-(1-lim(f))**3)).toFixed(1).padStart(goal.length,'0')
 else
 s=String(round(total*(1-(1-lim(f))**3))).padStart(String(total).length,'0').replace(/\B(?=(\d{3})+(?!\d))/g,',')
 }
 if(node.dataset.show!==s){node.innerHTML=number(s);node.dataset.show=s}
}
function textAt(i,p,dir,entering){
 pageBits[i].forEach((el,k)=>{
 if(el.classList.contains('visual'))k=2
 let f=entering?smooth((p-.42-k*.054)/.29):smooth((.30+.044*k-p)/.285)
 if(f===1){el.style.opacity='';el.style.transform='';return}
 el.style.opacity=f.toFixed(3)
 el.style.transform='translate3d(0,'+round((1-f)*dir*(entering?1:-1)*(cfg.m?29:49))+'px,0) scale('+(1-(1-f)*.035)+')'
 })
}
function render(now){
 if(!cfg)return
 let t=quiet?3.81:Math.max(0,(now-startAt)/1000)
 let e=quiet?1:lim((now-entryStamp)/540),S=get(current)
 if(tr){
 let {to,dir}=tr
 if(!tr.dragging)tr.p=mix(tr.from,tr.goal,smooth((now-tr.stamp)/tr.duration))
 let p=tr.p
 drawScene(S,buf,t,dir*.56*p,1)
 drawScene(get(to),buff,t,dir*.56*(p-1),lim((p-.41)*1.13))
 composite(buf.cvs,buff.cvs,p,dir)
 textAt(current,p,dir,false);textAt(to,p,dir,true)
 showNumber(to,lim((p-.61)*1.475))
 game.style.setProperty('--fg',colorsAt[p>.6?to:current])
 if(!tr.dragging&&now>=tr.stamp+tr.duration)settle(tr.goal?to:current,now,tr.goal)
 }else{
 drawScene(S,buf,t,0,lim(.67+.55*e))
 pour(buf,t);out.drawImage(buf.cvs,0,0)
 showNumber(current,lim(.575+1.22*e))
 }
}
function tick(now){
 frame=0
 if(paused)return
 if(tr||now-prevStamp>=1000/32-2){render(now);prevStamp=now}
 if(!quiet||tr)frame=requestAnimationFrame(tick)
}
function wake(){
 if(!frame&&!paused)frame=requestAnimationFrame(tick)
}
function syncPause(){
 let next=Boolean(isOpen()||document.hidden)
 if(next===paused)return
 let now=performance.now()
 if(next){if(tr?.dragging)settle(current,now,0);pausedAt=now;swipe=null;cancelAnimationFrame(frame);frame=0}
 else{let delta=now-pausedAt;startAt+=delta;entryStamp+=delta;if(tr)tr.stamp+=delta}
 paused=next
 if(!paused){lastWheel=-1000;render(now);wake()}
}
let queuedChapter=null
const markers=chapterNames.map((name,i)=>{
 let b=document.createElement('button')
 b.title=b.ariaLabel=fmt(i+1)+' '+name;b.onclick=()=>{if(tr&&!tr.dragging)queuedChapter=i;else go(i)};$('track').appendChild(b)
 return b
})
function sync(){
 game.dataset.art=artOrder[current]
 $('num').textContent=fmt(current+1)
 $('back').disabled=!current
 let atEnd=current===end
 $('next').innerHTML=atEnd?tools.replay:tools.down
 $('next').title=$('next').ariaLabel=atEnd?'重新播放':'下一屏'
 $('hint').innerHTML=atEnd?'<span>再看一遍</span>'+tools.replay:'<span>'+((cfg?.m||matchMedia('(pointer:coarse)').matches)?'向上滑动':current?'继续滚动':'向下滚动')+'</span>'+tools.chev
 for(let i=0;i<len;i++){
 markers[i].classList.toggle('past',i<current)
 for(let b of [markers[i],grid[i]]){if(i===current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')}
 }
 game.style.setProperty('--fg',colorsAt[current])
 document.querySelector('meta[name=theme-color]').content=scenes[artOrder[current]][0]
 $('alive').textContent=fmt(current+1)+' / '+len+' '+(current?secs[current].querySelector('.pre').textContent+' '+secs[current].querySelector('h1').ariaLabel+' '+secs[current].querySelector('.post').textContent:D.name+' 的 '+D.year+' 年度报告')
}
function settle(i,now,success=1){
 current=i;tr=null;swipe=null;entryStamp=now-(success?0:1000)
 secs.forEach((s,j)=>{s.hidden=s.inert=i!==j})
 pageBits[i].forEach(n=>{n.style.opacity='';n.style.transform=''})
 sync()
 if(quiet){showNumber(i);render(now)}
 if(queuedChapter!==null){const dest=queuedChapter;queuedChapter=null;go(dest)}
}
function begin(to,dragging){
 if(to===current||to<0||to>end||tr||paused)return false
 sparks=[];tr={to,dir:Math.sign(to-current),dragging,p:0}
 get(to);secs[to].hidden=false;secs[current].inert=true
 showNumber(current);textAt(to,0,tr.dir,true);wake();return true
}
function glide(accept=true){
 if(!tr)return
 if(accept)effect(tr.to)
 Object.assign(tr,{dragging:false,stamp:performance.now(),from:tr.p,goal:accept?1:0,duration:accept?Math.max(185,850*(1-tr.p)):Math.max(125,510*tr.p)})
 wake()
}
function go(i){
 if(paused||tr||i===current||i<0||i>end)return
 if(quiet){effect(i);settle(i,performance.now());return}
 if(begin(i,false))glide()
}
function next(){go(current===end?0:current+1)}
$('next').onclick=$('start').onclick=$('hint').onclick=next
$('back').onclick=()=>go(current-1)
window.addEventListener('wheel',e=>{
 if(paused||e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
 e.preventDefault()
 let dir=Math.sign(e.deltaY),now=performance.now(),gap=now-lastWheel,delta=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?game.clientHeight:1)
 lastWheel=now
 if(gap>140||wdir!==dir){wheelSum=0;wdir=dir}
 if(tr||swipe){wheelSum=-1;return}
 if(wheelSum<0&&(delta<64||gap<85))return
 wheelSum=Math.max(0,wheelSum)+delta
 if(wheelSum>=24){go(current+dir);wheelSum=-1}
},{passive:false})
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||paused||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
 if(e.key===' '&&e.target.closest('button,a,[role=button]'))return
 const keys={ArrowDown:current+1,ArrowRight:current+1,' ':current+1,PageDown:current+1,ArrowUp:current-1,ArrowLeft:current-1,PageUp:current-1,Home:0,End:end}
 if(Object.hasOwn(keys,e.key)){e.preventDefault();go(keys[e.key])}
})
game.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button||tr||paused)return
 let control=e.target.closest('button,a,[role=button]')
 if(control&&(e.pointerType!=='touch'||!e.target.closest('.visual')))return
 swipe={y:e.clientY,x:e.clientX,id:e.pointerId,t:performance.now(),control:!!control,captured:!control}
 if(!control)game.setPointerCapture(e.pointerId)
})
game.addEventListener('pointermove',e=>{
 if(!swipe||swipe.id!==e.pointerId)return
 let dy=swipe.y-e.clientY,d=Math.abs(dy)
 if(d<(swipe.control?14:8)&&!tr)return
 if(Math.abs(e.clientX-swipe.x)>d*2&&!tr)return
 if(!swipe.captured){game.setPointerCapture(e.pointerId);swipe.captured=true}
 if(!quiet&&!tr)begin(current+Math.sign(dy),true)
 if(tr?.dragging)tr.p=lim(dy*tr.dir/(game.clientHeight*.67),0,.98)
})
function fingerUp(e){
 if(!swipe||swipe.id!==e.pointerId)return
 let dy=swipe.y-e.clientY,d=Math.abs(dy),time=performance.now()-swipe.t
 if(swipe.control&&e.type==='lostpointercapture'&&e.target!==game)return
 let tap=!swipe.control&&d<8&&Math.abs(e.clientX-swipe.x)<9,ok=e.type==='pointerup'
 let commit=ok&&(d>Math.min(85,game.clientHeight*.135)||d>27&&time<330)
 swipe=null
 if(tr?.dragging)glide(commit&&Math.sign(dy)===tr.dir)
 else if(commit)go(current+Math.sign(dy))
 else if(ok&&tap)burst(e)
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(ev,fingerUp)
function openModal(id){
 if(tr?.dragging)settle(current,performance.now(),0)
 $(id).showModal();syncPause()
}
function shut(d){d.close();syncPause()}
for(let dlg of all('dialog')){
 dlg.addEventListener('close',syncPause)
 dlg.addEventListener('click',e=>{
 if(e.target.closest('[data-close]'))shut(dlg)
 else if(e.target===dlg){
 let r=dlg.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shut(dlg)
 }
 })
}
$('menu').onclick=()=>openModal('chapters')
grid.forEach((b,i)=>b.onclick=()=>{queuedChapter=null;shut($('chapters'));if(tr)settle(tr.to,performance.now(),0);go(i)})
function stats(){
 if($('chapters').open)shut($('chapters'))
 openModal('stats')
 $('details').scrollTop=0
}
all('[data-stats]').forEach(b=>b.onclick=stats)
all('[data-save]').forEach(b=>b.onclick=()=>{
 if(!$('posterImg').hasAttribute('src'))poster()
 openModal('share')
})
function setQuiet(){
 document.documentElement.classList.toggle('quiet',quiet)
 $('motion').setAttribute('aria-pressed',String(quiet))
 if(tr)settle(tr.to,performance.now(),0)
 if(quiet)sparks=[]
 if(cfg)render(performance.now())
 wake()
}
$('motion').onclick=()=>{quiet=!quiet;setQuiet()}
document.addEventListener('visibilitychange',syncPause)
window.addEventListener('resize',()=>{resize();sync()})
bootWidgets({tone,stats});resize();sync();setQuiet()
if(!quiet)pageBits[0].forEach((el,k)=>el.animate?.([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,delay:80*k,easing:'cubic-bezier(.14,.68,.25,1)',fill:'backwards'}))

}
