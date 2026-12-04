import {icon,esc,norm,fmt,pct,money,compact,brDate,ncmFormat,flag,opt,title,notice,head,csvBtn,table,link,lineChart,bars,download,enableTips,periodLabel} from './ui.js?v=2';
import {sources,profiles,averages,timeline,lessons} from './content.js';
import {EU,BRAZIL,REVIEW,tariff,estimate,rateLabel} from './tariffs.js';

const main=document.querySelector('main');
const fileCache=new Map();
function load(name){
  if(!fileCache.has(name)){
    fileCache.set(name, fetch('data/'+name+'.json').then(r=>{
      if(!r.ok)throw new Error(name+' – HTTP '+r.status);
      return r.json();
    }).catch(error=>{fileCache.delete(name);throw error;}));
  }
  return fileCache.get(name);
}
const sections=[
  ['OBSERVATÓRIO',[['inicio','Painel geral','grid'],['parceiros','Parceiros comerciais','globe'],['produtos','Consulta de produtos','package'],['comparador','Comparador','bars'],['historico','Histórico','history']]],
  ['ANÁLISE E FERRAMENTAS',[['tarifacos','Tarifaços e conflitos','bolt'],['simulador','Simulador tributário','calc'],['direito','Fundamentação jurídica','book'],['fontes','Fontes e metodologia','database']]]
];
const sectionNames=Object.fromEntries(sections.flatMap(([,routes])=>routes.map(([id,label])=>[id,label])));
document.querySelector('#nav').innerHTML=sections.map(([group,routes])=>
  `<div class="nav-group">${group}</div>`+routes.map(([id,label,g])=>`<a class="nav-item" data-route="${id}" href="#${id}">${icon(g)}<span>${label}</span></a>`).join('')).join('');
document.querySelector('#search-icon').innerHTML=icon('search',16);
document.querySelector('#uni-icon').innerHTML=icon('school',19);
const menu=document.querySelector('#menu'), side=document.querySelector('#sidebar');
function setMenu(open){
  side.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu'); menu.innerHTML=icon(open?'close':'menu');
}
setMenu(false);
menu.addEventListener('click',()=>setMenu(!side.classList.contains('open')));
document.addEventListener('click',e=>{
  const path=e.composedPath();
  if(side.classList.contains('open')&&!path.includes(side)&&!path.includes(menu))setMenu(false);
});
const theme=document.querySelector('#theme');
function setTheme(mode,save){
  document.documentElement.dataset.theme=mode;
  theme.innerHTML=icon(mode==='dark'?'sun':'moon',18);
  theme.setAttribute('aria-label',mode==='dark'?'Ativar modo claro':'Ativar modo escuro');
  if(save){try{localStorage.setItem('taxborder-theme',mode);}catch{}}
}
let saved; try{saved=localStorage.getItem('taxborder-theme');}catch{}
setTheme(saved==='light'?'light':'dark',false);
theme.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',true));
const globalInput=document.querySelector('#global-q');
document.querySelector('#global').addEventListener('submit',e=>{
  e.preventDefault(); const q=globalInput.value.trim();
  location.hash='#produtos'+(q?'?q='+encodeURIComponent(q):'');
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && side.classList.contains('open')){
    setMenu(false);menu.focus();
  }
  if(e.key==='/' && !e.metaKey && !e.ctrlKey && !e.altKey && !['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)){
    e.preventDefault();globalInput.focus();
  }
});

let meta, trade, catalog, fullCatalog, headings, descriptions;
let routeVersion=0;
let exportsById={};
const empty=[0,0,0,0];
const years=Array.from({length:11},(_,i)=>2016+i);
const series=[['Exportações',1],['Importações',2]];
const ys=y=>y===2026?'2026 · jan–out':String(y);
const historySources=['raw','comex'];
const sourceLinks=(ids)=>`<div class="links tiny">${[...new Set(ids)].filter(id=>sources[id]).map(id=>link(sources[id][1],sources[id][0])).join('')}</div>`;
const recordName=(market)=>market===BRAZIL?'Brasil':market==='world'?'Todos os parceiros':meta.markets[market]?.[0]||market;
const iso=(market)=>market===BRAZIL?'BR':meta.markets[market]?.[1];
const nation=market=>flag(iso(market))+' '+esc(recordName(market));
const marketOptions=(chosen,world=false,br=false)=>[
  ...(world?[opt('world','Todos os parceiros',chosen)]:[]),
  ...(br?[opt(BRAZIL,'Brasil',chosen)]:[]),
  ...Object.keys(meta.markets).sort((a,b)=>recordName(a).localeCompare(recordName(b),'pt-BR')).map(m=>opt(m,recordName(m),chosen))
].join('');
const chartTitle=(market,product)=>esc(recordName(market))+(product?' · SH '+esc(product):'');
const bundle=(rows)=>rows.reduce((sum,r)=>sum.map((x,i)=>x+r[i]),[0,0,0,0]);
const allRows=market=>Object.entries(trade[market]||{}).map(([p,v])=>[p,...v]);
const monthly=(market,year)=>allRows(market).filter(r=>r[0].startsWith(String(year)));
const total=(market,year,months=12)=>bundle(monthly(market,year).filter(row=>Number(row[0].slice(5))<=months).map(row=>row.slice(1)));
const rankFlow=(year=2025,positions=null)=>meta.rank.map(id=>[id,positions?positions[id]?.[year]||empty:total(id,year)]).sort((a,b)=>b[1][0]+b[1][1]-a[1][0]-a[1][1]);
const cashHead=['Período','Exportações US$ FOB','Importações US$ FOB','Exportação kg líquido','Importação kg líquido'];
const labelCode=code=>descriptions?.[code]||fullCatalog?.get(code)?.[1]||headings?.[code]||code;
const setCSV=(id,rows)=>{exportsById[id]=rows;};
main.addEventListener('click',e=>{
  const key=e.target.closest('[data-csv]')?.dataset.csv;
  if(key && exportsById[key])download('taxborder-'+key,exportsById[key]);
});

