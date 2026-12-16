function bevel(G,x,y,w,h,face,edge=K,r=2){
 x=round(x);y=round(y);w=round(w);h=round(h)
 let stroke=Math.min(2,int(Math.min(w,h)/3)),r0=Math.min(r,int(h/2),int(w/2))
 for(let dy=0;dy<h;dy++){
 let edgeY=Math.min(dy,h-1-dy),cut=Math.max(0,r0-edgeY),inset=edgeY<stroke?0:Math.max(stroke,r0+1-edgeY)
 G.b(x+cut,y+dy,w-2*cut,1,edge)
 if(inset>0&&w>inset*2)G.b(x+inset,y+dy,w-2*inset,1,face)
 }
}
function shine(G,x,y,rad,rgb='255,220,128',alpha=.12){
 let {g,el}=G
 for(let i=5;i>=1;i--)el(x,y,round(rad*i/5),round(rad*i/5),'rgba('+rgb+','+alpha+')')
}
function indoors(S,G){
 let {b,el,l,poly,px,g}=G,{m,i,w,h,x,y,c}=S,lib=i===2,base=y+3,y0=m?y-154:16
 const wood=lib?'#502b36':'#1e4250',rim=lib?'#bc6647':'#367070',high=lib?'#eea75b':'#72c6a6',edge=lib?'#261929':'#10202b'
 const palette=lib?['#7a3841','#8c5541','#34404c','#495552','#aa4f38','#552e3e','#684451','#4c5265']:['#133446','#244a55','#336177','#8f4b3d','#44506a','#584947']
 b(0,0,w,h,edge)
 for(let k=0;k<w;k+=5)b(k,0,4,h,lib?'#301e2c':'#172732')
 if(lib){
 for(let a=-6;a<w+5;a+=69){
 for(let j=base;j>-5;j-=38){
 let dx=a
 while(dx<a+64){
 let wd=round(rnd()*5+3),ht=round(14+rnd()*17)
 let color=palette[int(rnd()*palette.length)]
 b(dx,j-ht,wd,ht,color);b(dx+1,j-ht+2,1,ht-2,'#ffc07926')
 if(rnd()>.28){b(dx+1,j-ht+4,wd-1,1,'#f7b14a99');b(dx+1,j-5,wd-1,1,'#f7b14a99')}
 dx+=wd+1
 }
 b(a,j,69,7,edge);b(a,j,69,4,wood);b(a,j,69,1,rim)
 }
 b(a-3,0,6,base,wood);b(a-3,0,1,base,rim);b(a+3,0,2,base,edge)
 }
 let top=y-166
 for(let d=0;d<9;d+=2)arch(G,x-50+d,top+d,100-d*2,154-d,[edge,rim,wood,high,'#394675'][d/2])
 b(x-42,top+55,84,86,'#595988');b(x-42,top+70,84,71,'#9776a4');b(x-42,top+81,84,60,'#d28a8c')
 el(x+21,top+36,14,14,'#fffad8');el(x+16,top+31,12,12,'#394675')
 for(let j=0;j<28;j++){
 let xx=x-30+int(60*rnd()),yy=top+18+int(rnd()*59);if((xx-x)**2+(yy-top-49)**2<1600)px(xx,yy,WH)}
 for(let j=-40;j<42;j+=9)pine(G,x+j,top+118,int(12+rnd()*27),'#524269')
 for(let d of [-25,0,25]){b(x+d-2,top+12+(d?7:0),5,126,edge);b(x+d-2,top+14+(d?7:0),1,123,rim)}
 b(x-42,top+51,84,5,edge);b(x-42,top+52,84,1,rim)
 for(let u of [-1,1]){
 let lx=x+u*61,ly=y-131
 b(lx,0,1,ly,edge);b(lx-2,ly-6,5,4,rim);b(lx-5,ly+4,11,14,'#fac06a');b(lx-3,ly+6,7,9,'#fffce7')
 poly([lx-11,ly+5,lx-4,ly-4,lx+4,ly-4,lx+11,ly+5],edge)
 b(lx-8,ly+16,17,3,edge);b(lx-7,ly+4,2,13,edge);b(lx+6,ly+4,2,13,edge)
 shine(G,lx,ly+10,24,'255,146,56',.085)
 }
 }else{
 for(let j=0;j<100;j++){
 let xx=rnd()*w,yy=rnd()*base
 if(xx<x-80||xx>x+89) {b(xx,yy,8+rnd()*60,1,'#26414b');b(xx,yy-1,2,3,'#2a5860')}
 }
 for(let xx of [x-72,x+69]){
 b(xx-5,y-146,15,130,edge);b(xx-4,y-144,13,128,wood)
 for(let v=0;v<15;v++){b(xx-2,y-140+v*8,3,3,rnd()>.32?'#58f6bf':'#175056');b(xx+2,y-140+v*8,4,3,'#163141')}
 }
 for(let a=0;a<4;a++){let z=y-155+a*5;b(x-66,z,140,2,'#224651');b(x-50+a*9,z,4,2,'#41837a')}
 }
 b(0,base-2,w,h-base+2,wood);b(0,base-2,w,3,rim);b(0,base-2,w,1,high)
 for(let j=0;j<145;j++)b(rnd()*w,base+rnd()*18,rnd()*26,1,rnd()>.5?rim:edge)
 b(0,base+15,w,h-base-15,edge);b(0,base+15,w,3,rim);b(0,base+19,w,4,wood)
 for(let j=0;j<w;j+=29)b(j,base+23,26,h,lib?'#2e1e2b':'#112534')
 if(lib){
 for(let a of [-1,1]){
 let xx=x+a*55
 for(let j=0;j<(a===1?2:3);j++){
 let dx=round(xx+rnd()*6);let color=palette[int(rnd()*8)]
 bevel(G,dx-17,base-8-j*8,35,10,color)
 b(dx-15,base-6-j*8,24,5,'#e6a96b');b(dx-15,base-5-j*8,23,1,'#fed59a')
 b(dx+13,base-6-j*8,1,5,high)
 }}
 }else{
 let u=x-63
 for(let a=0;a<11;a++){let dx=round(rnd()*24)-12,dy=round(7+rnd()*19)
 l(u,y-13,u+dx,y-13-dy,'#177051',2);el(u+dx,y-13-dy,3,5,a%2?'#53b880':'#82e291')}
 b(u-8,y-15,16,17,'#b8503e');b(u-5,y-13,4,15,'#ec7548');b(u-10,y-17,20,4,'#f39559')
 bevel(G,x+54,y-11,12,10,F);bevel(G,x+45,y-16,15,18,'#ffcb79');b(x+47,y-14,11,2,'#70413c')
 }
 let grd=m?g.createLinearGradient(0,y-195,0,y-100):g.createLinearGradient(w*.29,0,w*.58,0)
 grd.addColorStop(0,lib?'rgba(23,16,35,.91)':'rgba(14,26,37,.93)');grd.addColorStop(1,'rgba(13,14,27,0)')
 g.fillStyle=grd;g.fillRect(0,0,w,h)
 S.sky=G
}
const terminalText=['阅读','发言','点赞']
// Lay the moving leaf and both resting pages on the same surface.
// Sampling the identical material at contact prevents a last-frame texture swap.
function openBook(G,t,entry){
 const {g,b,l,el,poly,px}=G
 const z=-13+round((1-entry)*12)
 el(0,8,48,4,'#341827ab')
 shine(G,0,z-21,52,'255,171,56',.06)
 g.save();g.translate(0,z)
 const arch=u=>-5.8*Math.sin(u*2.56)-u*1.2
 for(const side of [-1,1]){
   g.save();g.scale(side,1)
   poly([-2,2,16,-1,36,-4,51,-2,40,-44,7,-42,0,-37],'#371c31')
   poly([0,0,19,-4,35,-5,49,-4,39,-42,5,-40,0,-38],'#db5330')
   poly([1,-2,18,-5,34,-6,48,-5,39,-42,0,-39],'#ff9641')
   for(let xx=0;xx<46;xx++){
     const u=xx/45,dy=round(arch(u)),far=xx>35?round(30*(xx-35)/10):0
     b(xx,-41+dy+far,1,39-far,'#9c4931')
     for(let j=0;j<10;j++)px(xx,-12+dy+j,j===9?'#aa582c':j%3===0?'#d4974b':'#ffe093')
   }
   g.restore()
 }
 // The edge lifts first. On landing the spine meets the stack before the tip.
 const phase=(t*.37+.06)%1
 const N=46,point=(r,v)=>[round(mix(r[0].x,r[1].x,v)),round(mix(r[0].y,r[1].y,v))]
 function sheet(time){
   let ribs=[]
   for(let j=0;j<=N;j++){
     const u=j/N,ends=[]
     for(const v of [0,1]){
       const liftAt=.205*(1-u)+.045*(1-v)
       const landAt=.604+.184*u+.025*v
       const mid=.42+.09*u+.016*v
       const q=time<mid?.5*lim((time-liftAt)/(mid-liftAt)):.5+.5*lim((time-mid)/(landAt-mid))
       const angle=Math.PI*smooth(q)
       const s=Math.sin(angle),a=angle+s*(.24-.43*u+.1*v)
       const prev=ribs[j-1]?.[v],ds=(35+v*10)/N
       const x=j?prev.x+Math.cos(a)*ds:0,height=j?prev.h+Math.sin(a)*ds:0
       const after=lim((time-landAt)/.151)
       const flex=1.95*u*u*Math.sin(Math.PI*after)**2*(1-.28*v)
       ends.push({x,h:height,y:-42+30*v+arch(u)*(1-.39*s)-height*.97-flex,a})
     }
     ribs.push(ends)
   }
   return ribs
 }
 function paint(ribs){
   for(let j=1;j<=N;j++){
     const a=ribs[j-1],d=ribs[j],theta=d[0].a,u=j/N
     const left=theta>Math.PI/2
     let tone=left?'#fff5c9':'#ffe8a6'
     if(u<.07)tone='#dc9146'
     else if(u<.15)tone='#facf7d'
     else if(u<.64)tone=left?'#fffde5':'#fff8d1'
     if(theta>.89&&theta<1.54)tone='#fffde6'
     if(theta>=1.54&&theta<2.32)tone='#ffe19b'
     const a0=point(a,0),a1=point(a,1),d0=point(d,0),d1=point(d,1)
     poly([...a0,...a1,...d1,...d0],tone)
     l(...d0,...d1,tone)
     l(...a0,...d0,'#ecb260');l(...a1,...d1,'#fffde6')
     if(j===N)l(...d0,...d1,'#ffedaa')
   }
   for(let v=5;v<28;v+=3){
     const k=round(N*(.88-(v%4)*.045))
     for(let j=10;j<=k;j++){
       const a=ribs[j-1],d=ribs[j],theta=d[0].a
       if(Math.abs(Math.cos(theta))<.24)continue
       l(...point(a,v/30),...point(d,v/30),v===5?'#b77538':theta>1&&theta<2.3?'#edc67e':'#cea05f')
     }
   }
 }
 const moving=sheet(phase)
 paint(sheet(1));paint(sheet(0))
 const tip=moving[N][1]
 if(tip.h>.05){
   for(let k=0;k<2;k++){
     g.globalAlpha=(.058+.052*k)*lim(tip.h/8)
     let x=tip.x-1-k*3
     poly([0,-12,x,-17,x*.78,-45,0,-42],'#a05a22')
   }
   g.globalAlpha=1
 }
 // The sheet stays in place until the next cycle. Its silhouette, ruling
 // and ink now exactly match the receiving side throughout the pause.
 paint(moving)
 for(let j=0;j<27;j++){
   let bend=round(8+Math.min(j,8)*.22+Math.sin(j*.21+t*1.35)*(j/26)**2*1.6)
   for(let s=0;s<6;s++){
     if(j>25-Math.min(s,5-s)*1.65)continue
     px(bend+s,-20+j,s===0||s===5?'#952137':j<4?'#ff7864':j<13?'#d12838':s===1?'#ff824f':'#f54132')
   }
 }
 g.restore()
 return z
}

