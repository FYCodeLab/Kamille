// Shared deterministic SVG scene, used by Remotion and the offline renderer.
const clamp=x=>Math.max(0,Math.min(1,x)); const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,p)=>a+(b-a)*p;
function scene(t){
const m=ease((t-1.5)/2.5), b=ease((t-5)/2), p=ease((t-8)/2), j=ease((t-11)/2.5), c=ease((t-14)/1.5), l=ease((t-16)/.5)*(.18+.82*Math.pow(Math.sin((t-16)*Math.PI*1.25),2));
const rect=(x,y,w,h,fill,r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const path=(d,fill,stroke='none',sw=1,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const group=(s,transform='',extra='')=>`<g transform="${transform}" ${extra}>${s}</g>`;
let out=rect(0,0,720,540,'#f8f6f0');
out+=rect(108,79,306,354,'#997047',8)+rect(100,71,306,354,'url(#wood)',7)+rect(117,88,272,320,'#34332e',2);
let mat=rect(-128,-128,256,256,'#172229',4);let glow='';
for(let y=0;y<16;y++)for(let x=0;x<16;x++){let X=-120+x*16,Y=-120+y*16;const a=(x-7.5)/6.1,z=(7.5-y)/6.1;const on=(a*a+z*z-1)**3-a*a*z*z*z<0;mat+=rect(X-6,Y-6,12,12,'#bdb9a9',1)+circle(X,Y,3.7,'#6f706a');if(on&&l>0){glow+=circle(X,Y,12,'url(#glow)',`opacity="${l}"`)+circle(X,Y,4.4,'#ff2929',`opacity="${l}"`)+circle(X,Y,2.4,'#fff2bb',`opacity="${l}"`);}}
out+=group(mat+glow,`translate(${mix(180,253,m)} ${mix(145,224,m)}) rotate(${-12*(1-m)})`);
for(let i=0;i<2;i++){let x=i?365:141;out+=group(rect(-14,-4,28,10,'#333b40',2)+rect(-9,-15,18,13,'#20272d',3)+rect(-7,-16,14,4,'#68747b',2),`translate(${x+(i?25:-25)*(1-b)} ${70-42*(1-b)-15*Math.sin(Math.PI*b)})`);}
if(t>7.5){out+=group(path(`M-130 -130 Q0 ${-130-15*(1-p)*Math.sin(t*5)} 130 -130 L130 130 Q0 ${130+10*(1-p)*Math.sin(t*5)} -130 130Z`,'#fffdf5','#dedbd1',1),`translate(${253+110*(1-p)} ${224-135*(1-p)}) rotate(${12*(1-p)})`,`opacity="${(.28+.55*(1-p))*ease((t-7.5)/.5)}"`);}
const bx=mix(550,253,j),by=mix(240,379,j)-95*Math.sin(Math.PI*j), sc=mix(1.05,.34,j), bend=5*Math.sin(t*2.6)*(1-j), squash=.13*Math.exp(-((t-13.5)**2)/.025)+.12*Math.exp(-((t-10.8)**2)/.025);const dx=y=>bend*(1-(y/130)**2);let board=path(`M-72 -130 Q0 ${-136+bend} 72 -130 Q${78+bend} 0 72 130 Q0 136 -72 130 Q${-78+bend} 0 -72 -130Z`,'url(#pcb)','#101820',3);
for(let i=0;i<9;i++){let y=-114+i*27;for(let x of [-60,60])board+=circle(x+dx(y),y,8,'#e3bd75')+circle(x+dx(y),y,4,'#14202a');}
for(let i=0;i<6;i++){let y=-85+i*26;board+=path(`M-49 ${y} h9 l8 8 h8 M49 ${y} h-9 l-8 8 h-8`,'none','#607b70',1.2);}
board+=group(rect(-33,-12,66,24,'#d75b48',3)+path('M-26 -6 h10 v12 h10 v-12 h10 v12 h10 v-12 h10','none','#f8dca4',2.5),`translate(${dx(-112)} -112)`);
board+=group(rect(-43,-45,86,94,'#080f17',6,'stroke="#71808b"')+rect(-36,-37,72,65,'#182632',5),`translate(${dx(-15)} -15)`);
let blink=1-.96*Math.pow(Math.max(0,Math.cos(t*1.7)),180), gaze=t>2&&t<11?-3:0;board+=group(rect(-30,-20*blink,24,40*blink,'#c5ff9b',Math.min(9,20*blink))+rect(5,-23*blink,24,46*blink,'#c5ff9b',Math.min(9,23*blink))+`<ellipse cx="0" cy="29" rx="${5+2*Math.sin(t*11)}" ry="${2+2*Math.abs(Math.sin(t*14))}" fill="#c5ff9b"/>`,`translate(${dx(-15)+gaze} -15)`);
for(let x of [-27,27])board+=rect(x-12+dx(63),51,24,24,'url(#metal)',3)+circle(x+dx(63),63,7,'#202a33');board+=circle(dx(63),63,3,'#a3e635');board+=rect(-29+dx(111),94,58,38,'url(#metal)',5)+rect(-23+dx(111),120,46,9,'#111820',4);
if(j>.1){for(let i=0;i<3;i++)out+=path(`M${365+i*5} 350 Q${375+i*5} ${390+i*3} ${bx+18+i*4} ${by-14}`,'none',['#e34d43','#777','#37a96b'][i],2,`opacity="${j}"`);}
out+=group(board,`translate(${bx} ${by}) rotate(${-90*j+3*Math.sin(t*3)*(1-j)}) scale(${sc*(1+squash)} ${sc*(1-squash)})`);
if(c>0){let cx=mix(750,570,c);out+=path(`M298 379 C365 379 385 451 ${cx-58} 430 Q${cx-40} 426 ${cx-48} 410`,'none','#a0a9af',5,`opacity="${c}"`)+rect(298,374,14,10,'#dce2e5',2);out+=group(rect(-83,-85,166,108,'#78848d',6)+rect(-76,-78,152,94,'#14232d',3)+path('M-83 23 H83 L105 36 H-105Z','#aeb9c0')+rect(-24,25,48,5,'#84919a',2)+path('M-54 -49 l12 10 -12 10 M-33 -29 h20','none','#a3e635',3)+circle(35,-40,13,'#263d43')+path('M29 -40 l5 5 9 -11','none','#a3e635',3),`translate(${cx} 389)`,`opacity="${c}"`);}
// One fixed glove silhouette; its index tip is at local (0,0).
const glove=path('M57 12 L70 12 Q76 25 68 42 L54 40Z','#d9dde1','#20252c',2.5)+path('M60 13 Q53 0 42 -2 L10 -8 Q-1 -9 -2 -1 Q-2 5 9 8 L30 13 Q18 14 20 24 Q21 30 30 31 Q25 40 35 44 Q43 49 51 42 Q60 44 64 34 L68 23Z','#fffdf5','#20252c',2.8)+path('M31 13 Q41 14 44 20 M30 31 Q37 32 43 29 M35 43 Q42 43 47 37 M48 5 l5 10 M54 5 l5 10 M60 9 l4 8','none','#20252c',2);
if(t<11||t>15.5){let x,y,flip=1;if(t<2){x=385;y=175;}else if(t<5){x=370;y=210;}else if(t<8){x=365;y=65;}else if(t<11){x=375;y=170;}else{x=495;y=337;flip=-1;}out+=group(glove,`translate(${x} ${y+2*Math.sin(t*5)}) scale(${.85*flip} .85)`);}
return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="540" viewBox="0 0 720 540"><defs><linearGradient id="wood" x2="1" y2="1"><stop stop-color="#edcda0"/><stop offset="1" stop-color="#b48350"/></linearGradient><linearGradient id="pcb" x2="1" y2="1"><stop stop-color="#35414b"/><stop offset="1" stop-color="#111820"/></linearGradient><linearGradient id="metal"><stop stop-color="#8996a3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset="1" stop-color="#a1acb7"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffebac"/><stop offset=".3" stop-color="#ff3434"/><stop offset="1" stop-color="#ff3030" stop-opacity="0"/></radialGradient></defs>${out}</svg>`;
}
module.exports={scene};