async function init(){
  [meta,trade]=await Promise.all([load('meta'),load('trade')]);
}
async function nomenclature(){
  if(catalog)return;
  const [raw,pos,desc]=await Promise.all([load('catalog'),load('headings'),load('descriptions')]);
  headings=pos;descriptions=desc;
  fullCatalog=new Map(raw.map(r=>[r[0],r]));
  catalog=raw.filter(r=>r[0].length===8).map(r=>{
    const code=r[0];
    const parents=[2,4,5,6,7].map(n=>fullCatalog.get(code.slice(0,n))?.[1]).filter(Boolean).map(x=>x.replace(/^-+\s*/,''));
    const official=r[1].replace(/^-+\s*/,'');
    const desc=descriptions[code]||official;
    return {code,desc,official,parents,descriptionSearch:norm(desc),search:norm([code,desc,official,...parents].join(' ')),from:r[2],to:r[3],act:r[4]};
  });
}
function searchCatalog(q,chapter=''){
  const key=norm(q).trim(), numeric=/^\d[\d.\s]*$/.test(key)?key.replace(/\D/g,''):'';
  const words=key.split(/\s+/).filter(Boolean);
  const results=catalog.filter(row=>(!chapter || row.code.startsWith(chapter)) &&
    (!key||(numeric?row.code.startsWith(numeric):words.every(word=>row.search.includes(word)))));
  if(key && !numeric){
    const score=r=>r.descriptionSearch.startsWith(key)?2:r.descriptionSearch.includes(key)?1:0;
    results.sort((a,b)=>score(b)-score(a));
  }
  return results;
}
const productLabel=p=>p.desc+' · '+ncmFormat(p.code);
const chapters=()=>[...fullCatalog.values()].filter(x=>x[0].length===2);
function render(markup,version,focus=false){
  if(version!==routeVersion)return false;
  main.innerHTML=markup;
  main.setAttribute('aria-busy','false');
  enableTips(main);
  if(focus)main.focus({preventScroll:true});
  return true;
}
const marketPoint={
 BR:[-53,-12],CN:[104,31],US:[-100,39],AR:[-64,-34],DE:[10,52],IN:[78,22],NL:[5,55],
 MX:[-102,22],ES:[-4,40],IT:[14,44],CL:[-71,-32],JP:[139,36],RU:[80,58],KR:[127,36],SG:[104,2],FR:[2,46]
};
function mapSVG(world, ranking, hero=false){
  const p=(lng,lat)=>[(lng+180)*2,(87-lat)*2.08];
  const [x,y]=p(...marketPoint.BR);
  const shapes=world.map(([cc,d])=>`<path d="${d}" class="country-shape${cc==='BR'?' home':''}"/>`).join('');
  const routes=ranking.filter(([id])=>marketPoint[iso(id)]).map(([id,values])=>{
    const [xx,yy]=p(...marketPoint[iso(id)]);
    const text=recordName(id)+' · '+compact(values[0]+values[1],true);
    return `<path class="route" d="M${x} ${y} Q${(x+xx)/2} ${Math.min(y,yy)-Math.abs(x-xx)*.15} ${xx} ${yy}"/>`+
      (hero?`<circle class="hero-node" cx="${xx}" cy="${yy}" r="3"/>`:
      `<a href="#pais/${id}" aria-label="${esc(text)}" data-tip="${esc(text)}"><circle class="map-marker" cx="${xx}" cy="${yy}" r="${id==='160'?7:5}"><title>${esc(text)}</title></circle></a>`);
  }).join('');
  const dotPattern='<defs><pattern id="hero-dots" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="1.4" height="1.4" fill="currentColor"/></pattern></defs>';
  return `<svg viewBox="0 0 720 310" ${hero?'aria-hidden="true" preserveAspectRatio="xMidYMid slice"':'role="group" aria-label="Mapa interativo dos parceiros comerciais do Brasil"'}>${hero?dotPattern:''}${shapes}${routes}${hero?`<circle class="hero-node-ring" cx="${x}" cy="${y}" r="11"/>`:''}<circle class="map-home" cx="${x}" cy="${y}" r="${hero?4:6}"/></svg>`;
}
function kpis(now,before=null){
  const vals=[now[0],now[1],now[0]-now[1],now[0]+now[1]];
  const prev=before?[before[0],before[1],before[0]-before[1],before[0]+before[1]]:null;
  return `<div class="kpis">${[['Exportações','out'],['Importações','in'],['Saldo comercial','scale'],['Corrente de comércio','globe']].map(([label,g],i)=>{
    const diff=prev?.[i]?(vals[i]-prev[i])/Math.abs(prev[i])*100:null;
    const delta=diff!==null && Number.isFinite(diff)?`<span class="delta ${diff<0?'negative':''}">${diff>=0?'+':''}${fmt(diff,1)}%</span> vs. período anterior`:'Valor em US$ FOB';
    return `<article class="kpi"><div class="kpi-top"><span class="kpi-icon">${icon(g,16)}</span>${label}</div><strong class="mono" title="${money(vals[i])}">${compact(vals[i],true)}</strong><div class="tiny">${delta}</div></article>`;
  }).join('')}</div>`;
}
function rankList(ranking){
  return `<ol class="rank-list">${ranking.map(([id,vals],i)=>`<li><a href="#pais/${id}"><span class="tiny">${String(i+1).padStart(2,'0')}</span>${flag(iso(id))}<span>${esc(recordName(id))}</span><span class="amt mono">${compact(vals[0]+vals[1],true)}</span></a></li>`).join('')}</ol>`;
}
async function flowPanels(market,year,heading=''){
  await nomenclature();
  const all=year===2025?await load('products-'+market):await load('history-'+market);
  const slice=year===2025?all:Object.fromEntries(Object.entries(all).map(([k,v])=>[k,v[year]||empty]));
  const products=Object.entries(slice).filter(([k])=>!heading||k.startsWith(heading));
  const best=i=>products.filter(([,v])=>v[i]>0).sort((a,b)=>b[1][i]-a[1][i]).slice(0,5)
    .map(([code,n])=>[labelCode(code),n[i],code.length===8?'#produtos?code='+code:'#historico?sh='+code]);
  const descriptor=(year===2025?'NCM':'SH4')+' · '+ys(year)+' · US$ FOB';
  return `<div class="page-grid equal"><section class="card">${head('Principais exportações',descriptor)}${bars(best(0),false,n=>compact(n,true))}</section><section class="card">${head('Principais importações',descriptor)}${bars(best(1),true,n=>compact(n,true))}</section></div>`;
}
function headingSelect(heading,id='heading'){
  return `<select id="${id}" aria-label="Produto por posição SH"><option value="">Todos os produtos</option>${Object.entries(headings).sort().map(([k,v])=>opt(k,k+' · '+v.replace(/\.$/,''),heading)).join('')}</select>`;
}
const selectYear=(year,id='year')=>`<select id="${id}" aria-label="Ano de referência">${[...years].reverse().map(y=>opt(String(y),ys(y),String(year))).join('')}</select>`;
const flowChart=(rows,unit='usd')=>lineChart(rows,unit==='kg'?[['Exportações',3],['Importações',4]]:series,unit==='kg'?'kg líquidos':'US$ FOB');
const rankingCSV=(ranking,period)=>[['Período','Parceiro',...cashHead.slice(1),'Corrente US$ FOB'],...ranking.map(([id,n])=>[period,recordName(id),...n,n[0]+n[1]])];

