const K='#191929',F='#fff7df',WH='#fffef4',A='#ffd23c'
const scenes=[
 ['63c6ff','bbecfa','ffefa9','fffde6','d6edee','a7dbed','badada','86afc5','577ba1','327580','19535e','103640','3ca5b1','7bdaac','badb42','60a742','376735','7b4c38','472a30','251e29','fe9953'],
 ['ffb863','ffe599','ffe4a1','fffad7','fde5a8','fac184','eba15a','d78147','ae584a','a4563a','6b3934','382337','dc8858','ffcd66','ffcf50','f28b34','b44f32','91513e','572731','32202b','ee4d26'],
 ['131327','282842','7c4a46','ffda88','ed8464','6c4d7f','695e90','484971','3c375d','29274b','18192c','151528','454167','6b5875','de7352','a4414b','713354','744133','46253b','251927','ffb642'],
 ['ffc499','ffdbb4','fff0ba','fff8de','ffc1a3','ee9692','e6a39e','c77f8b','ac687e','935372','583557','362749','ae6778','e48b7d','f9b34f','df7440','a24742','ab5b42','703243','372232','ffcc45'],
 ['0f1337','252769','ac6b96','6c66a5','534588','3e397d','554589','473974','2c2d62','202951','152043','101530','242960','544482','6592ba','3f638d','253f6c','303663','1f2141','101329','ffba63'],
 ['211543','603785','fb8597','c989ce','9260ab','754199','713e91','582980','3b265e','38205f','1c1a41','131230','452060','cb4780','f77a81','b54471','603c63','512659','331c4d','1b1436','ffda44'],
 ['ff9084','ffbf88','fff4b1','fff2c5','ffcf97','ff967b','ef977e','d96462','b84e5a','9d465e','68375c','452d51','ef8075','ffd29a','ffe284','ef8545','bb4a3a','9c4b46','652842','331d35','ff5147'],
 ['101c2a','17384a','345869','73a4b5','52849c','285a6c','487986','285969','23485a','123441','102b3c','0e1b2b','26465c','297b83','c7f46a','57af82','18705d','733e31','47253b','231e30','ffbc43'],
 ['394585','a4a9df','fbc7a3','fff2e2','fbdac9','e6b5b6','ab91bf','856fa6','594880','483e79','362d5b','251f47','865e9d','f7aeb7','efb983','b6706c','7a465a','703451','442746','291e38','f7a848'],
 ['ffb24b','ffdb64','fff0a5','fffde3','ffeaad','ffcc7b','f2a966','e08649','bc6143','8a7047','4f5642','253f3a','e4974e','ffdc74','ffc840','afae32','547538','774233','462431','201e28','fc6638']
].map(a=>a.map(x=>'#'+x))
// New locations between the terminal and the dawn.
for(let [base,opts] of [
 [0,['74dcd4','ceeec6','ffedaa','ffffd7','d8eed4','85dcc6','9dd9bd','6cbfa8','478c92','39787d','20606c','123843','3bbca7','90e0c0']],
 [4,['0f1736','18385e','6e93bb','6474a1','243765','5b649d','30496d','284761','233856','1d3449','102943','091b30','112645','2f5771']],
 [3,['ffbc78','ffe795','fff2b8','fffbe9','ffd4b3','ffb972','ed9e62','dd844b','a2664b','a35341','803c3a','542f3c','b65353','ffc869']],
 [5,['122c4a','305278','c079a5','506c93','3e7090','50839b','3c7099','195376','1c5170','28465c','172b48','101832','122d48','506498']],
 [5,['251a42','543870','df849c','9e80b9','7760a9','8873b6','513f83','44336d','332d68','34224e','201742','110e29','251737','774775']]
]) scenes.push(scenes[base].map((c,i)=>opts[i]?'#'+opts[i]:c))

const lim=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),mix=(a,b,p)=>a+(b-a)*p,int=Math.floor,round=Math.round,
 smooth=x=>{x=lim(x);return x*x*(3-2*x)},tau=Math.PI*2
