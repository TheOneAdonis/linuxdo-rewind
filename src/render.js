const env=(node,ww,hh)=>{
 let W=ww,H=hh,m=W/H<1,w,h
 if(!m){h=Math.max(240,round(304*H/W));w=lim(round(h*W/H),304,720)}
 else{h=lim(round(200*H/W),395,500);w=round(W/H*h)}
 return {w,h,m,x:round(w*(m?.5:.742)),y:round(h*(m?.85:.795)),hz:round(h*(m?.745:.687))}
}
function newScene(i,config){
 let S={...config,i,c:scenes[i]}
 if(i>=10||i===1)S.hz=round(S.h*(S.m?.857:.77))
 backdrop(S)
 return S
}
function drawScene(S,G,t,slide=0,entry=1){
 const {w,h,i,x,y,c,m,hz,stars=[],sunX}=S,{g,b,l,px,el,poly}=G
 const image=(img,pos,dy=0)=>g.drawImage(img.cvs,round(pos),round(dy))
 let r=slide
 g.globalAlpha=1
 image(S.sky,0)
 if(i===2||i===7){insideMove(S,G,t,slide,entry);return}
 for(let [a,v,d,k] of stars){
 g.globalAlpha=.5+.5*Math.sin(2*t+d)
 if(k===2&&d<2)dotstar(G,a,v,1,F);else px(a,v,F)
 }
 g.globalAlpha=1
 if(i===4||i===8||i===11||i===13||i===14){
 let a=(t%6)/1.3
 if(a<1){let ox=int(w*(.88-.34*a)),oy=int((m?h*.44:h*.1)+46*a)
 for(let z=0;z<18;z++){g.globalAlpha=(1-z/18)*Math.sin(Math.PI*a);b(ox+z*2,oy-z,3,1,WH)}
 dotstar(G,ox,oy,2,WH);g.globalAlpha=1}
 }
 image(S.cumulus,-43+Math.sin(t*.105)*12+r*12,-r*5)
 image(S.far,-30+11*r,-3*r)
 image(S.water,0)
 for(let j=0;j<82;j++){
 let u=j*23.43,xx=(u+t*1.75)%(w+20),yy=hz+1+(j*13.7%Math.max(20,h-hz-4))
 let c2=Math.abs(xx-(sunX||x))<22?F:c[2]+'a6'
 if(Math.sin(j+t*1.7)>.31)b(xx-10,yy,round(1+3*Math.cos(t+j)**2),1,c2)
 }
 image(S.mid,-44+21*r,-6*r)
 if(i===4){
 let [ax,ay]=S.lamp,xx=round(ax+36*r),yy=round(ay-10*r)
 let t0=Math.sin(t*.77)
 g.globalAlpha=.14;poly([xx,yy,xx+108*t0,yy-24,xx+108*t0,yy+4],F)
 g.globalAlpha=1
 }
 if(i===0||i===1||i===9||i===6||i===10){
 for(let j=0;j<3;j++){
 let ax=int((m?x-76:w*.53)+[0,12,27][j]+5*Math.sin(.37*t+j)+r*9),ay=round((m?y-96:hz-62)+[0,-6,-2][j]+Math.sin(t*1.6+j)*2)
 let flap=(t*1.9+j)%2>1?-2:1;l(ax,ay,ax+3,ay+flap,K);l(ax,ay,ax-3,ay+flap,K)
 }}
 image(S.near,-52+36*r,-10*r)
 if(i===4){
 let [ax,ay]=S.lamp
 g.globalAlpha=.18+.06*Math.sin(t*3);el(round(ax+36*r),round(ay-10*r),12,12,'#ffcd58');g.globalAlpha=1
 }
 g.save();g.translate(round(36*r),round(-10*r))
 if(typeof centerpiece!=='undefined')centerpiece(S,G,t,entry)
 else suit(G,x,y,t)
 g.restore()
 if(typeof motes!=='undefined')motes(S,G,t)
}