let dash={market:'world',year:2025,heading:'',unit:'usd'};
async function dashboard(v){
  const [world]=await Promise.all([load('map'),nomenclature()]);
  const {year,market,heading,unit}=dash;
  const ranking=rankFlow();
  const records=heading?await load('history-'+market):null;
  const annual=heading?records[heading]||{}:null;
  const rows=heading?years.map(y=>[String(y),...(annual[y]||empty)]).filter(row=>Number(row[0])<=year):monthly(market,year);
  const now=heading?annual[year]||empty:total(market,year);
  const before=heading?(year===2026?null:annual[year-1]):year===2016?null:total(market,year-1,year===2026?10:12);
  const panels=await flowPanels(market,year,heading);
  if(v!==routeVersion)return;
  setCSV('painel',[cashHead,...rows]);
  const avg=averages[EU.includes(market)?'EU':market==='world'?BRAZIL:market];
  if(!render(`<section class="hero"><div class="hero-art" aria-hidden="true">${mapSVG(world,ranking.slice(0,7),true)}</div><div class="hero-content">
    <div class="eyebrow">${icon('globe',15)} Comércio exterior do Brasil</div>
    <h1>Inteligência Tributária <br>Internacional<span class="terminal-cursor" aria-hidden="true"></span></h1>
    <p>Explore os fluxos comerciais do Brasil, compare tarifas aduaneiras e acompanhe os desdobramentos dos tarifaços.</p>
    <div class="hero-meta"><span class="hero-chip">${icon('calendar',14)} Jan/2016 – Out/2026</span><span class="hero-chip">${flag('BR')} Brasil</span></div>
  </div></section>
  <div class="toolbar"><h2>Visão geral do comércio</h2><div class="controls dash-controls"><select id="market" aria-label="Parceiro">${marketOptions(market,true)}</select>${headingSelect(heading)}${selectYear(year)}${csvBtn('painel')}</div></div>
  ${kpis(now,before)}
  <div class="page-grid">
    <div class="stack">
      <section class="card">${head('Evolução do comércio exterior',chartTitle(market,heading)+' · '+(heading?'série anual até '+year:ys(year)),`<select id="unit" aria-label="Unidade do gráfico">${opt('usd','US$ FOB',unit)}${opt('kg','kg líquido',unit)}</select>`)}${flowChart(rows,unit)}${year===2026?'<p class="tiny push">2026 abrange janeiro a outubro.</p>':''}</section>
      <section class="card">${head('Mapa das relações comerciais','Selecione um parceiro no mapa · Corrente de comércio, 2025')}<div class="map-wrap">${mapSVG(world,ranking)}<div class="hover-tip" hidden></div></div></section>
    </div>
    <div class="stack">
      <section class="card">${head('Maiores parceiros comerciais','Exportações + importações · Ano completo de 2025')}${rankList(ranking)}<a class="small" href="#parceiros">Abrir ranking e fontes</a></section>
      <section class="card">${head('Tarifa média NMF','Média simples aplicada · OMC, 2025')}<h3>${avg===undefined?'Sem média disponível':pct(avg)} <span class="small">${esc(market==='world'?'Brasil':EU.includes(market)?'União Europeia':recordName(market))}</span></h3><p class="tiny">Indicador agregado. A tarifa de uma mercadoria depende da classificação e das regras da operação.</p>${sourceLinks(['wtp'])}</section>
    </div>
  </div>
  ${panels}
  <div class="page-grid equal"><section class="card article">${head('Tarifaços dos Estados Unidos','Atualização jurídica de 25/11/2026')}<p>O USTR abriu consulta sobre novas tarifas para aeronaves prontas e certos açúcares. Acompanhe a proposta e as medidas já aplicadas.</p><a class="btn" href="#tarifacos">Abrir análise</a></section><section class="card article">${head('Consulta por NCM e SH','Nomenclatura oficial · '+fmt(catalog.length)+' códigos NCM')}<p>Pesquise uma mercadoria e confira pautas, preferências e dados de comércio disponíveis.</p><a class="btn" href="#produtos">Pesquisar produtos</a></section></div>
  ${sourceLinks(historySources)}`,v))return;
  for(const [id,key] of [['market','market'],['year','year'],['heading','heading'],['unit','unit']]){
    document.querySelector('#'+id).addEventListener('change',e=>{dash[key]=id==='year'?Number(e.target.value):e.target.value;refresh(dashboard,id);});
  }
}

async function partners(v){
  const ranking=rankFlow(), world=await load('map');
  if(v!==routeVersion)return;
  setCSV('ranking-2025',rankingCSV(ranking,2025));
  render(title('Parceiros comerciais','Ranking pela soma de exportações e importações brasileiras em 2025, por país ou território informado ao Comex Stat.')+
    `<div class="page-grid equal"><section class="card">${head('Ranking por corrente de comércio','Jan–dez/2025 · US$ FOB',csvBtn('ranking-2025'))}
    ${table(['Pos.','Parceiro','Exportações','Importações','Corrente'],ranking.map(([id,n],i)=>[i+1,`<a href="#pais/${id}">${nation(id)}</a>`,compact(n[0],true),compact(n[1],true),'<strong>'+compact(n[0]+n[1],true)+'</strong>']),['','','num','num','num'])}</section>
    <section class="card">${head('Presença global','Clique no marcador para abrir a ficha do país')}<div class="map-wrap">${mapSVG(world,ranking)}<div class="hover-tip" hidden></div></div>${sourceLinks(historySources)}</section></div>
    <section class="card">${head('Corrente de comércio','Escala em US$ FOB')}${bars(ranking.map(([id,n])=>[recordName(id),n[0]+n[1],'#pais/'+id]),false,n=>compact(n,true))}</section>`,v);
}
async function country(v,id){
  if(!meta.markets[id])return render(title('Parceiro indisponível','Escolha uma ficha no ranking.')+'<a class="btn" href="#parceiros">Ver parceiros</a>',v);
  const prefs=profiles[id]||['Consulte a pauta oficial.','Os tributos dependem do regime local.',['ttd','agree']];
  const now=total(id,2025), previous=total(id,2024), position=meta.rank.indexOf(id);
  const rows=years.map(y=>[String(y),...total(id,y)]);
  const panels=await flowPanels(id,2025);
  if(v!==routeVersion)return;
  setCSV('parceiro-'+id,[cashHead,...rows]);
  const avg=averages[EU.includes(id)?'EU':id];
  render(title(nation(id),position>=0?`${position+1}º maior parceiro do Brasil por corrente de comércio em 2025.`:'Parceiro disponível na base bilateral do observatório.')+
    kpis(now,previous)+
    `<div class="page-grid"><section class="card">${head('Relação comercial com o Brasil','2016–2026 · 2026 até outubro',csvBtn('parceiro-'+id))}${flowChart(rows)}${sourceLinks(historySources)}</section>
    <section class="card article">${head('Pauta tarifária e acordos',avg===undefined?'Consulte a fonte nacional':`NMF média simples em 2025 · ${pct(avg)}${EU.includes(id)?' · União Europeia':''}`)}<p>${esc(prefs[0])}</p><h3>Outros tributos e barreiras</h3><p>${esc(prefs[1])}</p>${sourceLinks([...prefs[2],'wtp'])}<div class="form-actions"><a class="btn" href="#produtos?to=${id}">Consultar um produto</a><a class="btn" href="#historico?market=${id}">Filtrar histórico</a></div></section></div>${panels}`,v);
}
let hist={market:'world',heading:'',start:2016,end:2026,unit:'usd'};
async function history(v){
  await nomenclature();
  const {market,heading,start,end,unit}=hist;
  const records=heading?await load('history-'+market):null;
  const selectedYears=years.filter(y=>y>=start&&y<=end);
  const recordsForHeading=records?.[heading]||{};
  const rows=selectedYears.map(y=>[String(y),...(heading?recordsForHeading[y]||empty:total(market,y))]);
  if(v!==routeVersion)return;
  setCSV('serie-historica',[cashHead,...rows]);
  if(!render(title('Histórico de comércio e tarifas','Séries anuais de comércio de bens de 2016 a 2026. Selecione um parceiro e uma posição do Sistema Harmonizado.')+
    `<section class="card filters"><div class="controls"><select id="market" aria-label="Parceiro">${marketOptions(market,true)}</select>${headingSelect(heading)}
    <label class="small">De ${selectYear(start,'start')}</label><label class="small">Até ${selectYear(end,'end')}</label>
    <select id="unit" aria-label="Unidade">${opt('usd','US$ FOB',unit)}${opt('kg','kg líquido',unit)}</select>${csvBtn('serie-historica')}</div></section>
    <div class="page-grid"><section class="card">${head('Evolução das trocas comerciais',chartTitle(market,heading))}${flowChart(rows,unit)}<p class="tiny figure-note">2026 contém janeiro a outubro. As linhas usam os códigos declarados em cada ano e refletem alterações de nomenclatura.</p>${sourceLinks(historySources)}</section>
    <section class="card article">${head('Mudanças tarifárias documentadas','Acontecimentos selecionados')}<ul class="timeline">${timeline.filter(r=>+r[0].slice(0,4)>=start&&+r[0].slice(0,4)<=end).slice(-5).map(r=>`<li><span class="tag">${brDate(r[0])}</span><p>${esc(r[2])}</p></li>`).join('')||'<li><p>Sem acontecimentos catalogados neste intervalo.</p></li>'}</ul>
    ${notice('O acervo local de atos tarifários concentra-se nos EUA em 2025–2026. Para séries de alíquotas de outras linhas e anos, consulte as revisões das pautas nacionais ou a OMC.')}
    <div class="links small"><a href="#tarifacos">Ver cronologia e fundamentos</a></div>${sourceLinks(['ttd','htsArchive','classifHistory'])}</section></div>
    <section class="card">${head('Valores e volumes por ano','Comércio declarado ao MDIC')}${table(['Ano','Exportações · US$','Importações · US$','Exportações · kg','Importações · kg'],rows.map(r=>[ys(+r[0]),...r.slice(1).map(n=>fmt(n))]),['','num','num','num','num'])}</section>`,v))return;
  for(const key of ['market','heading','start','end','unit']){
    document.querySelector('#'+key).addEventListener('change',e=>{
      hist[key]=['start','end'].includes(key)?+e.target.value:e.target.value;
      if(hist.start>hist.end)hist[key==='start'?'end':'start']=hist[key];
      refresh(history,key);
    });
  }
}

