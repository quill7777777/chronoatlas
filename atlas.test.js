'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {eras,people,position,yearAt,morph,read,random}=require('./core.js');
const borders=require('./borders.js');
function valid([x,y]){return Number.isFinite(x)&&Number.isFinite(y)&&x>=55&&x<=150&&y>=-15&&y<=65}
function area(ring){
 return ring.reduce((s,[x,y],i)=>{const [a,b]=ring[(i+1)%ring.length];return s+x*b-y*a},0)/2;
}
test('八个节点、主体边界方向、地理范围与都城',()=>{
 assert.deepEqual(eras.map(e=>e.short),['秦','汉','唐','宋','元','明','清','现代']);
 assert.equal(borders.length,eras.length);
 eras.forEach(({year,capital,x,y,note},i)=>{
  assert.ok(capital&&note&&valid([x,y]));
  if(i)assert.ok(year>eras[i-1].year);
  assert.ok(borders[i].length>20&&borders[i].every(valid)&&area(borders[i])< -100);
  assert.ok(Math.abs(area(morph(i))/area(borders[i])-1)<.01);
 });
});
test('人物时段、标识、首末点与坐标',()=>{
 assert.ok(people.length>=6);
 assert.equal(new Set(people.map(p=>p.id)).size,people.length);
 for(let n of ['张骞','玄奘','郑和'])assert.ok(people.some(p=>p.name===n));
 for(let p of people){
  assert.ok(p.start<p.end&&p.start!==0&&p.end!==0&&eras[p.era]);
  assert.ok(p.points.length>=2&&p.points.every(([,x,y])=>valid([x,y])));
  assert.equal(p.from,p.points[0][0]);assert.equal(p.to,p.points.at(-1)[0]);
 }
});
test('逐年往返、不含公元零年',()=>{
 for(let year=-221;year<=2010;year++)if(year)assert.equal(yearAt(position(year)),year);
 assert.equal(yearAt(position(-1)), -1);assert.ok(position(1)>position(-1));
});
test('插值逐点确定且在相邻顶点之间，节点两侧连续',()=>{
 for(let i=0;i<7;i++){
  let a=morph(i),b=morph(i+1);
  for(let step=1;step<20;step++){
   let t=i+step/20,r=morph(t);
   assert.deepEqual(r,morph(t));assert.equal(r.length,800);
   assert.ok(r.every(valid)&&area(r)<-100);
   assert.ok(r.every((p,j)=>p.every((v,k)=>(v-a[j][k])*(v-b[j][k])<=1e-10)));
  }
  for(let j of [i,i+1]){
   let near=morph(j===i?j+1e-6:j-1e-6);
   assert.ok(morph(j).every(([x,y],k)=>Math.hypot(x-near[k][0],y-near[k][1])<1e-7));
  }
 }
});
test('种子可复现、异常参数回退和分享参数恢复',()=>{
 const seq=s=>Array.from({length:12},random(s));
 assert.deepEqual(seq(57),seq(57));assert.notDeepEqual(seq(57),seq(58));
 const s=read('?seed=57&year=-138&person=zhang&route=0');
 assert.deepEqual([s.seed,s.year,s.person.name,s.show],[57,-138,'张骞',false]);
 assert.deepEqual(read('?seed=abc&year=0&person=foo'),read(''));
 assert.equal(read('?year=2350').year,2010);
});
