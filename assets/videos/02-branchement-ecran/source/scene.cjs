const clamp=x=>Math.max(0,Math.min(1,x)); const ease=x=>{x=clamp(x);return x*x*(3-2*x)}; const mix=(a,b,p)=>a+(b-a)*p;
function rainbow(h){const a=h/60,k=n=>(n+a)%6,f=n=>Math.round(255*(1-.85*Math.max(0,Math.min(k(n),4-k(n),1))));return `rgb(${f(5)},${f(3)},${f(1)})`;}
function scene(t){
const rect=(x,y,w,h,fill,r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const path=(d,fill,stroke='none',sw=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const group=(s,transform='',extra='')=>`<g transform="${transform}" ${extra}>${s}</g>`;
let out=rect(0,0,720,540,'#f8f6f0');
const phase=t<29?-1:4;
const bump=(a,b)=>Math.exp(-Math.pow((t-a)/b,2)); const bend=2*bump(5,1.3)-3*bump(14.8,.65)+2*bump(20,1.4)+3*bump(31,.8), bob=0, dx=y=>bend*(1-(y/130)**2);
const sc=1.35, bx=570, by=265+bob;
let board=path(`M-72 -130 Q0 ${-136+bend} 72 -130 Q${78+bend} 0 72 130 Q0 136 -72 130 Q${-78+bend} 0 -72 -130Z`,'url(#pcb)','#101820',3);
for(let i=0;i<9;i++){let y=-114+i*27;for(let x of [-60,60])board+=circle(x+dx(y),y,8,'#e3bd75')+circle(x+dx(y),y,4,'#14202a');}
for(let i=0;i<6;i++){let y=-85+i*26;board+=group(path(`M-49 ${y} h9 l8 8 h8 M49 ${y} h-9 l-8 8 h-8`,'none','#607b70',1.2),`translate(${dx(y)} 0)`);}
board+=group(rect(-33,-12,66,24,'#d75b48',3)+path('M-26 -6 h10 v12 h10 v-12 h10 v12 h10 v-12 h10','none','#f8dca4',2.5),`translate(${dx(-112)} -112)`);
for(let i=0;i<9;i++)for(let x of [-49,43])board+=rect(x+dx(-54+i*10),-54+i*10,6,4,'#aeb8bf',1);
board+=group(rect(-43,-45,86,94,'#080f17',6,'stroke="#71808b"')+rect(-36,-37,72,65,'#182632',5),`translate(${dx(-15)} -15)`);
let blink=1-.94*Math.max(...[2.1,6.8,11.4,17.2,23.7,28.1,34.4].map(a=>bump(a,.10))), gaze=-3, gy=5*bump(7,2)+4*bump(12,2)-5*bump(14.8,.6);
board+=group(rect(-30,-20*blink,24,40*blink,'#c5ff9b',Math.min(9,20*blink))+rect(5,-23*blink*(t>24&&t<24.6?.12:1),24,46*blink*(t>24&&t<24.6?.12:1),'#c5ff9b',Math.min(9,23*blink)),`translate(${dx(-15)+gaze} ${-15+gy})`);
board+=group(phase===4?path('M-10 28 Q0 40 10 28','none','#c5ff9b',3):`<ellipse cx="0" cy="29" rx="${5+2*Math.sin(t*11)}" ry="${1.5+3*Math.abs(Math.sin(t*14)*Math.sin(t*5))}" fill="#c5ff9b"/>`,`translate(${dx(-15)} -15)`);
for(let x of [-27,27])board+=rect(x-12+dx(63),51,24,24,'url(#metal)',3)+circle(x+dx(63),63,7,'#202a33');board+=circle(dx(63),63,3,'#a3e635');board+=rect(-29+dx(111),94,58,38,'url(#metal)',5)+rect(-23+dx(111),120,46,9,'#111820',4);
const targets=[[47,-15],[71,0],[37,-112],[33,112]];
const local=phase>=0&&phase<4?t-(3+4*phase):0;
const arrive=ease(local/.55), alpha=arrive*(.65+.35*Math.sin(t*4)**2);
const ring=(x,y,w,h,r)=>rect(x,y,w,h,'none',r,`stroke="#a3e635" stroke-width="3" opacity="${alpha}"`);
if(phase===0)board+=ring(-47+dx(-15),-64,94,102,9);
if(phase===1){for(let x of [-60,60])for(let i=0;i<9;i++){let y=-114+i*27;board+=circle(x+dx(y),y,10.5,'none',`stroke="#a3e635" stroke-width="2.5" opacity="${alpha}"`);}}
if(phase===2)board+=ring(-37+dx(-112),-128,74,32,5);
if(phase===3)board+=ring(-33+dx(111),90,66,46,7);
out+=group(board,`translate(${bx} ${by}) scale(${sc})`);
const glove=path('M57 12 L70 12 Q76 25 68 42 L54 40Z','#d9dde1','#20252c',2.5)+path('M60 13 Q53 0 42 -2 L10 -8 Q-1 -9 -2 -1 Q-2 5 9 8 L30 13 Q18 14 20 24 Q21 30 30 31 Q25 40 35 44 Q43 49 51 42 Q60 44 64 34 L68 23Z','#fffdf5','#20252c',2.8)+path('M31 13 Q41 14 44 20 M30 31 Q37 32 43 29 M35 43 Q42 43 47 37 M48 5 l5 10 M54 5 l5 10 M60 9 l4 8','none','#20252c',2);

const text=(x,y,v,size=18,color='#25343b')=>`<text x="${x}" y="${y}" font-family="DejaVu Sans" font-size="${size}" font-weight="bold" text-anchor="middle" fill="${color}">${v}</text>`;
const cx=195,cy=195; let panel=rect(-156,-156,312,312,'#18262c',8,'stroke="#52656a" stroke-width="3"');
for(let i=0;i<256;i++){let col=i%16,row=Math.floor(i/16),x=-149+col*18.6,y=-149+row*18.6;let on=t>29 && col<16*ease((t-29)/2);let color=on?rainbow((col*24+row*5+(t-29)*24)%360):'#777d78';panel+=rect(x,y,15,15,'#c7c4b5',2)+circle(x+7.5,y+7.5,on?7:5,color);}
out+=group(panel,`translate(${cx} ${cy})`);
const colors=['#34383e','#ed4545','#39a76a']; const labels=['GND','5V','DIN']; const pins=['GND','5V','GPIO3'];
const starts=[3,9,15], ends=[8,14,19], ys=[402.7,366.25,256.9], xs=[489,489,489], sourceX=[100,190,280], lanes=[465,430,375];
let target=[350,190];
const wirePoints=(i,p)=>{let sx=sourceX[i], ex=mix(sx+18,xs[i],p), ey=mix(370,ys[i],p), lane=mix(390,lanes[i],p);return [[sx,351],[sx,lane],[mix(sx+8,[480,470,455][i],p),lane],[mix(sx+8,[480,470,455][i],p),ey],[ex,ey]];};
for(let i=0;i<3;i++){let p=ease((t-starts[i])/(ends[i]-starts[i])), pts=wirePoints(i,p), [ex,ey]=pts[3];out+=path('M'+pts.map(q=>q.join(' ')).join(' L'),'none',colors[i],5);out+=circle(ex,ey,4,colors[i]);if(t>=starts[i]&&t<ends[i]+1){target=[ex-4,ey-12];out+=circle(ex,ey,11,'none','stroke="#85bb35" stroke-width="3"');}}
if(t>=19){out+=rect(392,365,54,20,'#d7b78a',8,'stroke="#8d7355"');['#ef8b27','#ef8b27','#795032','#bba34a'].forEach((c,i)=>out+=rect(400+i*11,365,5,20,c));out+=text(419,358,'330 Ω',15);}
if(t>=14&&t<17){let a=ease((t-14)/.3)*(1-ease((t-16.5)/.5));out+=group(circle(195,195,40,'url(#glow)')+circle(195,195,8,'#fff')+path('M195 72 L228 130 H162 Z','#ffd54b','#303030',3)+path('M195 90 V110','none','#303030',5)+circle(195,120,3,'#303030'),'','opacity="'+a+'"');}
if(t>=25){let pts=wirePoints(2,1).reverse(), lengths=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1])), total=lengths.reduce((a,b)=>a+b,0);for(let j=0;j<5;j++){let d=((t-25)*.65+j*.2)%1*total,k=0;while(k<lengths.length-1&&d>lengths[k]){d-=lengths[k++];}let u=d/lengths[k],x=mix(pts[k][0],pts[k+1][0],u),y=mix(pts[k][1],pts[k+1][1],u);out+=circle(x,y,5,'#ffffcc');}}
for(let i=0;i<3;i++){out+=text(sourceX[i],338,labels[i],14,colors[i]);let yy=ys[i];out+=circle(xs[i],yy,9,colors[i],'stroke="#f8f6f0" stroke-width="1.5"')+circle(xs[i],yy,3,'#e3bd75');out+=rect(502,yy-10,63,20,'#f8f6f0',4)+text(533,yy+4,pins[i],12,colors[i]);}
if(t>=29)target=[350,195];
out+=group(glove,`translate(${target[0]} ${target[1]}) scale(.7)`);
if(t>=19&&t<25){let z=ease((t-19)/.7)*(1-ease((t-24)/.7));out+=group(rect(250,105,250,120,'#fffdf5',14,'stroke="#b9aa90" stroke-width="2"')+path('M270 160 H480','none','#777',4)+rect(305,140,140,40,'#d7b78a',15)+['#ef8b27','#ef8b27','#795032','#bba34a'].map((c,i)=>rect(320+i*32,140,12,40,c)).join('')+text(375,205,'330 Ω',24),'','opacity="'+z+'"');}
return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="540" viewBox="0 0 720 540"><defs><linearGradient id="wood" x2="1" y2="1"><stop stop-color="#edcda0"/><stop offset="1" stop-color="#b48350"/></linearGradient><linearGradient id="pcb" x2="1" y2="1"><stop stop-color="#35414b"/><stop offset="1" stop-color="#111820"/></linearGradient><linearGradient id="metal"><stop stop-color="#8996a3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset="1" stop-color="#a1acb7"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffebac"/><stop offset=".3" stop-color="#ff3434"/><stop offset="1" stop-color="#ff3030" stop-opacity="0"/></radialGradient></defs>${out}</svg>`;
}
module.exports={scene};