function insideMove(S,G,t,slide,entry){
 let {x,y,w,h,m,i}=S,{g,b,l,el,poly,px}=G
 g.save();g.translate(round(x+28*slide),round(y-7*slide))
 if(i===2){
 let edge='#371c31'
 for(let u of [-1,1]){
 let xx=u*58,d=u===1?-16:-24
 b(xx-7,d-2,15,3,'#ce7548');b(xx-3,d-20,7,18,'#fff3ad');b(xx+2,d-19,2,17,'#eeaa55')
 b(xx,d-23,1,5,edge);el(xx,d-26,3,5,'#fd852e');el(xx+round(Math.sin(7*t)),d-26,2,4,F)
 shine(G,xx,d-26,15,'255,166,57',.095)
 }
 const z=openBook(G,t,entry)
 for(let q=0;q<27;q++){
 let v=(q*.237+t*.28)%1,xx=round(Math.sin(q*4.8+t+v)*v*42),yy=z-27-round(v*97)
 g.globalAlpha=Math.sin(v*Math.PI);dotstar(G,xx,yy,q%5?1:3,q%2?'#ffe37d':F)
 }g.globalAlpha=1
 }else{
 let frame='#c4c8a5',shadow='#768376'
 el(0,6,52,4,K)
 bevel(G,-20,-23,40,19,shadow);bevel(G,-31,-11,62,9,frame)
 bevel(G,-55,-109,110,91,shadow, K,4)
 b(-51,-107,100,84,frame);b(-48,-107,95,2,F);b(-53,-103,2,75,'#e1e7c9')
 bevel(G,-47,-100,94,66,'#193733','#505e59',3)
 b(-43,-97,86,60,'#0d2e29');b(-41,-93,82,52,'#0a2524')
 let count=round(entry*3)
 for(let idx=0;idx<count;idx++){
 let yy=-84+idx*17
 l(-36,yy-3,-33,yy,'#6bfaaa');l(-33,yy,-36,yy+3,'#6bfaaa')
 let dots=termGlyphs[idx]
 if(dots)g.drawImage(dots,-28,yy-7)
 else for(let j=0;j<terminalText[idx].length;j++)b(-27+13*j,yy-5,10,10,'#77ffbc')
 b(29,yy-1,2,3,'#ffd744');l(29,yy,31,yy+2,A,2);l(31,yy+2,36,yy-4,A,2)
 }
 for(let j=0;j<29;j++)b(-43,-96+j*2,86,1,'#0611142f')
 if(t%1<.6)b(22,-46,4,1,'#8bfad3')
 b(-43,-30,18,4,shadow);b(32,-30,11,5,K);b(34,-29,6,2,'#54fc84')
 for(let j=0;j<7;j++)b(-7+4*j,-31,2,5,shadow)
 b(-14,-118,28,9,shadow);b(-10,-116,21,5,K);b(-6+int(12*(.5+.5*Math.sin(t*2))),-115,4,3,'#ff7265')
 poly([-35,-9,34,-9,40,8,-41,8],K);poly([-34,-8,33,-8,38,5,-39,5],frame)
 for(let j=0;j<3;j++)for(let k=0;k<13;k++)b(-32+k*5,-6+3*j,4,2,(j*13+k===int(t*9)%39)?'#ed774d':shadow)
 b(-9,1,18,3,shadow)
 for(let j=0;j<3;j++){let r=(t*.32+j*.33)%1;g.globalAlpha=.65*(1-r);l(50+round(3*Math.sin(r*9)),-18-int(17*r),52+round(3*Math.sin(r*8)),-21-int(17*r),F,2)}
 g.globalAlpha=1
 }
 g.restore()
}
const termGlyphs=[]
function speech(G,x,y,w,h,fill,dir=1){
 let {b}=G,x0=round(x-w/2),y0=round(y-h/2),tip=round(x+dir*w*.15),base=y0+h-1
 bevel(G,x0,y0,w,h,fill,K,5)
 b(x0+6,y0+2,w-12,1,'#ffffff95')
 b(x0+4,base-3,w-8,2,'#2a163625')
 for(let j=0;j<8;j++){
 let half=10-j,xx=tip+(dir===1?j:-9)
 b(xx,base-1+j,half,1,K)
 if(j<6)b(xx+2,base-1+j,half-4,1,fill)
 }
 b(tip+(dir>0?1:-8),base-3,7,2,fill)
}
function centerpiece(S,G,t,e){
 let {i,x,y,h,w,m,c}=S,{g,b,el,px,poly,l}=G
 let lift=round((1-e)*24),u=round(Math.sin(t*2.15)*2)
 if(i===0||i===4||i===9){
 if(m)suit(G,x,y,t)
 else{
 let canvas=S.penguin||(S.penguin=init(106,108))
 canvas.g.clearRect(0,0,106,108)
 suit(canvas,53,98,t)
 g.drawImage(canvas.cvs,x-64,y-119,128,131)
 }
 if(i===0){
 let v=x-(m?39:46),r=y-(m?99:113)+u
 speech(G,v,r,34,27,WH)
 iconOn(G,'heart',v,r,1)
 dotstar(G,x+(m?41:47),y-(m?74:94)+u,3,F);dotstar(G,x+(m?34:41),y-(m?81:102),1,F)
 }else if(i===4){
 shine(G,x-16,y-30,27,'90,171,255',.045)
 let a=round(x-38),v=round(y-101)+u
 speech(G,a,v,33,21,'#c4cff4');for(let j=0;j<3;j++)b(a-8+6*j,v-1-(int(t*4)%3===j?2:0),3,3,K)
 }
 return
 }
 g.save();g.translate(x,y+lift)
 if(i===1||i>=10){
 // HTML charts carry the interactive foreground.
 }else if(i===3){
 let list=[[-23,-74,58,36,'#a2dcfc',1],[30,-114,40,26,'#ffdc4a',-1],[34,-38,52,30,'#8de4a8',-1],[-35,-21,32,22,WH,1],[8,-69,55,36,WH,-1]]
 list.forEach(([xx,yy,ww,hh,clr,sign],j)=>{
 let v=yy+round(3*Math.sin(t*1.9+j))+round((1-smooth(e*1.9-j*.2))*29)
 if(e*1.9<j*.2)return
 if(j===0){xx-=12;v-=18}
 speech(G,xx,v,ww,hh,clr,sign)
 if(j===1||j===3)iconOn(G,j===1?'star':'heart',xx,v)
 else if(j===4){for(let k=0;k<3;k++)b(xx-12+k*10,v-2-(int(t*4)%3===k?3:0),5,5,K)}
 else {b(xx-ww/2+7,v-5,ww-16,3,K);b(xx-ww/2+7,v+3,ww-25,3,K)}
 })
 }else if(i===5){
 let yy=-76+u
 shine(G,0,yy,67,'255,75,138',.096)
 let fac=1+.032*Math.pow((Math.sin(t*5.6)+1)*.5,6)
 g.save();g.translate(0,yy);g.scale(fac,fac);iconOn(G,'heart',0,0,m?5:6);g.restore()
 for(let j=0;j<7;j++){
 let a=j*.92+t*.31
 dotstar(G,round((m?52:62)*Math.sin(a)),yy+round(46*Math.cos(a)),j%2?2:3,F)
 }
 }else if(i===6){
 // A heart balloon carries the little pilot above the lake.
 let swing=round(4*Math.sin(t*.85)),bob=round(4*Math.sin(t*1.64))
 g.save();g.translate(swing,-11+bob)
 let p=round(2.6*Math.sin(t*1.7-.6))
 for(let s of [-1,1]){
 l(s*27,-82,s*13+p,-21,'#562d33',2)
 l(s*25,-82,s*12+p,-21,'#ffd380')
 l(s*9,-71,s*10+p,-20,'#6f3531')
 }
 g.save();g.translate(p,0)
 // Basket, tiny headphones and scarf
 el(0,-24,12,12,K);el(-1,-23,9,8,'#ffefbf')
 for(let s of [-1,1]){el(s*4-1,-24,4,5,F);b(s*4-2,-26,2,t%4<3.8?4:1,K)}
 b(-4,-22,6,2,'#ff8e26');b(-3,-20,4,1,'#cf5732')
 b(-7,-35,14,2,A);b(-10,-33,3,2,A);b(7,-33,3,2,A)
 b(9,-30,4,8,K);b(10,-29,2,6,A)
 poly([6,-19,18,-18,25,-22+u,25,-18+u,18,-14,6,-15],'#c31e34')
 poly([-17,-18,18,-18,14,1,-14,1],K)
 poly([-15,-16,16,-16,12,-1,-12,-1],'#ab522f')
 for(let j=0;j<3;j++)for(let q=0;q<5;q++)b(-12+q*5,-13+j*4,4,3,(j+q)%2?'#f89438':'#d26b35')
 bevel(G,-18,-19,37,7,'#f3ac49','#502338',2);b(-15,-17,30,1,'#ffe375')
 b(-10,-12,2,11,'#723324');b(9,-12,2,11,'#723324')
 el(-8,-18,4,3,K);el(7,-18,4,3,K)
 g.restore()
 let top=-129
 shine(G,0,-91,51,'255,180,72',.12)
 // Overlapping gores follow the silhouette of the balloon.
 let size=43
 for(let j=-size;j<=size;j++){
 let a=Math.abs(j)/size
 let y0=top+round(19*(1-Math.sqrt(Math.max(0,1-((a-.5)*2)**2))))
 let y1=top+round(77-38*Math.pow(a,1.17)-19*Math.pow(a,8))
 if(a===1)y1=y0
 let H=y1-y0
 b(j,y0,1,H+1,'#422333')
 if(H<7||a>.954)continue
 for(let k=2;k<H-1;k++){
 let v=k/H,sp=a-.08*Math.sin(v*3.14)
 let c=j<0?'#ff5147':'#ef2942'
 if(sp<.07)c='#d22640'
 if(sp>.71)c=j<0?'#ec3240':'#b91b3d'
 if(sp>.38&&sp<.44)c=j<0?'#ff8660':'#ff504b'
 if(v>.83)c=j<0?'#d62640':'#ad1636'
 if(k<5&&j<33)c='#ffb07a'
 if(k>H-5)c='#761d39'
 px(j,y0+k,c)
 }}
 el(-28,top+13,6,4,'#ffbaa0');el(-32,top+17,4,5,'#ffcd9c');b(-32,top+12,5,4,F);b(-27,top+9,4,3,F);b(-36,top+24,3,3,F)
 dotstar(G,23,top+15,2,'#ffa888')
 bevel(G,-7,-58,15,7,'#ffbf4b','#5a2532',2)
 for(let j=0;j<5;j++){
 let z=(t*.22+.39*j)%1,dx=round((j%2?-1:1)*(46+14*Math.sin(z*3+j))),dy=-8-round(z*113)
 g.globalAlpha=lim(Math.sin(Math.PI*z)*1.7);iconOn(G,'heart',dx,dy,1)
 }
 g.globalAlpha=1;g.restore()
 }else if(i===8){
 el(0,-2,45,5,'#17132799')
 shine(G,0,-68,81,'255,207,60',.075)
 for(let n=0;n<13;n++){
 let a=n*tau/13+t*.18,r=73+Math.sin(n*12+t)*4
 g.globalAlpha=.23
 poly([0,-70,round(r*Math.cos(a)),round(-70+r*Math.sin(a)),round(r*Math.cos(a+.17)),round(-70+r*Math.sin(a+.17))],'#ffec72')
 }
 g.globalAlpha=1
 bevel(G,-37,-18,74,20,'#584578')
 b(-34,-15,68,3,'#a68fbe');b(-34,-5,68,3,'#382b53')
 iconOn(G,'trophy',0,-71+u,6)
 for(let q=0;q<8;q++){let a=q*.76+t*.46
 dotstar(G,round(Math.cos(a)*63),round(-74+Math.sin(a)*54),q%2?3:1,F)}
 }
 g.restore()
}
function fireworks(G,x,y,t,colr,scale=1){
 let {b,l,el,px,g}=G
 if(t<.18){let yy=y+round((.18-t)*360);l(x,yy,x,yy+7,colr);return}
 if(t>.83)return
 let f=(t-.18)/.65,rad=(1-(1-f)**3)*scale
 for(let k=0;k<24;k++){
 let a=k*tau/24,r=rad*(k%3?27:19)
 let xx=round(x+r*Math.cos(a)),yy=round(y+r*Math.sin(a)+f*f*18)
 g.globalAlpha=lim(1.5-1.5*f)
 if(f<.38)l(xx,yy,xx-round(4*Math.cos(a)),yy-round(4*Math.sin(a)),k%3?colr:F)
 else b(xx,yy,k%3?2:1,2,k%3?colr:F)
 }
 g.globalAlpha=1
}
function motes(S,G,t){
 let {w,h,x,y,m,c,i}=S,{b,px,el,g}=G
 if(i===5||i===9){
 fireworks(G,x-(m?66:70),y-126,(t*.33+.12)%1,i===9?F:'#ffce54',.78)
 fireworks(G,x+(m?62:65),y-113,(t*.33+.53)%1,i===9?'#fff9c4':'#a1fff7',.66)
 }
 for(let j=0;j<19;j++){
 let a=(t*(.04+.008*(j%5))+.137*j)%1
 let dx=round(x+Math.cos(11.78*j+t*.45)*(.24*w+15*Math.sin(t*2+j)))
 let dy=round(y+10-a*(m?145:140))
 if(i===1){dy=round(y-152+a*162);dx+=round(Math.sin(1.2*t+3*j)*10)}
 if(Math.abs(dx-x)<40&&Math.abs(dy-y)<100)continue
 g.globalAlpha=Math.sin(a*Math.PI)*(.7+.28*Math.cos(4*t+j))
 if(i===1){
 b(dx,dy,4,2,'#cf4820');b(dx+1,dy-1,3,2,'#ff7d25')
 }else if(j%6===0)dotstar(G,dx,dy,1,F)
 else b(dx,dy,j%3?1:2,1,i===4?A:F)
 }
 g.globalAlpha=1
}