const productByCode=code=>catalog.find(p=>p.code===code);
const tariffURL=(code,from,to,date)=>'#produtos?'+new URLSearchParams({code,from,to,date});
function getDate(params,key='date'){
  const value=params.get(key)||'';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return REVIEW;
  const d=new Date(value+'T00:00:00Z');
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0,10)===value?value:REVIEW;
}
const validMarket=(m,fallback)=>m===BRAZIL||meta.markets[m]?m:fallback;
const controlsForRoute=({from,to,date},label='Consultar rota')=>`<form id="route-form"><div class="field-grid"><label class="field">País de origem<select name="from">${marketOptions(from,false,true)}</select></label>
  <label class="field">País de destino<select name="to">${marketOptions(to,false,true)}</select></label>
  <label class="field">Data da operação<input name="date" type="date" value="${esc(date)}" required></label></div>
  <div class="form-actions"><button class="btn primary" type="submit">${label}</button></div></form>`;

async function tariffData(to,from){
  if(to===BRAZIL){
    const [br,eubr,tipi]=await Promise.all([load('tariff-br'),EU.includes(from)?load('tariff-eubr'):null,load('tipi')]);return {br,eubr,tipi};
  }
  if(EU.includes(to))return {eu:await load('tariff-eu')};
  if(to==='249')return {us:await load('tariff-us')};
  return {};
}
const otherTaxes=(to,code='')=>to==='023' && /^0901[12][12]/.test(code)?'IVA alemão de 7% na importação. Café torrado: imposto específico de € 2,19/kg.':to===BRAZIL?'IPI, PIS/Cofins-Importação, ICMS e regras de transição de IBS/CBS.':
  EU.includes(to)?'IVA no país de destino e, se aplicáveis, impostos especiais.':
  to==='249'?'Taxas aduaneiras de processamento e eventuais tributos especiais.':
  to==='160'?'IVA na importação e, conforme o produto, imposto sobre consumo.':
  'Tributos internos do país de destino conforme o regime.';
function exceptionRows(records){
  return records.map(([annex,...cells])=>[annex,cells.filter(v=>v!==null && v!==undefined && String(v).trim()!=='').map(v=>esc(v)).join(' · ')]);
}
function tariffDetails(context,result){
  const {to}=context;
  const countrySources=profiles[to]?.[2]||[];
  const exceptionTitle=to===BRAZIL?'Anexos especiais e condições informadas':'Linhas nacionais candidatas';
  let lines='';
  if(result.lines.length && to==='249'){
    lines=table(['HTSUS','Descrição oficial','General','Adicionais citados na linha'],result.lines.map(r=>[...r.slice(0,3),r[3]||'Consultar capítulos 98/99'].map(esc)));
  }else if(result.lines.length){
    lines=table(['NC 2026','Descrição','Cronograma','NMF','Preferência BR · jun/26','Notas'],result.lines.map(r=>[r[0],r[1],r[2],r[3],r[5],r[6]].map(esc)));
  }else if(result.special.length){
    lines=table(['Anexo','Campos da planilha oficial em sequência'],exceptionRows(result.special));
  }
  if(result.offer?.length){
    lines+=`<div class="push"><h3>Oferta brasileira no ITA</h3>${table(['Cronograma','Ex','Descrição','Tarifa base (%)'],result.offer.map(r=>r.map(x=>esc(x??'–'))))}</div>`;
  }
  const tipi=result.internal?.length?`<details class="push"><summary><strong>IPI · linhas da TIPI em novembro de 2026</strong></summary><div class="push">${table(['NCM ou Ex','Alíquota (%) ou NT','Descrição'],result.internal.map(row=>row.map(esc)))}</div></details>`:'';
  return `<section class="card"><div class="card-head"><div><h2>Tratamento tarifário</h2><p class="tiny">${nation(context.from)} · ${nation(to)} · ${brDate(context.date)}</p></div>${result.reference?`<span class="tag">${esc(result.reference)}</span>`:''}</div>
    <div class="terms-grid"><div class="measure"><b>${to===BRAZIL?'Tarifa Externa Comum':'Tarifa ordinária · NMF'}</b><p>${esc(result.baseLabel)}</p></div>
    ${to===BRAZIL?`<div class="measure"><b>Alíquota brasileira de referência</b><p>${esc(result.appliedLabel)}</p></div>`:''}
    <div class="measure"><b>Tarifa preferencial</b><p>${esc(result.optionalLabel)}</p></div>
    <div class="measure"><b>Medidas adicionais</b><p>${result.additional===null?'Verificar no ato da operação':pct(result.additional)+' no recorte das medidas documentadas'}</p></div>
    <div class="measure"><b>Outros tributos</b><p>${esc(otherTaxes(to,context.code))} Confira as condições da operação.</p></div></div>
    ${notice(esc(result.note))}
    ${context.from===BRAZIL && to==='249' && /^0901(?:11|12|21|22)/.test(context.code)?`<p class="small"><a href="#tarifacos">Ver histórico documentado dos adicionais para café</a></p>`:''}
    ${lines?`<details class="push" open><summary><strong>${exceptionTitle}</strong></summary><div class="push">${lines}</div></details>`:''}${tipi}
    <p class="tiny push">Antidumping, salvaguardas, cotas e regimes especiais exigem conferência na fonte oficial. Os seis primeiros dígitos orientam a busca internacional. Confirme a linha nacional pela descrição.</p>
    ${sourceLinks([...result.sources,...countrySources])}</section>`;
}

