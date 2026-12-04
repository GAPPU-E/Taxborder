import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {tariff,estimate,coffeeAdditional,percent} from '../docs/tariffs.js';

const json=async name=>JSON.parse(await readFile(new URL('../docs/data/'+name+'.json',import.meta.url),'utf8'));
const [meta,trade,catalog,br,eu,eubr,us,tipi,headings,coffee]=await Promise.all(
  ['meta','trade','catalog','tariff-br','tariff-eu','tariff-eubr','tariff-us','tipi','headings','coffee'].map(json));
const data={br,eu,eubr,us,tipi};
const values={goods:10000,freight:800,insurance:100,currency:'USD',weight:100};
const route=(overrides={})=>({code:'09011110',from:'076',to:'249',date:'2025-09-15',...overrides});
const sumYear=(series,year)=>Object.entries(series).filter(([p])=>p.startsWith(year)).reduce((a,[,b])=>a.map((n,i)=>n+b[i]),[0,0,0,0]);

test('coverage, catalogue and month boundaries',()=>{
  assert.equal(catalog.filter(r=>r[0].length===8).length,10516);
  assert.equal(Object.keys(trade.world).length,130);
  assert.equal(Object.keys(trade.world).filter(k=>k.startsWith('2025')).length,12);
  assert.equal(Object.keys(trade.world).filter(k=>k.startsWith('2026')).length,10);
  assert.ok(headings['0901']);
  assert.ok(coffee['09011110']['2025-12'][0]>0);
  assert.ok(Object.hasOwn(tipi,'09012100'));
});
test('national totals and actual ranking of the complete exercise',()=>{
  assert.deepEqual(sumYear(trade.world,'2025').slice(0,2),[348278462500,280208433825]);
  assert.deepEqual(meta.rank,['160','249','063','023','361','573','493','245','386','158']);
  const current=meta.rank.map(id=>sumYear(trade[id],'2025').slice(0,2).reduce((a,b)=>a+b));
  assert.deepEqual(current,[170855803124,82824188596,31039911280,20927261722,15205763268,14098081646,13943450605,12603346758,12415268098,11804203352]);
});
test('bilateral NCM and SH4 aggregate to the 2025 country series',async()=>{
  const datasets=await Promise.all(Object.keys(trade).map(async id=>[id,await json('products-'+id),await json('history-'+id)]));
  for(const [id,products,h] of datasets){
    const fromProducts=Object.values(products).reduce((a,b)=>a.map((n,i)=>n+b[i]),[0,0,0,0]);
    const fromHeading=Object.values(h).reduce((a,b)=>a.map((n,i)=>n+(b['2025']?.[i]??0)),[0,0,0,0]);
    assert.deepEqual(fromProducts,sumYear(trade[id],'2025'),id);
    assert.deepEqual(fromHeading,fromProducts,id);
  }
});
test('US value excludes international freight and insurance in simplified scenario',()=>{
  const facts=tariff(route(),data), actual=estimate(facts.calculation,values,false);
  assert.equal(facts.base,0);
  assert.equal(facts.additional,50);
  assert.equal(actual.base,10000);
  assert.deepEqual(actual.charges.map(r=>r.amount),[0,1000,4000]);
  assert.equal(actual.subtotal,5000);
  assert.equal(coffeeAdditional('090111','2025-08-05').rate,10);
  assert.equal(coffeeAdditional('090111','2025-11-13').rate,0);
  assert.equal(coffeeAdditional('090111','2026-02-24'),null);
  assert.equal(coffeeAdditional('090111','2026-07-24').rate,0);
});
test('German preferential duty, per kg excise and VAT use their own bases',()=>{
  const facts=tariff(route({code:'09012100',to:'023',date:'2026-06-15'}),data);
  assert.equal(facts.base,7.5);
  assert.equal(facts.optional,6);
  const result=estimate(facts.calculation,{...values,currency:'EUR'},true);
  assert.deepEqual(result.charges.map(r=>[r.base,r.rate,r.amount]),[[10900,6,654],[100,2.19,219],[11773,7,824.11]]);
  assert.equal(result.subtotal,1697.11);
  assert.equal(estimate(facts.calculation,values,true).missingWeight,true);
});
test('Brazil recognizes unconditional LETEC reference and withholds complex or historic cases',()=>{
  const imported=route({from:'249',to:'076',date:'2026-12-01'});
  const facts=tariff(imported,data);
  assert.equal(facts.base,9);
  assert.equal(facts.applied,0);
  assert.equal(estimate(facts.calculation,values,false).base,10900);
  assert.equal(tariff({...imported,code:'09012100'},data).calculation,null);
  assert.equal(tariff({...imported,date:'2025-12-01'},data).calculation,null);
});
test('coverage gaps, preferential eligibility and multidimensional rates',()=>{
  assert.equal(percent('1.5¢/kg'),null);
  assert.equal(percent('7,5%'),7.5);
  assert.equal(tariff(route({to:'160',date:'2026-12-01'}),data).calculation,null);
  const china=tariff(route({to:'160'}),data);
  assert.equal(estimate(china.calculation,values,false).subtotal,872);
  const argentina=tariff(route({to:'063'}),data);
  assert.equal(argentina.optional,0);
  assert.equal(estimate(argentina.calculation,values,false),null);
  assert.equal(estimate(argentina.calculation,values,true).subtotal,0);
  assert.equal(tariff(route({date:'2026-12-02'}),data).calculation,null);
  assert.equal(estimate(china.calculation,{...values,freight:-1},false),null);
  assert.equal(tariff(route({to:'076'}),data).calculation,null);
});
