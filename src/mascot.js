function mk(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
let seed=8211;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function init(w,h){
let cvs=mk(w,h),g=cvs.getContext('2d');g.imageSmoothingEnabled=false;
function b(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function px(x,y,c){b(x,y,1,1,c)}
function l(x,y,X,Y,c,t=1){let k=Math.max(Math.abs(x-X),Math.abs(y-Y));for (let i=0;i<=k;i++)b(Math.round(x+(X-x)*i/k),Math.round(y+(Y-y)*i/k),t,t,c)}
function el(x,y,rx,ry,c){for(let j=-ry;j<=ry;j++){let dx=Math.max(0,Math.round((rx+.25)*Math.sqrt(1-j*j/((ry+.38)**2))-.25));b(x-dx,y+j,2*dx+1,1,c)}}
function poly(pts,c){let xs=[],ys=[];for(let i=0;i<pts.length;i+=2){xs.push(pts[i]);ys.push(pts[i+1])}for(let j=Math.min(...ys);j<=Math.max(...ys);j++){let q=[]; for(let i=0;i<xs.length;i++){let k=(i+1)%xs.length;if((ys[i]<=j&&ys[k]>j)||(ys[k]<=j&&ys[i]>j))q.push(Math.round(xs[i]+(j-ys[i])*(xs[k]-xs[i])/(ys[k]-ys[i])))}q.sort((a,b)=>a-b);for(let i=0;i<q.length;i+=2)b(q[i],j,q[i+1]-q[i]+1,1,c)}}
function sprite(a,x,y,p,s=1){a.forEach((r,i)=>[...r].forEach((v,j)=>{if(p[v])b(x+j*s,y+i*s,s,s,p[v])}))}
return {cvs,g,b,px,l,el,poly,sprite}}
function suit(G,x,baseY,t){
const {g,b,px,l,el,poly,sprite}=G,W='#fffeee'
g.save();g.translate(x-307,baseY-98)


const k='#171c24',h='#2d3541',j='#414d56',w='#fffef2',f='#ffe4b6',m='#ef8c20',y='#ffcb22',r='#ec4322',a='#982e22'
// The collar holds the first point. Wind travels out along the cloth.
let phase=t*4.25+.46*Math.sin(.98*t),gust=.5+.5*Math.sin(1.6*t)
let X=321,Y=61,columns=[]
for(let n=0;n<=38;n++){
 let u=n/38,wind=phase-6.75*u,theta=-.21+.11*Math.sin(t*1.52)*u+(.15+.55*u)*Math.sin(wind)+.12*u*Math.sin(2*wind+.7)
 X+=Math.cos(theta);Y+=Math.sin(theta)
 let wide=5.35-.35*u+.65*Math.cos(wind+.42)+.3*gust
 columns.push([Math.round(X),Math.round(Y-wide),Math.round(Y+wide),Math.cos(wind)])
}
for(let n=0;n<columns.length;n++){
 let [x0,yt,yb,light]=columns[n]
 for(let j=yt;j<=yb;j++){
 let v=(j-yt)/(yb-yt),tail=38-Math.round(3*(1-Math.abs(v*2-1)))
 if(n>tail)continue
 let shade=(v>.7+.08*light||light<-.74&&v>.51)?'#ac2632':light<-.1?'#e33923':'#fc4b29'
 if(v<.29&&light>.15)shade='#ff8a54'
 if(n===28+Math.round(2*v)||n===29+Math.round(2*v))shade=v>.65?'#d75c29':'#ffbd43'
 px(x0,j,j-yt<2||yb-j<2||n>=tail-1?k:shade)
 }
}
el(309,98,32,3,'#37522b');el(309,74,25,25,k);el(310,73,22,23,h)
el(305,77,19,20,f);el(304,76,17,18,w)
el(319,94,11,5,k);el(319,94,9,3,m);el(319,93,8,2,y);b(316,91,4,1,'#fff39a')
el(287,96,10,5,k);el(287,96,8,3,m);el(286,95,7,2,y);
// head
el(307,43,25,24,k);el(307,43,23,22,h)
el(308,45,22,21,k)
el(303,29,11,6,h);b(293,27,4,2,j);b(297,25,6,2,j)
el(302,49,20,16,k);el(303,48,18,15,w)
el(294,46,9,13,w);el(306,46,10,13,w);el(302,52,18,12,w)
el(305,51,17,12,f);el(302,49,17,12,w)
if(t%4.8<4.60){b(290,42,3,6,k);b(289,43,4,4,k);b(290,42,1,2,W)
b(304,42,4,6,k);b(303,43,5,4,k);b(304,42,2,2,W)
}else{b(289,45,5,2,k);b(303,45,5,2,k)}
b(309,49,5,2,'#ff9c76');b(285,49,4,2,'#ff9c76')
poly([290,50,294,47,299,47,303,50,300,54,295,55,290,52],k)
b(294,49,6,3,m);b(293,49,7,2,y);b(295,48,3,1,y);b(296,52,3,1,r)
function band(x,y,r1,r2,c){
 for(let j=-r1;j<=0;j++)for(let i=-r1;i<=r1;i++){
 let d=Math.sqrt(i*i+j*j);if(d<=r1+.3&&d>=r2)px(x+i,y+j,c)
 }}
band(307,39,25,19,k);band(307,39,23,21,y);
b(299,17,9,1,'#fff5b4');b(320,26,3,3,m)
b(321,32,9,21,k);b(318,37,17,13,k);b(319,35,14,16,k)
b(320,38,6,11,h);b(321,36,3,15,j)
b(324,35,6,16,y);b(326,36,5,14,y);b(329,38,4,10,m);b(326,37,3,3,'#fff6a8');b(325,47,5,3,m);
b(327,41,3,5,k);b(328,40,3,4,k);b(328,41,1,3,h);
// scarf collar
poly([284,56,294,60,309,60,322,55,326,56,329,62,326,67,313,71,296,71,283,67,281,63],k)
poly([285,59,295,62,310,62,322,57,325,58,327,62,324,65,312,69,296,69,284,65,283,63],r)
poly([284,62,297,66,309,66,320,62,326,61,325,65,311,69,296,69,284,65],a)
b(291,61,6,2,'#ff8152');b(297,62,13,2,'#ff8152');b(310,61,5,2,'#ff7d43');l(317,60,320,65,'#ffab27',2)
// flipper
poly([324,66,331,67,335,75,335,82,330,88,317,91,312,88,314,82,321,75],k)
poly([326,67,330,69,333,76,333,81,328,86,317,89,314,87,318,83,324,77],h)
poly([330,77,330,81,326,85,316,88,327,82],j)
// laptop
poly([269,64,307,64,309,66,315,91,324,91,324,95,319,98,278,98,276,96,268,67],k)
poly([270,66,306,66,307,68,313,92,278,92],j)
poly([271,67,305,67,311,91,279,91],'#697988')
poly([305,68,311,91,280,91,291,86],'#546372')
l(271,66,305,66,'#d1d9d4');l(271,67,278,91,'#aebdbd')
b(280,94,41,2,'#88939c');b(311,94,10,1,'#fef4dc');b(281,94,28,1,'#c7d0d0')
// Project the round sticker onto the tilted lid, in its own surface coordinates.
for(let iy=-5;iy<=5;iy++){
 let d=iy/5.48,half=Math.round(Math.sqrt(1-d*d)*(6.7-.3*d))
 let cx=Math.round(291.4+iy*.278),offset=79+iy
 b(cx-half,offset,2*half+1,1,k)
 if(iy>-2&&iy<5)b(cx-half+1,offset,2*half-1,1,iy>=2?y:W)
}
g.restore()
}