let productPage=0;
async function products(v,params){
  await nomenclature();
  const p=productByCode(params.get('code')||'');
  const query=params.get('q')||'';
  const ch=params.get('ch')||'';
  const context={code:p?.code,from:validMarket(params.get('from'),BRAZIL),to:validMarket(params.get('to'),'249'),date:getDate(params)};
  let routePanel='';
  if(p){
    const result=tariff(context,await tariffData(context.to,context.from));
    const partner=context.to===BRAZIL?context.from:context.from===BRAZIL?context.to:null;
    const flow=context.to===BRAZIL?1:0;
    const values=partner&&partner!==BRAZIL?(await load('products-'+partner))[p.code]:null;
    const commerce=partner&&partner!==BRAZIL
      ?values&&values[flow]>0?`<b>${money(values[flow])}</b> · ${fmt(values[flow+2])} kg líquidos`:'Sem operação registrada no recorte.'
      :'O painel bilateral do Comex Stat cobre fluxos com o Brasil.';
    routePanel=`<div class="stack result"><section class="card">${head('NCM '+ncmFormat(p.code)+' · '+esc(p.desc),'SH '+p.code.slice(0,6))}
    <p class="small">${esc([...p.parents,p.official].join(' › '))}</p><p class="tiny">Início da vigência desta classificação: ${brDate(p.from)} · ${esc(p.act)} · ${esc(meta.ncmDate)}</p>
    ${context.date<p.from?notice('A data antecede a vigência deste NCM na tabela consultada. Confirme a classificação histórica antes de usar o resultado.'):''}
    ${controlsForRoute(context)}</section>
    ${tariffDetails(context,result)}
    <section class="card">${head('Comércio da mercadoria no sentido consultado','2025 · NCM exato · Comex Stat')}<p>${commerce}</p>${sourceLinks(historySources)}
    <div class="form-actions"><a class="btn" href="#comparador?code=${p.code}&date=${context.date}">Comparar destinos</a><a class="btn" href="#simulador?${new URLSearchParams(context)}">Simular operação</a><a class="btn" href="#historico?sh=${p.code.slice(0,4)}${partner&&partner!==BRAZIL?'&market='+partner:''}">Histórico comercial SH4</a></div></section></div>`;
  }
  if(!render(title('Consulta de produtos','Pesquise por descrição, categoria, NCM de oito dígitos ou prefixo do Sistema Harmonizado.')+
    `<section class="card">${head('Catálogo fiscal',fmt(catalog.length)+' códigos NCM · '+esc(meta.ncmDate))}
    <div class="field-grid"><label class="field">Produto ou código<input id="product-q" class="field-input" autocomplete="off" placeholder="Ex.: café ou 0901.11.10" value="${esc(query)}"></label>
    <label class="field">Categoria NCM<select id="chapter"><option value="">Todos os capítulos</option>${chapters().map(([c,d])=>opt(c,c+' · '+d,ch)).join('')}</select></label>
    <div class="field"><span>Base oficial</span><div class="spaced">${sourceLinks(['classif','classifHistory'])}</div></div></div>
    ${p?'<details id="catalog-box" class="push"><summary>Pesquisar outro produto</summary><div id="catalog-results"></div></details>':'<div id="catalog-results"></div>'}</section>
    ${routePanel}`,v))return;
  const input=document.querySelector('#product-q'), select=document.querySelector('#chapter'), results=document.querySelector('#catalog-results');
  function list(){
    const data=searchCatalog(input.value,select.value);
    const size=12, max=Math.max(1,Math.ceil(data.length/size));productPage=Math.min(productPage,max-1);
    const rows=data.slice(productPage*size,(productPage+1)*size);
    results.innerHTML=`<p class="tiny push" role="status">${fmt(data.length)} resultados${input.value?' · Sugestões do catálogo':''}</p>`+
      (rows.length?table(['NCM','Descrição e categoria'],rows.map(pp=>[`<a href="${tariffURL(pp.code,context.from,context.to,context.date)}">${ncmFormat(pp.code)}</a>`,
      `<a class="catalog-item" href="${tariffURL(pp.code,context.from,context.to,context.date)}">${esc(pp.desc)}<small>${esc(pp.parents.at(-1)||'')}</small></a>`])):notice('Nenhum código atende aos filtros.'))+
      (max>1?`<div class="pagination"><button type="button" class="btn" id="prev"${productPage===0?' disabled':''}>Anterior</button><span class="tiny">Página ${fmt(productPage+1)} de ${fmt(max)}</span><button type="button" class="btn" id="next"${productPage+1===max?' disabled':''}>Próxima</button></div>`:'');
    for(const [id,delta] of [['prev',-1],['next',1]])document.querySelector('#'+id)?.addEventListener('click',()=>{
      productPage+=delta;list();(document.querySelector('#'+id+':enabled')||document.querySelector('#catalog-results a'))?.focus();
    });
  }
  const search=()=>{productPage=0;const box=document.querySelector('#catalog-box');if(box)box.open=true;list();};
  input.addEventListener('input',search);select.addEventListener('change',search);
  list();
  document.querySelector('#route-form')?.addEventListener('submit',event=>{
    event.preventDefault(); const fields=new FormData(event.target);
    const target=tariffURL(p.code,fields.get('from'),fields.get('to'),fields.get('date'));
    if(target===location.hash)refresh(version=>products(version,params));
    else location.hash=target;
  });
}

function productPicker(p){
  return `<div class="field wide product-search"><label for="picker">Produto ou código fiscal</label>
  <input id="picker" class="field-input" placeholder="Digite nome, NCM ou SH" autocomplete="off" aria-expanded="false" aria-controls="picks" aria-describedby="pick-help" value="${p?esc(productLabel(p)):''}" required>
  <input type="hidden" name="code" value="${p?p.code:''}">
  <span id="pick-help" class="tiny">${p?'Selecionado: NCM '+ncmFormat(p.code):'Escolha uma sugestão do catálogo.'}</span><ul id="picks" class="search-results" hidden></ul></div>`;
}
function wirePicker(){
  const picker=document.querySelector('#picker'), choices=document.querySelector('#picks'), hidden=picker.form.elements.code;
  const hide=()=>{choices.hidden=true;picker.setAttribute('aria-expanded','false');};
  function choose(p){
    picker.value=productLabel(p);hidden.value=p.code;
    document.querySelector('#pick-help').textContent='Selecionado: NCM '+ncmFormat(p.code);
    picker.setCustomValidity('');hide();picker.focus();
  }
  picker.addEventListener('input',()=>{
    hidden.value=''; picker.setCustomValidity(''); document.querySelector('#pick-help').textContent='Escolha uma sugestão do catálogo.';
    const q=picker.value.trim();
    if(q.length<2){hide();return;}
    const results=searchCatalog(q).slice(0,10);
    choices.replaceChildren();
    for(const p of results){
      const li=document.createElement('li'), b=document.createElement('button');
      b.type='button'; b.textContent=productLabel(p);
      b.addEventListener('click',()=>choose(p));li.append(b);choices.append(li);
    }
    if(!results.length){const li=document.createElement('li');li.className='tiny';li.textContent='Sem resultados.';choices.append(li);}
    choices.hidden=false;picker.setAttribute('aria-expanded','true');
  });
  picker.addEventListener('keydown',e=>{
    if(e.key==='Escape')hide();
    if(!choices.hidden&&(e.key==='ArrowDown'||e.key==='Enter')){
      const target=choices.querySelector('button');
      if(target){e.preventDefault();e.key==='Enter'?target.click():target.focus();}
    }
  });
  choices.addEventListener('keydown',e=>{
    if(e.key==='Escape'){hide();picker.focus();}
    if(e.key==='ArrowDown'){e.preventDefault();e.target.closest('li')?.nextElementSibling?.querySelector('button')?.focus();}
    if(e.key==='ArrowUp'){e.preventDefault();(e.target.closest('li')?.previousElementSibling?.querySelector('button')||picker).focus();}
  });
  picker.closest('.product-search').addEventListener('focusout',e=>{if(!picker.closest('.product-search').contains(e.relatedTarget))hide();});
  return ()=>{if(hidden.value)return true;picker.setCustomValidity('Escolha um produto da lista de sugestões.');picker.reportValidity();return false;};
}
const compareDefault=['249','160','023','063'];
let compareResult=null;
async function compare(v,params){
  await nomenclature();
  const p=productByCode(params.get('code'))||productByCode('09011110');
  const from=validMarket(params.get('from'),BRAZIL), date=getDate(params);
  const selected=params.has('to')?[...new Set(params.getAll('to').filter(m=>m!==from&&(m===BRAZIL||meta.markets[m])))]:compareDefault.filter(m=>m!==from);
  if(!render(title('Comparador internacional','Compare pautas por mercadoria e destino. As referências podem ter datas diferentes e são indicadas na tabela.')+
    `<section class="card"><form id="compare-form"><div class="field-grid">${productPicker(p)}
    <label class="field">Origem<select name="from">${marketOptions(from,false,true)}</select></label>
    <label class="field">Data da operação<input type="date" name="date" value="${esc(date)}" required></label></div>
    <fieldset class="push"><legend class="small">Destinos para comparar</legend><div class="checklist">${[BRAZIL,...meta.rank].map(m=>`<label><input type="checkbox" name="to" value="${m}" ${selected.includes(m)?'checked':''} ${m===from?'disabled':''}> ${nation(m)}</label>`).join('')}</div></fieldset>
    <div class="form-actions"><button type="submit" class="btn primary">Comparar tarifas</button></div><p id="compare-error" class="small spaced" role="alert"></p></form></section>
    <section class="card result" id="comparison" aria-live="polite">${notice('Carregando pautas…')}</section>`,v))return;
  const validate=wirePicker(), form=document.querySelector('#compare-form');
  form.elements.from.addEventListener('change',()=>{
    for(const input of form.querySelectorAll('[name=to]')){
      input.disabled=input.value===form.elements.from.value;
      if(input.disabled)input.checked=false;
    }
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();if(!validate())return;
    const data=new FormData(form);
    const destinations=data.getAll('to');
    const error=document.querySelector('#compare-error');
    if(!destinations.length){error.textContent='Selecione ao menos um destino.';return;}
    error.textContent='';
    const target='#comparador?'+new URLSearchParams(data);
    if(target===location.hash)refresh(version=>compare(version,params));
    else location.hash=target;
  });
  try {
    const computed=await Promise.all(selected.map(async to=>{
      const context={code:p.code,from,to,date};
      return [to,tariff(context,await tariffData(to,from))];
    }));
    if(v!==routeVersion)return;
    compareResult=computed;
    const headers=['Destino','Direito ordinário','Preferencial','Adicional documentado','Outros tributos','Referência'];
    const data=computed.map(([id,item])=>[recordName(id),id===BRAZIL?item.appliedLabel:item.baseLabel,item.optionalLabel,item.additional===null?'Verificar':item.additional+'%',otherTaxes(id,p.code),item.reference||'Consulta oficial']);
    setCSV('comparacao',[['NCM','Data consultada','Origem',...headers],...data.map(row=>[p.code,date,recordName(from),...row])]);
    const chartData=compareResult.filter(([id,t])=>(id===BRAZIL?t.applied:t.base)!==null).map(([id,t])=>[recordName(id),id===BRAZIL?t.applied:t.base,tariffURL(p.code,from,id,date)]);
    document.querySelector('#comparison').innerHTML=head('Comparação tarifária',ncmFormat(p.code)+' · '+esc(p.desc)+' · '+brDate(date),csvBtn('comparacao'))+
      table(headers,data.map((r,index)=>[`<a href="${tariffURL(p.code,from,computed[index][0],date)}">${esc(r[0])}</a>`,...r.slice(1).map(esc)]))+
      `<div class="push"><h3>Direitos ordinários de referência</h3><p class="tiny">A comparação em barras usa percentuais ad valorem disponíveis. Cotas, adicionais, direitos específicos e tributos internos ficam fora deste gráfico.</p>${bars(chartData,false,pct)}</div>`+
      notice('Confira a linha nacional, a validade da referência para a data da operação e os demais encargos na ficha do destino.')+sourceLinks(computed.flatMap(([,t])=>t.sources));
  }catch(error){
    if(v===routeVersion)document.querySelector('#comparison').innerHTML=notice('Ocorreu um erro ao carregar uma pauta. Tente novamente.');
  }
}

