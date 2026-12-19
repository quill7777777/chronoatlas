'use strict';
const Atlas=(()=>{
const shapes=typeof module==='undefined'?borders:require('./borders.js');
const eras=[
 [-221,'秦','秦朝','咸阳',108.7,34.36,'秦灭六国，统一中原。','手绘简图，取统一之初，不含后来南征的范围。'],
 [-1,'汉','西汉','长安',108.9,34.3,'河西四郡，丝路西通。','取公元前 1 年 Han 图层，未完整表示西域都护的影响范围。'],
 [645,'唐','唐朝','长安',108.9,34.3,'贞观十九年，玄奘返抵长安。','以 800 年唐图作轮廓参考，手工调整东北、河西和高昌一带，未还原各都护府和羁縻关系。'],
 [1000,'宋','北宋','汴京',114.35,34.8,'宋辽并立，汴京为都。','取 Song Empire，仅绘北宋主体，不含并立政权。'],
 [1300,'元','元朝','大都',116.4,39.95,'大都居中，驿路贯通南北。','沿用 Great Khanate 图层，含广义势力范围，不能视为元朝直接行政管辖线。'],
 [1500,'明','明朝','北京',116.4,39.9,'两京并置，运河通南北。','取 Ming Chinese Empire，边地卫所等范围存在不确定性。'],
 [1800,'清','清朝','北京',116.4,39.9,'嘉庆五年，版图远及西北。','采用 Qing Empire，未区分不同管辖方式或边疆争议。'],
 [2010,'现代','现代','北京',116.4,39.9,'以 2010 年图层为观察节点。','China 图层仅保留最大陆块，省略岛屿及海域，不是标准地图。']
].map(([year,short,name,capital,x,y,caption,note])=>({year,short,name,capital,x,y,caption,note}));
const people=[
 ['zhang','张骞','出使西域',-138,-125,1,'长安','大夏',[['长安',108.9,34.3],['罗布泊',90.3,40.3],['大宛',71.5,40.5],['大月氏',67,37.6],['大夏',66.9,36.8]],'首使西域，取去程地理节点。国名按大致区域定位，归年另有前 126 年说。'],
 ['fa','法显','西行求律',399,412,2,'长安','狮子国',[['长安',108.9,34.3],['张掖',100.45,38.93],['于阗',79.9,37.1],['犍陀罗',71.6,34],['摩揭陀',85.1,25.6],['多摩梨帝',87.92,22.3],['',88,16],['狮子国',80.4,8.3]],'从后秦长安赴南亚求取戒律，截取至今斯里兰卡一段。后秦与秦朝是不同政权。'],
 ['xuan','玄奘','西行求法',629,645,2,'长安','那烂陀寺',[['长安',108.9,34.3],['凉州',102.6,37.93],['瓜州',95.8,40.5],['高昌',89.53,42.85],['龟兹',83,41.7],['碎叶',75.2,42.8],['飒秣建',66.97,39.65],['缚喝',66.9,36.75],['犍陀罗',71.6,34],['迦湿弥罗',74.8,34.1],['曲女城',79.9,27.05],['那烂陀寺',85.45,25.14]],'去程节选，途经中亚至印度求法，645 年回到长安。出发年份另有 627 年说。'],
 ['jian','鉴真','东渡日本',753,754,2,'扬州','奈良',[['扬州',119.42,32.4],['',122.5,30.25],['',127.8,29.5],['鹿儿岛',130.55,31.6],['',132.2,33.65],['奈良',135.8,34.68]],'第六次东渡。以扬州为行程起点，经今鹿儿岛一带前往奈良。海上折点仅为绘图。'],
 ['su','苏轼','贬谪岭南',1094,1100,3,'惠州','儋州',[['惠州',114.42,23.1],['儋州',109.5,19.74]],'节选晚年两处贬居地。连线仅表示先后顺序，未绘中途停留及北归路程。'],
 ['zheng','郑和','首下西洋',1405,1407,5,'刘家港','古里',[['刘家港',121.2,31.6],['',122.9,30.6],['长乐',119.55,25.96],['',117,20],['占城',109.25,13.8],['',110,2],['爪哇',112.6,-6.85],['',107,-4],['',105,0],['',103.7,1.15],['满剌加',102.23,2.19],['苏门答剌',97.2,5.15],['',94.5,6.25],['锡兰',79.97,6.1],['',76.8,7.4],['古里',75.78,11.25]],'首次航行的去程选点，港口和海上折点均为近似位置。未绘其余六次航行。']
].map(([id,name,title,start,end,era,from,to,points,note])=>({id,name,title,start,end,era,from,to,points,note}));
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
const fmt=y=>y<0?'前'+(-y):String(y);
const years=p=>fmt(p.start)+'–'+fmt(p.end)+' 年';
// Equal space per pair of snapshots. Use a continuous year index without year zero.
const ord=y=>y>0?y-1:y;
function position(y){
 y=clamp(y||1,-221,2010);
 let i=eras.findIndex(e=>e.year>=y);
 if(i===0)return 0;
 let a=ord(eras[i-1].year);
 return i-1+(ord(y)-a)/(ord(eras[i].year)-a);
}
function yearAt(t){
 t=clamp(t,0,7);
 const i=Math.min(Math.floor(t),6),a=ord(eras[i].year);
 let y=Math.round(a+(t-i)*(ord(eras[i+1].year)-a));
 return y>=0?y+1:y;
}
function read(query){
 const q=new URLSearchParams(query);
 let year=Number(q.get('year')),s=q.get('seed');
 return {year:Number.isSafeInteger(year)&&year?clamp(year,-221,2010):645,
 seed:/^\d{1,10}$/.test(s)?Number(s)>>>0:645,
 person:people.find(p=>p.id===q.get('person'))||people[2],show:q.get('route')!=='0'};
}
function random(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
// Split each clockwise ring near the Yangtze estuary, Pearl River and Bohai.
// Resample corresponding arcs by length so coastal points stay aligned.
function sample(points){
 const dist=(a,b)=>Math.hypot((a[0]-b[0])*.82,a[1]-b[1]);
 function near(x,y){return points.reduce((j,p,i)=>dist([x,y],p)<dist([x,y],points[j])?i:j,0)}
 const n=points.length,j=near(121.6,31.3),ring=points.slice(j).concat(points.slice(0,j),[points[j]]);
 const cuts=[0,(near(113.5,22.6)-j+n)%n,(near(118,39)-j+n)%n,n];
 const out=[];
 for(let k=0;k<3;k++){
  const pts=ring.slice(cuts[k],cuts[k+1]+1),lens=[0],count=[118,570,112][k];
  for(let i=1;i<pts.length;i++)lens.push(lens[i-1]+dist(pts[i-1],pts[i]));
  for(let m=0,b=1;m<count;m++){
   const d=m*lens.at(-1)/count;
   while(lens[b]<d)b++;
   const t=(d-lens[b-1])/(lens[b]-lens[b-1]);
   out.push(pts[b-1].map((v,l)=>v+(pts[b][l]-v)*t));
  }
 }
 return out;
}
const rings=shapes.map(sample);
function morph(t){
 t=clamp(t,0,7);
 const i=Math.min(Math.floor(t),6),u=t-i,f=u*u*(3-2*u);
 if(f===0||f===1)return rings[i+f];
 return rings[i].map(([x,y],j)=>{
  const [a,b]=rings[i+1][j];
  return [x+f*(a-x),y+f*(b-y)];
 });
}
return {eras,people,fmt,years,read,position,yearAt,morph,clamp,random};
})();
if(typeof module!=='undefined')module.exports=Atlas;
