'use strict';
const $=id=>document.getElementById(id);
const {eras,people,fmt,years,position,yearAt,morph,clamp,random}=Atlas;
const state=Atlas.read(location.search);
let t=position(state.year),speed=1,playing=false,lastTime=0,transition=null;
const canvas=$('map'),g=canvas.getContext('2d'),bg=new Image();
let W,H,mobile,z=1,dx=0,dy=0,timer;
const rand=random(state.seed),flecks=Array.from({length:1650},()=>[rand(),rand(),rand()]);
let pendingURL=0;
function queueURL(){clearTimeout(pendingURL);pendingURL=setTimeout(syncURL,100)}
function syncURL(){
 const q=new URLSearchParams({year:state.year,seed:state.seed,person:state.person.id,route:+state.show});
 try{history.replaceState(null,'','?'+q)}catch(e){/* Some local file viewers disallow history changes. */}
}
function notice(text){$('toast').textContent=text;$('toast').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('toast').style.opacity=0,2100)}
function updateProfile(){
 const p=state.person;
 $('portrait').className=p.id==='xuan'?'monk':'';
 $('portrait').textContent=p.id==='xuan'?'':p.name[0];
 $('who').textContent=p.name;$('role').textContent=p.title;$('period').textContent=years(p);
 $('trip').textContent=p.from+'  →  '+p.to;
 $('count').textContent=p.points.filter(a=>a[0]).length+' 站';
 $('visible').classList.toggle('off',!state.show);
 $('visible').setAttribute('aria-label',state.show?'隐藏路线':'显示路线');
 $('choose').setAttribute('aria-label',p.name+' · 切换人物');
}
const labelButtons=eras.map((e,i)=>{
 const el=document.createElement('button');
 el.innerHTML='<span>'+e.short+'</span><small>'+fmt(e.year)+'</small>';
 el.style.left=(i/7*100)+'%';el.onclick=()=>go(i);
 $('labels').append(el);return el;
});
function update(){
 let i=Math.floor(t),e=eras[i],exact=t===i;
 $('slider').value=t;
 $('slider').setAttribute('aria-valuetext',fmt(state.year)+'年');
 document.querySelector('.rail').style.setProperty('--p',100*t/7+'%');
 $('ad').textContent=state.year<0?'公元前':'公元';$('year').textContent=Math.abs(state.year);
 $('dynasty').textContent=exact?e.name:e.short+' → '+eras[i+1].short;
 $('dynasty').parentNode.classList.toggle('long',!exact);
 $('stamp').innerHTML=exact?'疆域<br>示意':'动画<br>插值';
 $('caption').textContent=exact?e.caption:'两节点间的形状过渡，非当年实况。';
 labelButtons.forEach((b,j)=>b.classList.toggle('active',j===t));
 $('prev').disabled=t<=0;$('next').disabled=t>=7;
}
function frame(v,save=true){
 state.year=yearAt(v);t=position(state.year);update();draw();
 if(save)syncURL();
}
function stop(){
 if(!playing&&!transition)return;
 playing=false;transition=null;
 $('toggle').setAttribute('aria-label','播放');$('toggle').querySelector('use').setAttribute('href','#play');
 syncURL();
}
let anim=0;
function go(to){
 stop();to=clamp(to,0,7);
 if(to===t||matchMedia('(prefers-reduced-motion: reduce)').matches){frame(to);return}
 transition={from:t,to,start:performance.now(),duration:450+Math.abs(to-t)*110};
 cancelAnimationFrame(anim);anim=requestAnimationFrame(tick);
}
let cursor=0,hold=0,urlAt=0;
function tick(now){
 if(transition){
  const {from,to,start,duration}=transition,u=clamp((now-start)/duration,0,1);
  frame(from+(to-from)*u*u*(3-2*u),u===1);
  if(u===1){transition=null;return}
 }else if(playing){
  const delta=Math.min(now-lastTime,100)*speed;lastTime=now;
  if(hold>0)hold-=delta;
  else{
   let next=Math.floor(cursor)+1;
   cursor+=delta/3600;
   if(cursor>=next){cursor=next;hold=1450}
   const save=now-urlAt>260||cursor===next;
   if(save)urlAt=now;
   frame(cursor,save);
   if(cursor>=7){stop();return}
  }
 }else return;
 anim=requestAnimationFrame(tick);
}
$('toggle').onclick=()=>{
 if(playing)return stop();
 stop();if(t===7)frame(0);
 playing=true;cursor=t;hold=0;lastTime=performance.now();
 $('toggle').setAttribute('aria-label','暂停');$('toggle').querySelector('use').setAttribute('href','#pause');
 cancelAnimationFrame(anim);anim=requestAnimationFrame(tick);
};
$('prev').onclick=()=>go(Math.ceil(t)-1);
$('next').onclick=()=>go(Math.floor(t)+1);
$('speed').onclick=()=>{speed=speed===1?2:speed===2?4:speed===4?.5:1;$('speed').textContent=speed+'×'};
$('slider').oninput=e=>{stop();let v=+e.target.value;frame(Math.abs(v-Math.round(v))<.006?Math.round(v):v,false);queueURL()};
$('slider').onchange=syncURL;
$('slider').onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();stop();
 let y=state.year+(['ArrowUp','ArrowRight'].includes(e.key)?1:-1);
 frame(position(y||-state.year));
};
$('visible').onclick=()=>{state.show=!state.show;updateProfile();reset();syncURL()};
function openDialog(title,html){
 stop();$('modal').querySelector('h3').textContent=title;
 $('content').innerHTML=html;if(!$('modal').open)$('modal').showModal();
}
$('modal').querySelector('button').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
$('choose').onclick=()=>{
 openDialog('人物足迹',people.map(p=>'<button class="person"><b>'+p.name+'</b>'+p.title+'<small>'+years(p)+'</small></button>').join('')+'<p>选择人物将切到相近的疆域节点。路线可跨年代对照，点击起讫地查看途经地点。</p>');
 document.querySelectorAll('.person').forEach((b,i)=>b.onclick=()=>{
  state.person=people[i];state.show=true;$('modal').close();updateProfile();reset();syncURL();go(state.person.era);
 });
};
$('route').onclick=()=>{
 const p=state.person;
 openDialog(p.name+' · '+p.title,'<p><b>'+years(p)+'</b>　行程节选</p><p>'+p.points.map(a=>a[0]).filter(Boolean).join(' → ')+'</p><p>'+p.note+'</p><p>时间为整段行程的参考时段。图中折线仅连接选点，不随年份变化。</p><button class="action">查看全程</button>');
 $('content').querySelector('button').onclick=()=>{$('modal').close();state.show=true;updateProfile();reset();syncURL()};
};
$('info').onclick=()=>{
 const i=Math.floor(t);
 openDialog('数据说明','<p><strong>当前图层 · '+fmt(state.year)+' 年</strong><br>'+(t===i?eras[i].note:'从'+eras[i].name+'到'+eras[i+1].name+'的几何插值，不能反映该年份的实际政权或疆界。')+'</p><p><b>疆域示意</b>　依据 <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener">Historical Basemaps</a> 简化。秦手绘，唐参考后期轮廓重绘。只画主要陆块，省略岛屿、海域及并立政权。现代节点也不可用作标准地图。</p><p><b>人物足迹</b>　依据人物传记选点，非逐年轨迹。人物可与任意时代对照。</p><p><b>地形</b>　<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> 现代地貌。河道与海岸未作历史复原。</p><p>八个节点等距排列，段内按年变化。滚轮或双指缩放，拖动地图平移，点击底部朝代跳转。详见随包 README。</p><p>ChronoAtlas · 探针版　种子 '+state.seed+'</p>');
};
$('shareBtn').onclick=async()=>{
 stop();syncURL();const url=location.href;
 if(location.protocol!=='file:'){
  try{await navigator.clipboard.writeText(url);notice('分享链接已复制');return}catch{}
 }
 openDialog('分享视图','<p>链接含年份、种子、人物和路线开关。'+(location.protocol==='file:'?'本地文件地址仅本机可用。部署后可分享同一组参数。':'')+'</p><input readonly aria-label="分享链接"><button class="action">复制链接</button>');
 const input=$('content').querySelector('input');input.value=url;input.select();
 $('content').querySelector('button').onclick=()=>{input.select();if(document.execCommand('copy')){$('modal').close();notice('已复制')}};
};
const seaLabels=[['日本海',135,40,-.25],['东海',127,28,-.28],['南海',115,14.3,-.25],['太平洋',149,25,-.34],['孟加拉湾',89,14,0],['阿拉伯海',64,15,0]];
const lands=[['蒙古高原',105,48,-.03],['青藏高原',90.5,32.2,-.09],['印度半岛',77,18,0],['西伯利亚',104,60,0],['中南半岛',102,16.6,.1],['天山山脉',80,46,-.15],['大兴安岭',122.5,49,-1.25],['喜马拉雅山脉',85,29,.25],['日本列岛',140,36.8,-.93],['贝加尔湖',107.5,53.5,-.64],['里海',51.2,41,-1.28]];
let scale,cx,cy;
function draw(){
 if(!W||!bg.naturalWidth)return;
 const travel=state.show?state.person.id:'',voyage=travel==='zheng',long=travel==='fa';
 const big=clamp(Math.max(1-Math.abs(t-4),1-Math.abs(t-6),1-Math.abs(t-7)),0,1);
 const spanX=mobile?(voyage?64:63+big*19):(voyage?80:78+big*10);
 const spanY=voyage?62+big*12:long?48+big*12:39+big*10;
 scale=Math.min((mobile?W*.94:W*.88)/(spanX*.82),H*(mobile?(voyage&&H<535?.69:.76):.88)/spanY)*z;
 const mx=voyage?103:travel==='jian'?114:travel==='xuan'||travel==='zhang'?(mobile?95+big*9:99+big*3):106;
 const my=voyage?18+big*8:long?26+big*6:32+big*6;
 cx=W*(mobile?.5:.535)+dx;cy=H*(mobile?(voyage&&H<535?.425:.485):.51)+dy;
 const X=x=>cx+(x-mx)*scale*.82,Y=y=>cy-(y-my)*scale;
 const pt=(x,y)=>[X(x),Y(y)];
 g.fillStyle='#102531';g.fillRect(0,0,W,H);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low';
 g.drawImage(bg,X(20),Y(80),160*scale*.82,100*scale);
 for(let [a,b] of [[X(20),X(20)+W*.14],[X(180),X(180)-W*.1]]){
  let fade=g.createLinearGradient(a,0,b,0);
  fade.addColorStop(0,'#102531');fade.addColorStop(1,'#10253100');
  g.fillStyle=fade;g.fillRect(a,0,b-a,H);
 }
 g.beginPath();
 for(let x=20;x<=180;x+=10){g.moveTo(X(x),0);g.lineTo(X(x),H)}
 for(let y=-20;y<=80;y+=10){g.moveTo(0,Y(y));g.lineTo(W,Y(y))}
 g.strokeStyle='#c4ddd61c';g.lineWidth=.8;g.stroke();
 const pts=morph(t),poly=new Path2D();
 pts.forEach(([x,y],i)=>poly[i?'lineTo':'moveTo'](...pt(x,y)));poly.closePath();
 g.save();g.lineJoin='round';
 g.shadowBlur=12;g.shadowColor='#f2ab38a1';g.strokeStyle='#edb55570';g.lineWidth=3;g.stroke(poly);
 g.shadowBlur=0;g.globalCompositeOperation='overlay';g.fillStyle='#ffab32';g.fill(poly);
 g.globalCompositeOperation='source-over';g.fillStyle='#d68b306b';g.fill(poly);
 g.save();g.clip(poly);
 for(let i=5;i>0;i--){g.strokeStyle='#ffbf4833';g.lineWidth=i*5;g.stroke(poly)}
 for(let [a,b,c] of flecks){g.fillStyle='rgba(255,223,126,'+c*.52+')';g.fillRect(X(76+64*a),Y(18+39*b),1.5,1.5)}
 g.restore();g.lineWidth=mobile?1.45:2;g.strokeStyle='#ffdb82';g.stroke(poly);g.restore();
 const font=' "Noto Serif CJK SC","Songti SC",serif';
 g.textAlign='center';g.textBaseline='middle';
 const occupied=[];
 occupied.push([W-88,H*.86-134,W,H*.86]);
 if(mobile){occupied.push([0,0,207,104],[0,H-92,233,H])}
 else{occupied.push([0,H-218,355,H],[0,0,290,220])}
 function label(name,x,y,size,color,align='center',force=false,angle=0,halo=true){
  g.save();g.font=(halo?'bold ':'')+size+'px'+font;g.textAlign=align;
  const width=g.measureText(name).width,l=x-(align==='center'?width/2:align==='left'?0:width);
  const rect=[l-5,y-size*.7,l+width+5,y+size*.7];
  if(!force&&(occupied.some(b=>rect[0]<b[2]&&rect[1]<b[3]&&rect[2]>b[0]&&rect[3]>b[1])||l<0||l+width>W||y<9||y>H-10)){g.restore();return false}
  occupied.push(rect);g.translate(x,y);g.rotate(angle);
  if(halo){g.strokeStyle='#162428e8';g.lineWidth=3.8;g.lineJoin='round';g.strokeText(name,0,0)}
  g.fillStyle=color;g.fillText(name,0,0);g.restore();return true;
 }
 function dot(x,y,r,fill,stroke,line=1.5){g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=fill;g.fill();g.lineWidth=line;g.strokeStyle=stroke;g.stroke()}
 let route=state.show?state.person.points:[];
 if(route.length){
  g.save();g.lineJoin='round';g.lineCap='round';g.beginPath();
  route.forEach(([,x,y],i)=>g[i?'lineTo':'moveTo'](...pt(x,y)));
  g.lineWidth=4.2;g.strokeStyle='#3c160e88';g.stroke();
  g.lineWidth=2.4;g.setLineDash([6,5]);g.strokeStyle='#ff784a';g.stroke();g.restore();
 }
 const e=eras[t];
 if(e){
  let [x,y]=pt(e.x,e.y);
  g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle='#452c19';g.strokeStyle='#ffdf8f';g.lineWidth=1.7;g.fillRect(-6,-6,12,12);g.strokeRect(-6,-6,12,12);g.fillStyle='#ffe5a8';g.fillRect(-3,-3,6,6);g.restore();
  label(e.capital,x+14,y-1,mobile?14:18,'#fff3c9','left',true);
 }
 let ordered=route.map((a,i)=>[...a,i]).filter(a=>a[0]);
 if(ordered.length>1)ordered.unshift(ordered.pop());
 for(const [name,x0,y0,i] of ordered){
  let [x,y]=pt(x0,y0);
  if(e&&e.capital===name)continue;
  const endpoint=i===0||i===route.length-1;
  if(endpoint)dot(x,y,9,'#ed613541','#ff8b5a');
  dot(x,y,endpoint?5:3.5,'#f66a3a','#fff1ce');
  let above=['刘家港','碎叶','高昌','凉州','飒秣建','迦湿弥罗','长安','奈良','于阗','长乐'].includes(name);
  if(mobile&&!endpoint&&i%2&&z<1.4)continue;
  let off=(above?-1:1)*(endpoint?22:16);
  if(voyage&&name==='古里')label(name,x-11,y-9,mobile?11:15,'#ffe4b8','right');
  else label(name,x,y+off,mobile?11:endpoint?16:14,endpoint?'#ffe4b8':'#ffedd1');
 }
 if(e){
  const cities=t===2?[['洛阳',112.46,34.62],['成都',104.07,30.67],['扬州',119.4,32.39],['广州',113.3,23.13],['幽州',116.35,39.9],['江陵',112.2,30.35]]:[];
  for(let [name,x,y] of cities){
   if(route.some(p=>p[0]===name))continue;
   if(label(name,X(x)+7,Y(y),mobile?11:13,'#f8e5bc','left'))dot(X(x),Y(y),2.2,'#ffe5a9','#47301e',1);
  }
 }
 for(let [name,x,y,a] of [...seaLabels,...lands]){
  label(name.split('').join(mobile?' ':'  '),X(x),Y(y),mobile?12:clamp(W*.011,14,19),seaLabels.some(r=>r[0]===name)?'#b9dadd9a':'#d7e1d29c','center',false,a,false);
 }
}
function reset(){z=1;dx=dy=0;draw()}
function zoom(delta,x=W/2,y=H/2){
 const old=z;z=clamp(z*delta,1,5);
 dx=(dx+W/2-x)*z/old+x-W/2;dy=(dy+H/2-y)*z/old+y-H/2;
 bound();draw();
}
function bound(){dx=clamp(dx,-W*(z-.65)/2,W*(z-.65)/2);dy=clamp(dy,-H*(z-.65)/2,H*(z-.65)/2)}
$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(1/1.35);$('reset').onclick=reset;
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0013),e.offsetX,e.offsetY)};
const pointers=new Map();
function distance(){let [a,b]=pointers.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.offsetX,e.offsetY])};
canvas.onpointermove=e=>{
 let p=pointers.get(e.pointerId);if(!p)return;
 const d=pointers.size===2?distance():0;
 pointers.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(d)zoom(distance()/d);else{dx+=e.offsetX-p[0];dy+=e.offsetY-p[1];bound();draw()}
};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;mobile=W<=720;
 const dpr=Math.min(devicePixelRatio,2);
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 g.setTransform(dpr,0,0,dpr,0,0);reset();
}
bg.onload=resize;bg.src='terrain.webp';new ResizeObserver(resize).observe(canvas);
updateProfile();update();syncURL();