const currencies=[['USD','USD · Dólar dos EUA'],['BRL','BRL · Real'],['EUR','EUR · Euro'],['CNY','CNY · Yuan']];
const currencyMoney=(n,currency)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency}).format(n);
function operationInputs(p,context){
  return `<form id="sim-form"><div class="field-grid">${productPicker(p)}
    <label class="field">País de origem<select name="from">${marketOptions(context.from,false,true)}</select></label>
    <label class="field">País de destino<select name="to">${marketOptions(context.to,false,true)}</select></label>
    <label class="field">Data da operação<input type="date" name="date" value="${esc(context.date)}" required></label>
    ${[['goods','Valor da mercadoria','10000'],['freight','Frete internacional','800'],['insurance','Seguro internacional','100']].map(([k,l,def])=>`<label class="field">${l}<input type="number" name="${k}" step="0.01" min="${k==='goods'?'0.01':'0'}" max="1000000000000" value="${def}" required></label>`).join('')}
    <label class="field">Peso líquido em kg<input type="number" name="weight" step="0.001" min="0" max="1000000000000" placeholder="Para imposto alemão sobre café torrado"></label>
    <label class="field">Moeda<select name="currency">${currencies.map(([val,label])=>opt(val,label,'USD')).join('')}</select></label>
    <label class="checkbox"><input type="checkbox" name="prefer"> Usar preferência quando documentada, assumindo origem comprovada</label>
    </div><div class="form-actions"><button type="submit" class="btn primary">${icon('calc',16)} Calcular estimativa</button></div></form>`;
}
async function simulator(v,params){
  await nomenclature();
  const p=productByCode(params.get('code'))||productByCode('09011110');
  const context={from:validMarket(params.get('from'),BRAZIL),to:validMarket(params.get('to'),'249'),date:getDate(params)};
  if(!render(title('Simulador de tributação internacional','Calcule as rubricas aduaneiras documentadas com a regra de valoração da jurisdição e a data da operação.')+
    `<section class="card">${head('Dados da operação','Os valores de entrada devem estar na mesma moeda.')}${operationInputs(p,context)}</section>
    <section class="card result" id="simulation" aria-live="polite">${head('Resultado da simulação')}${notice('Preencha o formulário. Para reproduzir o caso do café brasileiro durante o tarifaço, selecione 15/09/2025 e destino Estados Unidos.')}</section>`,v))return;
  const validate=wirePicker(), form=document.querySelector('#sim-form'), resultEl=document.querySelector('#simulation');
  let run=0;
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(!validate())return;
    const counter=++run, entries=new FormData(form);
    const code=entries.get('code'), from=entries.get('from'), to=entries.get('to'), date=entries.get('date'), cur=entries.get('currency');
    const selectedProduct=productByCode(code);
    delete exportsById.estimativa;
    resultEl.innerHTML=head('Resultado da simulação')+notice('Carregando a pauta aduaneira…');
    try{
      const facts=tariff({code,from,to,date},await tariffData(to,from));
      if(v!==routeVersion||counter!==run)return;
      const estimated=date>=selectedProduct.from?estimate(facts.calculation,{...Object.fromEntries(['goods','freight','insurance','weight'].map(k=>[k,Number(entries.get(k))])),currency:cur},entries.has('prefer')):null;
      const reference=nation(from)+' · '+nation(to)+' · '+brDate(date)+' · NCM '+ncmFormat(code);
      if(!estimated){
        resultEl.innerHTML=head('Estimativa indisponível para esta operação',reference)+
          notice(date<selectedProduct.from?'A data antecede a vigência do NCM no catálogo. Verifique o código histórico.':facts.calculation?.requirePreference&&!entries.has('prefer')?'A alíquota disponível corresponde ao ACE 18. Ative a preferência se a operação preencher as condições.':esc(facts.note))+
          `<p class="small"><b>Tarifa ordinária de referência</b> ${esc(facts.appliedLabel)} · ${esc(facts.reference||'Consulte a pauta oficial')}</p><a class="btn" href="${tariffURL(code,from,to,date)}">Consultar pauta e condições</a>${sourceLinks(facts.sources)}`;
        return;
      }
      const chargeRows=estimated.charges.map(row=>[row.label,row.specific?fmt(row.base,3)+' kg':currencyMoney(row.base,cur),row.specific?currencyMoney(row.rate,'EUR')+'/kg':rateLabel(row.rate),currencyMoney(row.amount,cur)]);
      const headers=['Rubrica','Base','Alíquota','Valor estimado'];
      setCSV('estimativa',[['NCM','Origem','Destino','Data','Moeda','Rubrica','Base','Unidade da base','Alíquota','Unidade da alíquota','Valor estimado'],...estimated.charges.map(row=>[code,recordName(from),recordName(to),date,cur,row.label,row.base,row.specific?'kg':cur,row.rate,row.specific?'EUR/kg':'%',row.amount])]);
      const baseNote=facts.calculation.base==='us'?'Estados Unidos: valor de transação no cenário simplificado, considerado sem frete e seguro internacionais destacados. Ajustes legais de valoração exigem exame próprio.'
        :facts.calculation.base==='eu'?'União Europeia: valor de transação acrescido dos custos pressupostos até a entrada no território aduaneiro da UE.'
        :facts.calculation.base==='cn'?'China: aproximação do valor CIF para o direito de importação, conforme o cenário de referência.'
        :facts.calculation.base==='ar'?'Argentina: referência preferencial do ACE 18 para café com origem comprovada, com valor aduaneiro simplificado. Verifique os tributos internos da operação.'
        :'Brasil: valor da mercadoria acrescido de frete e seguro até o local de entrada, no cenário ad valorem simplificado.';
      resultEl.innerHTML=head('Estimativa aduaneira parcial',reference,csvBtn('estimativa'))+
        table(headers,[...chargeRows,['<strong>Subtotal das rubricas calculadas</strong>','','','<strong>'+currencyMoney(estimated.subtotal,cur)+'</strong>']],['','num','num','num'])+
        notice(baseNote+' O resultado conserva a moeda informada, sem conversão cambial.')+
        (estimated.missingWeight?notice('Informe peso líquido e use EUR para incluir o imposto alemão sobre café torrado e calcular a base do IVA.'):'' )+
        `<p class="small">${facts.calculation.germanCoffee?'O exemplo presume desembaraço na Alemanha e custos ao primeiro destino já incluídos.':'Rubricas que exigem conferência. '+esc(otherTaxes(to,code))} Defesa comercial, despesas e condições de regimes especiais dependem da operação.</p>`+
        (entries.has('prefer')&&facts.calculation.preferential===null?notice('Nenhuma preferência foi usada neste cálculo. A verificação do regime preferencial continua na pauta oficial.'):'')+
        sourceLinks(facts.sources);
    }catch(error){if(v===routeVersion&&counter===run)resultEl.innerHTML=notice('Não foi possível abrir a base tarifária. Tente novamente.');}
  });
}