function col(a,b,t){let n=parseInt(a.substring(1),16),m=parseInt(b.substring(1),16);return 'rgb('+[16,8,0].map(s=>round(mix(n>>s&255,m>>s&255,t))).join(',')+')'}
function stripe(G,y1,y2,start,end,step=3){let w=G.cvs.width;for(let y=y1;y<y2;y+=step)G.b(0,y,w,step,col(start,end,(y-y1)/(y2-y1)))}
function dotstar(G,x,y,s,c){
 G.b(x-s,y,s*2+1,1,c);G.b(x,y-s-1,1,s*2+3,c);if(s>1)G.b(x-1,y-1,3,3,c);if(s>3)G.b(x,y,1,1,WH)
}
function iconOn(G,ic,x,y,scale=1){
 let arr=patterns[ic]
 G.sprite(arr,Math.round(x-arr[0].length*scale/2),Math.round(y-arr.length*scale/2),colors,scale)
}
function cloud(G,x,y,w,h,c){
 let {b,el,g}=G,parts=[]
 for(let i=0;i<16;i++){
 let t=i/15,u=h*(.12+.58*Math.sin(t*Math.PI))*(.64+rnd()*.65),r=round(w*(.04+rnd()*.085))
 parts.push([round(x+t*w),int(y-u*.38),r,Math.max(1,round(u*.77))])
 }
 for(let j=0;j<3;j++){
 let co=c[j===0?5:j===1?4:3]
 for(let a of parts){
 let [xx,yy,rx,ry]=a
 let dy=j*round(h*.085)
 el(xx-dy,yy-dy,rx,ry,co)
 }
 b(x-1,y-1-j*2,w+1,3,co)
 }
 for(let i=0;i<6;i++)b(x-10+rnd()*(w+15),y+h*.21+int(rnd()*5),w*(.08+rnd()*.32),1,c[3])
}
function pine(G,x,y,h,k,l){
 const {b}=G
 let u=Math.max(1,int(h*.033))
 b(x-u,y-h*.83,u*2+1,h*.85,k)
 for(let j=0;j<5;j++){
 let hh=Math.floor(h*(.23+j*.03)),w=h*(.083+j*.027),dy=y-h+h*j*.155
 for(let i=0;i<hh;i++){
 let v=round((i/hh)**1.17*w+rnd()*.8)
 b(x-v,dy+i,2*v+1,1,k)
 if(l&&rnd()>.18)b(x-v,dy+i,v*(.3+rnd()*.65)+1,1,l)
 if(i>hh*.96&&rnd()<.74)for(let q=0;q<5;q++)b(x+(rnd()-.5)*2*v,dy+i,1,round(rnd()*3),k)
 }
 }
}
function peaks(G,W,base,pts,sc,c,detail){
 let {b,l,px}=G,ys=[],j=0
 for(let x=0;x<W;x++){
 let a=x/W
 if(j<pts.length-2&&a>pts[j+1][0])j++
 const t=(a-pts[j][0])/(pts[j+1][0]-pts[j][0])
 ys.push(round(base-sc*mix(pts[j][1],pts[j+1][1],t)+Math.sin(x*.32)+Math.sin(x*.16)*1.4+1.6*(rnd()-.5)))
 }
 for(let x=0;x<W;x++){
 let y=ys[x],lit=(ys[Math.min(x+4,W-1)]-ys[Math.max(x-4,0)])<0
 b(x,y,1,base-y+1,c[1])
 if(!detail)continue
 let h=base-y
 if(lit){
 let z=int(h*(.5+rnd()*.2))
 l(x,y,x-z*.35,y+z,c[0],2)
 }
 }
 if(detail){
 let accents=[]
 for(let x=0;x<W;x++){
 let y=ys[x],ht=base-y,lit=ys[Math.min(x+3,W-1)]<ys[Math.max(0,x-3)]
 let len=int((ht-sc*.57)*.77+Math.sin(x*.5)*3+rnd()*4)
 if(len<1)continue
 for(let z=0;z<len;z++){
 let j=round(x-z*.5)
 if(ys[j]<=y+z)px(j,y+z,lit?c[2]:c[3])
 }
 if(rnd()<.14)l(x,y+len,x-int(rnd()*6),y+len+int(rnd()*8),lit?c[2]:c[3])
 }}
}
function arch(G,x,y,w,h,color){
 let {b,el}=G
 el(x+w/2,y+w/2,int(w/2),int(w/2),color);b(x,y+w/2,w,h-w/2,color)
}
function backdrop(S){
 let {w,h,x,y,hz,m,i,c}=S,night=[4,5,11,13,14].includes(i),sc=m?68:85,sky=init(w,h),{b,el,l,px,g}=sky
 seed=3383+i*243
 stripe(sky,0,int(hz*.64),c[0],c[1],3)
 stripe(sky,int(hz*.64),hz+2,c[1],c[2],2)
 for(let k=0;k<75;k++)b(w*rnd(),hz*rnd(),rnd()*22+2,1,'#ffffff10')
 if(i===2||i===7)return indoors(S,sky)
 let sunX=int(x+(m?-.29*w:i===4?-.12*w:i===5?.07*w:-.16*w)),sunY=round(m?y-84:i===4?hz-116:i===5?hz-88:i===8?hz-102:hz-72)
 if(i===10||i===12){sunX=round(w*.49);sunY=hz-50}
 if(i===0){sunY=m?y-92:hz-117;sunX=m?int(.138*w):int(.727*w)}
 let R=i===0?17:i===4?18:i===6?31:i===9?39:i===8?24:21
 if(![5,11,13,14].includes(i)){
 for(let j=6;j>0;j--)el(sunX,sunY,R+j*j,R+j*j,night?'#adc1ff0d':'#fffed716')
 el(sunX,sunY,R+2,R+2,night?'#9eaff9':'#ffe699');el(sunX,sunY,R,R,night?'#fcf0cc':'#fffad9')
 if(i===4){
 for(let t of [[-6,2,4],[9,-3,3],[2,-11,2],[-7,9,1],[4,8,2]])el(sunX+t[0],sunY+t[1],t[2],t[2],'#edd7b6')
 }else for(let t=0;t<5;t++)b(sunX-R-7+rnd()*10,sunY+R*.2+rnd()*R*.94,4+rnd()*R,1,c[2])
 }
 if(!night){
 for(let n=0;n<4;n++){
 let X=sunX-8-n*18
 sky.poly([X,sunY-18,X-9,sunY-18,X-99,hz,X-71,hz],'#fffdeb15')
 }}
 const stars=[]
 if(night||i===8)for(let j=0;j<(night?105:46);j++){let a=int(rnd()*w),d=int(rnd()*hz*.85)
 if((a-sunX)**2+(d-sunY)**2<(R+6)**2&&i!==5)continue
 if(m&&d<h*.42||!m&&a<w*.5&&d>h*.14&&d<h*.65){px(a,d,'#ffffff33');continue}
 stars.push([a,d,rnd()*7,int(rnd()*3)])}
 let cumulus=init(w+90,h)
 if(!night){
 for(let a=0;a<w+100;a+=28+int(30*rnd()))cloud(cumulus,a,hz-10-int(12*rnd()),28+rnd()*60,12+rnd()*16,c)
 cloud(cumulus,w*.4+35,hz-29,66,24,c)
 cloud(cumulus,w*.8+50,hz-(m?58:68),w*.23,31,c)
 if(!m){cloud(cumulus,10,hz-22,61,24,c);cloud(cumulus,w*.59,hz-106,35,11,c);cloud(cumulus,w*.85+40,hz-130,48,13,c)}
 else cloud(cumulus,12,hz-71,39,15,c)
 }else{
 cumulus.g.globalAlpha=.35;cloud(cumulus,w*.71,hz-61,76,10,c);cloud(cumulus,35,hz-14,88,9,c);cloud(cumulus,w*.98,hz-119,59,10,c);cumulus.g.globalAlpha=1
 }
 let far=init(w+60,h)
 let pts=[[0,.74],[.09,.36],[.15,.51],[.25,.23],[.34,.3],[.44,.4],[.55,.7],[.6,.58],[.68,.87],[.73,.63],[.78,.68],[.84,.39],[.96,.86],[1,.68]]
 if(![3,5,12,13,14].includes(i)){
 peaks(far,w+60,hz,pts,sc*(night?.6:.94),[c[6],c[6]],false)
 peaks(far,w+60,hz,[[0,.77],[.06,.57],[.13,.45],[.23,.31],[.29,.34],[.33,.26],[.39,.3],[.44,.19],[.51,.39],[.535,.56],[.565,.49],[.607,.79],[.63,.68],[.663,.92],[.72,.51],[.79,.26],[.84,.48],[.92,.91],[1,.41]],sc*(night?.42:.87),[c[7],c[8],night?c[6]:c[3],c[4]],true)
 }
 let water=init(w,h)
 stripe(water,hz,h,c[13],c[12],3)
 for(let j=0;j<w*.82;j++){
 let d=int(rnd()*(h-hz)),xx=int(rnd()*w);water.b(xx,hz+d,rnd()*14+2,1,rnd()>.4?'#fffde433':c[12]+'60')
 }
 let mid=init(w+88,h)
 if([3,5,12,13,14].includes(i))town(S,mid)
 else{
 for(let j=0;j<3;j++){
 let cols=[c[9],c[10],c[11]],mwidth=w+88
 for(let a=0;a<mwidth;a++){
 let n=(a-44)/w,side=lim((.39-n)*3)+lim((n-.54)*3)
 let v=round(hz-(4+25*side+3*Math.sin(.051*a+j)+3*Math.sin(.138*a))*(1-j*.32)+j*6)
 let end=hz+1+int((j*5+side*6)*(1.3+Math.sin(a*.033)*.25))
 if(j>0&&side<.08+j*.17)continue
 let k=cols[j]
 mid.b(a,v,1,Math.max(1,end-v),k)
 if(!night||j<2){
 if(rnd()<.44)pine(mid,a,v+3,round(4+side*8*rnd()+j*1.2),k)
 }else if(rnd()<.27)mid.b(a,v+3,2,1,'#ffa862')
 if(j>0&&rnd()>.38)mid.b(a,end+rnd()*6,2+rnd()*5,1,k+'85')
 }
 }
 }
 let near=init(w+106,h)
 if(i!==3&&i!==5){
 for(let j=0;j<10;j++){
 let a=50+rnd()*.17*w
 pine(near,round(a),h-4,round(17+(1-(a-50)/(.17*w))*52*rnd()),c[11],c[10])
 }
 pine(near,49,h-4,93,c[11],c[10])
 pine(near,52+w,h-9,133,c[11],c[10])
 }
 if(i===4)lighthouse(S,near)
 if(i<10&&![1,3,5].includes(i)){
 let edge=m?x-76:x-(i===0||i===4||i===9?74:63),baseline=y-1
 for(let j=0;j<12;j++){
 let xx=round(x+52+rnd()*(w-x)+54)
 pine(near,xx,y,round(34+rnd()*lim((xx-52-x)/80)*77),c[10],c[9])
 }
 pine(near,w+46,y+1,104,c[11],c[10])
 pine(near,w+25,y+1,61,c[11],c[10])
 ledge(S,near,edge+52,baseline, w-edge+54)
 }
 for(let j=0;j<99;j++){
 let a=int(rnd()*(w+106)),v=int(h-8-4*Math.sin(a*.032)-rnd()*(a<130||a>w-30?11:5))
 near.el(a,v+9,9,9,c[11])
 if(j%2===0&&i!==5&&i!==3)near.b(a,v,3,1,c[10])
 }
 Object.assign(S,{sky,far,cumulus,water,mid,near,stars,sunX})
}
function town(S,G){
 const {i,w,h,hz,m,c}=S,{b,el,px,l,poly}=G,high=[5,13,14].includes(i)
 for(let j=0;j<3;j++){
 let ox=0,k=c[8+j],shade=c[9+j]
 while(ox<w+88){
 let width=int(rnd()*12)+9+j*2,low=hz+9+j*8,top=round(hz-6-rnd()*(high?48:24)+j*7-Math.sin(ox*.037)*7)
 if(high){
 if(rnd()<.27){top-=14;b(ox+3,top-5,width-6,6,shade);b(ox+5,top-13,1,11,shade);px(ox+5,top-14,'#ffb173')}
 b(ox,top,width,low-top,k);b(ox+1,top,2,low-top,c[7+j]);b(ox+width*.7,top,width*.3,low-top,shade)
 for(let xx=ox+3;xx<ox+width-2;xx+=4)for(let y=top+3;y<low-2;y+=5){
 if(rnd()<.4)b(xx,y,2,2,['#ffce74','#ff7c9a','#af75df','#fd667e'][int(rnd()*4)])
 }
 if(rnd()<.46)b(ox+width-3,top+1,1,int(10+rnd()*18),rnd()<.5?'#f772da':'#80cfee')
 }else{
 let roof=j===0?c[7]:j===1?'#995074':'#82344b'
 b(ox,top,width,low-top,j===1?'#ed9470':k);b(ox+width*.6,top,width*.4,low-top,shade)
 b(ox+width-6,top-11,3,8,roof)
 poly([ox-2,top+1,ox+int(width*.35),top-10,ox+width*.74,top-10,ox+width+2,top+1],roof)
 l(ox-2,top,ox+int(width*.35),top-10,'#ffcd84',2)
 for(let a=ox+2;a<ox+width-2;a+=6)for(let q=top+4;q<low-4;q+=8)b(a,q,3,4,rnd()<.5?'#ffdf7d':c[10])
 }
 ox+=width+int(rnd()*4)
 }}
 b(0,hz+19,w+88,9,c[11])
 for(let k=0;k<w+88;k+=3)b(k,hz+26+rnd()*7,2,1,rnd()>.45?'#ffd588':'#dd568a')
}
function ledge(S,G,x,y,len){
 let {b,el,l,poly,px}=G,{c,w,h,i}=S
 for(let j=0;j<len;j++){
 let d=j<7?12:j<13?7:j<20?3:j<31?1:0,sy=y+d+(j>112?-2:0)
 b(x+j,sy,1,h-sy,c[19]);b(x+j,sy+8,1,11+rnd()*20,c[18])
 if(rnd()<.3)for(let t=0;t<4;t++)b(x+j,sy+10+int(20*rnd()),int(rnd()*3)+1,2,c[17])
 }
 for(let j=0;j<len;j++){
 let dy=j<7?12:j<13?7:j<20?3:j<31?1:0,sy=y+dy+(j>112?-2:0),q=x+j
 b(q,sy,1,8+int(rnd()*6),c[11]);b(q,sy,1,5+int(Math.sin(j*.15)*2+3*rnd()),c[16])
 b(q,sy,1,3+int(rnd()*3),c[15]);b(q,sy-1,1,2+int(rnd()*2),c[14])
 if(j%9===0&&rnd()>.35){
 let t=rnd()*16+8
 b(q,sy+7,1,t,c[11]);for(let r=6;r<t+7;r+=3)b(q+(rnd()>.5?-1:0),sy+r,2,2,c[16])
 }
 if(rnd()<.33){b(q,sy-2,1,3,c[14]);b(q+1,sy-3,1,1,c[14])}
 }
 for(let j=0;j<23;j++){
 let a=x+5+int(rnd()*len)
 if(a>S.x+52-38&&a<S.x+52+37)continue
 let yy=y+(a-x<13?7:a-x<22?3:0)
 let hh=int(4+6*rnd())
 l(a,yy,a-3,yy-4,c[16]);b(a,yy-hh,1,hh,c[16]);l(a,yy,a+3,yy-4,c[15])
 if(j%3===0){
 let z=j%6?c[20]:F
 b(a-2,yy-hh-1,5,2,z);b(a-1,yy-hh-2,3,4,z);b(a-1,yy-hh-1,2,2,'#ffb827')
 }}
}
function lighthouse(S,G){
 let {x,y,hz,c,m,w}=S,{b,l,el,poly,px}=G,xx=round(x-(m?78:65))+52,yy=round(hz-47)
 poly([xx-5,yy,xx+5,yy,xx+11,hz+6,xx-11,hz+6],'#ddcebe')
 poly([xx+1,yy,xx+5,yy,xx+11,hz+5,xx+3,hz+5],'#7a7098')
 for(let j=0;j<2;j++){let u=yy+10+j*19;b(xx-7-j*2,u,15+j*4,8,'#c74856');b(xx+3,u,5+j*2,8,'#833659');b(xx-4,u-6,3,5,K)}
 b(xx-9,yy-2,19,4,c[11]);b(xx-6,yy-12,13,10,K);b(xx-4,yy-10,9,8,'#ffd665')
 poly([xx-8,yy-11,xx,yy-18,xx+8,yy-11],c[11]);b(xx,yy-21,1,5,K);px(xx,yy-21,'#ff8d69')
 S.lamp=[xx-52,yy-6]
}