async function conflicts(v){
  const coffee=await load('coffee');
  if(!render(title('Tarifaços e conflitos comerciais','Brasil–Estados Unidos · Atos entre abril de 2025 e novembro de 2026. Corte da pesquisa em 01/12/2026.')+
    `<div class="page-grid equal"><section class="card article">${head('Aeronaves e açúcar','25/11/2026 · Consulta pública do USTR')}
    <p>O USTR propôs retirar a exceção de aeronaves acabadas brasileiras e aplicar 10% adicionais. Para certos açúcares fora de cota, a proposta prevê substituir os 25% por US$ 0,44/kg (açúcar bruto de cana) ou US$ 0,60/kg (açúcar bruto de beterraba e refinado), nas condições do aviso. O procedimento ainda estava em consulta no corte da pesquisa.</p>${sourceLinks(['usProposal','sugar','answer'])}</section>
    <section class="card article">${head('Panorama das medidas em 2026','Estimativa de cobertura do MDIC sobre exportações de 2024')}
    ${bars([['Sem adicionais setoriais ou 301',52.7],['Seção 232',24.2],['Seções 301 combinadas',16.5],['Seção 301 · trabalho forçado',4.7],['Seção 301 · Brasil',1.9]],true,pct)}
    <p class="tiny push">As barras medem participação na pauta de referência. O MDIC estimou que as novas medidas da Seção 301 alcançariam 23,1% desse valor-base.</p>${sourceLinks(['m301'])}</section></div>
    <div class="timeline-wrap"><section class="card">${head('Linha do tempo','Anúncio, vigência, exclusões e propostas')}
    <ol class="timeline">${timeline.map(([date,type,heading,detail,ids])=>`<li><span class="tag gold">${brDate(date)} · ${esc(type)}</span><h3>${esc(heading)}</h3><p>${esc(detail)}</p>${sourceLinks(ids)}</li>`).join('')}</ol></section>
    <div class="stack"><section class="card" id="conflict-data">${head('Evolução das exportações aos EUA','Jan/2024 – out/2026 · Comex Stat')}
      <div class="controls results-controls"><select id="us-selection" aria-label="Produto na análise dos Estados Unidos">
      <option value="09011110">Café verde em grão · NCM 0901.11.10</option><option value="all">Total exportado aos EUA</option></select>
      <select id="us-unit" aria-label="Unidade"><option value="usd">US$ FOB</option><option value="kg">kg líquido</option></select>${csvBtn('eua-efeitos')}</div>
      <div id="us-graph"></div>${sourceLinks(historySources)}</section>
    <section class="card article">${head('O que os dados permitem afirmar')}<p>As exportações brasileiras aos EUA diminuíram de aproximadamente US$ 40,4 bilhões em 2024 para US$ 37,7 bilhões em 2025. No primeiro semestre de 2026, o MDIC registrou US$ 17,4 bilhões, cerca de 13% abaixo do mesmo semestre de 2025.</p><p>Os gráficos comparam embarques registrados. Preço internacional, câmbio, oferta, estoques, logística e antecipação de embarques também podem influenciar as diferenças. Isolar o efeito das tarifas requer um contrafactual e controles adicionais.</p>${sourceLinks(['m301','raw'])}</section>
    <section class="card article">${head('Seções 122, 232, 301 e OMC')}<p>A Seção 122 fundamentou uma medida temporária de balanço de pagamentos. A Seção 232 sustenta medidas setoriais de segurança nacional. A Seção 301 permite ações em resposta a práticas estrangeiras consideradas lesivas aos interesses comerciais dos EUA. A base jurídica de 2025 era a IEEPA e foi afastada pela Suprema Corte.</p><p>No sistema da OMC, o Brasil questionou discriminação, compromissos tarifários e a adoção unilateral de medidas. O pedido de consultas documenta a posição brasileira. A ficha da DS640 registra a controvérsia na fase de consultas.</p>${sourceLinks(['ds640','gattOMC','supreme','usEnd','m301'])}</section>
    <section class="card article">${head('Caso de estudo · café brasileiro')}<p>Para café verde em grão, o HTS traz tarifa ordinária zero. Na janela de 06/08 a 12/11/2025, as duas medidas de 2025 juntas chegaram a 50% adicionais para as entradas abrangidas. As exclusões aplicáveis retroagiram a 13/11/2025.</p>
    ${bars([['05/04–05/08/2025',10],['06/08–12/11/2025',50],['Desde 13/11/2025 · após as exclusões IEEPA',0]],true,pct)}
    <div class="form-actions"><a class="btn" href="#simulador?code=09011110&to=249&date=2025-09-15">Simular setembro de 2025</a><a class="btn" href="#comparador?code=09011110">Comparar café</a></div>${sourceLinks(['usBrazil','usAgri','usRemove','hts','htsArchive'])}</section>
    </div></div>`,v))return;
  function plot(){
    const key=document.querySelector('#us-selection').value, unit=document.querySelector('#us-unit').value;
    const monthlyData=key==='all'?trade['249']:coffee[key];
    const first='2024-01',last='2026-10';
    const rows=Object.entries(monthlyData).filter(([p])=>p>=first&&p<=last).sort((a,b)=>a[0].localeCompare(b[0]));
    const metric=unit==='kg'?2:0, stamp=y=>String(y);
    const values=Array.from({length:12},(_,i)=>{
      const month=String(i+1).padStart(2,'0');
      return ['2025-'+month,...[2024,2025,2026].map(y=>y===2026&&i>=10?null:monthlyData[stamp(y)+'-'+month]?.[metric]||0)];
    });
    setCSV('eua-efeitos',[['Recorte','Período','Exportações US$ FOB','Exportações kg líquido'],...rows.map(([p,n])=>[key,p,n[0],n[2]])]);
    const once=(y,range)=>[...range].reduce((a,m)=>a+(monthlyData[y+'-'+String(m).padStart(2,'0')]?.[metric]||0),0);
    const early25=once(2025,[8,9,10]), early24=once(2024,[8,9,10]), yoy=early24?(early25-early24)/early24*100:null;
    const unitLabel=unit==='kg'?'kg líquidos':'US$ FOB';
    document.querySelector('#us-graph').innerHTML=lineChart(values,[['2024',1],['2025',2],['2026',3]],unitLabel,compact,true)+
      `<p class="small push"><strong>Ago–out/2025:</strong> ${compact(early25)} ${unitLabel} · ${yoy===null?'sem comparação':(yoy>=0?'+':'')+fmt(yoy,1)+'% vs. ago–out/2024'}.</p>`+
      '<p class="tiny">Série sobreposta por mês. Agosto de 2025 inclui dias anteriores à cobrança do adicional de 40%.</p>';
    enableTips(document.querySelector('#us-graph'));
  }
  document.querySelector('#us-selection').addEventListener('change',plot);
  document.querySelector('#us-unit').addEventListener('change',plot);
  plot();
}
function legal(v){
  render(title('Fundamentação jurídica','Direito Tributário II · Direito Tributário Internacional aplicado ao comércio de bens.')+
    `<section class="card article"><h2>Da classificação ao tributo</h2><p>Identifique o produto, o território aduaneiro de destino e a data. Consulte a linha nacional, as regras de origem, a tarifa ordinária, a preferência e as medidas comerciais. Em seguida, verifique os tributos internos incidentes na importação.</p>
    <div class="content-list">${lessons.map(([h,t,e,s],i)=>`<details ${i===0?'open':''}><summary>${esc(h)}</summary><p>${esc(t)}</p><p><b>Exemplo</b> ${esc(e)}</p><div class="push">${sourceLinks(s)}</div></details>`).join('')}</div></section>`,v);
}
function methodology(v){
  const groups=[
    ['Comércio e nomenclatura',['raw','api','comex','classif','classifHistory']],
    ['Tarifas e defesa comercial',['tec','tipi','defense','hts','htsArchive','eu','euTax','euSheet','euSheetBR','deCoffee','deVatBase','deVatRate','deVatList','cn','cnCoffee','ttd','wtp','ace18','agree']],
    ['Atos e controvérsia Brasil–EUA',['usRec','usBrazil','usAgri','usRemove','usEnd','supreme','us122','ustr301','m301','usProposal','sugar','answer','ds640','reciprocity','sovereign']],
    ['Normas brasileiras e multilaterais',['cf','ctn','ra','dec37','ie','gatt','gattOMC','ad','pis','icms','reforma','decreu']],
    ['Cartografia e bandeiras',['map','flags']]
  ];
  render(title('Fontes e metodologia','Origem dos dados, datas de referência e limites das consultas locais.')+
    `<div class="page-grid equal"><section class="card article">${head('Comércio exterior brasileiro')}
    <p>Os arquivos locais contêm agregações da API oficial do Comex Stat. O ranking soma importação e exportação FOB entre janeiro e dezembro de 2025, por país ou território informado ao MDIC. Use os CSVs para obter valores inteiros e volumes líquidos.</p>
    <p>A série agregada é mensal de janeiro de 2016 a outubro de 2026. São 15 parceiros com detalhe histórico anual por posição SH4 e detalhe por NCM em 2025. A posição SH4 de 2025 é derivada dos NCMs da mesma extração comercial. Nos demais anos, a posição vem do Comex Stat. Mudanças de nomenclatura podem afetar a comparação.</p>
    <p>O indicador da OMC é a média simples NMF aplicada em 2025. Alemanha, Espanha, Itália, França e Países Baixos usam a média da UE.</p>
    ${sourceLinks(['raw','api','wtp'])}</section>
    <section class="card article">${head('Classificação, tarifas e simulador')}
    <p>O catálogo usa o Classif em 01/12/2026. A correspondência além do sexto dígito exige escolher a linha nacional pela descrição. O Brasil usa os anexos Gecex publicados na planilha de 25/11/2026 e exibe as linhas da TIPI atualizada até novembro. A UE usa a oferta de junho de 2026 para exportações brasileiras. Os EUA usam uma cópia da coluna General e recortes documentados do café.</p>
    <p>As referências chinesas de café são de 2025. Para os demais destinos, os perfis direcionam à pauta oficial e aos acordos. A base não cruza automaticamente todos os atos de defesa comercial, direitos específicos, cotas ou tributos internos. A calculadora estima somente as rubricas elegíveis no recorte consultado e exibe os dados pendentes.</p>
    <p>As bases locais funcionam durante a apresentação sem acesso à internet. Os links de verificação abrem as publicações originais quando há conexão.</p></section></div>
    <div class="terms-grid">${groups.map(([heading,ids])=>`<section class="card">${head(heading)}${sourceLinks(ids)}</section>`).join('')}</div>`,v);
}

const bootstrap=init();
const pages={
  inicio:dashboard,parceiros:partners,pais:country,produtos:products,comparador:compare,
  historico:history,tarifacos:conflicts,simulador:simulator,direito:legal,fontes:methodology
};
function refresh(work,focusId){
  const v=++routeVersion;
  main.setAttribute('aria-busy','true');
  Promise.resolve().then(()=>work(v)).then(()=>{
    if(v===routeVersion && focusId)document.getElementById(focusId)?.focus({preventScroll:true});
  }).catch(err=>showError(v,err));
}
function showError(v,err){
  if(v!==routeVersion)return;
  console.error(err);
  render(title('Dados indisponíveis','A página precisou de um arquivo que não pôde ser carregado.')+
    notice('Verifique se a pasta data está ao lado do index.html na publicação ou na cópia local e tente recarregar.')+
    '<button type="button" class="btn" id="retry">Recarregar</button>',v);
  document.querySelector('#retry').addEventListener('click',()=>location.reload());
}
async function go(){
  const [path,query='']=(location.hash.slice(1)||'inicio').split('?');
  if(path==='conteudo')return;
  const [route,id]=path.split('/');
  const effective=Object.hasOwn(pages,route)?route:'inicio';
  const v=++routeVersion;
  main.setAttribute('aria-busy','true'); exportsById={};
  const current=effective==='pais'?'parceiros':effective;
  document.querySelector('#breadcrumb').textContent=sectionNames[current];
  for(const a of document.querySelectorAll('[data-route]')){
    if(a.dataset.route===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  document.title=sectionNames[current]+' · TAXBORDER';
  setMenu(false);window.scrollTo(0,0);
  const params=new URLSearchParams(query);
  try{
    await bootstrap;
    if(v!==routeVersion)return;
    if(effective==='historico'){
      hist.market=params.get('market')==='world'?'world':validMarket(params.get('market'),'world');
      if(hist.market===BRAZIL)hist.market='world';
      hist.heading=/^\d{4}$/.test(params.get('sh')||'')?params.get('sh'):'';
    }
    if(effective==='produtos')productPage=0;
    await pages[effective](v,effective==='pais'?id:params);
    if(v===routeVersion)main.focus({preventScroll:true});
  }catch(error){showError(v,error);}
}
window.addEventListener('hashchange',go);
go();
