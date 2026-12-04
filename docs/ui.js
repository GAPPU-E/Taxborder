export const glyphs = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a16 16 0 0 1 0 18 16 16 0 0 1 0-18Z"/>',
  package:'<path d="m12 3 9 5v8l-9 5-9-5V8l9-5Zm-9 5 9 5 9-5m-9 5v8M7.5 5.5l9 5"/>',
  bars:'<path d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6m4 6V4"/>',
  history:'<path d="M3 12a9 9 0 1 1 2.5 6.2M3 12V5m0 7h7m2-5v5l3 2"/>',
  bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  calc:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8m-8 5h1m6 0h1m-8 4h1m6 0h1"/>',
  book:'<path d="M12 7c-2-3-7-4-9-3v14c3-1 6 0 9 3 3-3 6-4 9-3V4c-2-1-7 0-9 3Zm0 0v14"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v7c0 4 16 4 16 0v-7"/>',
  school:'<path d="m2 8 10-5 10 5-10 5L2 8Zm4 2v6c4 3 8 3 12 0v-6m4-2v7"/>',
  search:'<circle cx="10.8" cy="10.8" r="5.8"/><path d="m15 15 5 5"/>',
  moon:'<path d="M21 13a9 9 0 0 1-10-10 9 9 0 1 0 10 10Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  out:'<path d="M5 19 19 5M8 5h11v11"/>',
  in:'<path d="M19 5 5 19M5 8v11h11"/>',
  scale:'<path d="M12 3v17M7 21h10M3 7h18M6 7l-3 8h6L6 7Zm12 0-3 8h6l-3-8Z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  arrow:'<path d="m9 6 6 6-6 6"/>',
  pin:'<path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  trend:'<path d="m3 16 6-6 4 4 8-8m-6 0h6v6"/>'
};
export const icon = (name, size=17) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]||''}</svg>`;
export const esc = (value='') => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const norm = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const fmt = (n, decimals=0) => new Intl.NumberFormat('pt-BR',{maximumFractionDigits:decimals,minimumFractionDigits:decimals}).format(n);
export const pct = n => fmt(n, Number.isInteger(n)?0:(Number.isInteger(n*10)?1:2))+'%';
export const money = n => 'US$ '+fmt(n);
export const compact = (n, currency=false) => {
  const abs=Math.abs(n);
  const [factor,unit]=abs>=1e9?[1e9,' bi']:abs>=1e6?[1e6,' mi']:abs>=1e3?[1e3,' mil']:[1,''];
  return (currency?'US$ ':'')+fmt(n/factor,factor===1?0:2)+unit;
};
export const brDate = date => date.split('-').reverse().join('/');
export const ncmFormat = code => code.length===8?code.replace(/^(\d{4})(\d{2})(\d{2})$/,'$1.$2.$3'):code;
export const flag = iso => /^[A-Z]{2}$/.test(iso||'')?`<img class="flag" width="18" height="13" src="data/flag-${iso.toLowerCase()}.png" alt="">`:'';
export const opt = (val,label,sel) => `<option value="${esc(val)}"${val===sel?' selected':''}>${esc(label)}</option>`;
export const title = (label,desc) => `<header class="page-title"><h1>${label}</h1><p>${desc}</p></header>`;
export const notice = text => `<div class="notice">${text}</div>`;
export const head = (title,desc='',action='') => `<div class="card-head"><div><h2>${title}</h2>${desc?`<p class="tiny">${desc}</p>`:''}</div>${action}</div>`;
export const csvBtn = (id,label='Exportar CSV') => `<button type="button" class="btn" data-csv="${esc(id)}">${icon('download',15)} ${label}</button>`;
export const table = (heads,rows,types=[]) => `<div class="scroll-table"><table class="data-table"><thead><tr>${heads.map((x,i)=>`<th scope="col" class="${types[i]||''}">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td class="${types[i]||''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const link = (url,text) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
const colors=['var(--export)','var(--import)','var(--comparison)'];
const months=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
export const periodLabel = str => str.includes('-')?months[Number(str.slice(5))-1]+' '+str.slice(0,4):str;
export function lineChart(rows, series, unit='US$ FOB', display=compact, monthOnly=false) {
  if(!rows.length) return notice('Sem observações neste recorte.');
  const w=660, h=243, x0=72, y0=12, pw=568, ph=186;
  const nums=rows.flatMap(r=>series.map(s=>r[s[1]]).filter(Number.isFinite));
  if(!nums.length) return notice('Sem observações neste recorte.');
  const max=Math.max(1,...nums), min=Math.min(0,...nums);
  const rough=(max-min)/4, power=10**Math.floor(Math.log10(rough));
  const step=([1,2,2.5,5,10].find(v=>v>=rough/power)||10)*power;
  const lo=Math.floor(min/step)*step, hi=Math.max(step,Math.ceil(max/step)*step);
  const x=i=>x0+(rows.length===1?pw/2:pw*i/(rows.length-1));
  const y=v=>y0+(hi-v)*ph/(hi-lo);
  const ticks=Array.from({length:Math.round((hi-lo)/step)+1},(_,i)=>lo+step*i);
  const grid=ticks.map(v=>`<path class="chart-grid" d="M${x0} ${y(v)}h${pw}"/><text class="axis" x="${x0-10}" y="${y(v)+4}" text-anchor="end">${esc(display(v))}</text>`).join('');
  const every=Math.max(1,Math.ceil(rows.length/8));
  const labels=rows.map((r,i)=>{
    if(i%every!==0 && i!==rows.length-1) return '';
    if(i===rows.length-1 && i%every<every/2 && i%every!==0) return '';
    const text=r[0].includes('-')?months[Number(r[0].slice(5))-1]:r[0];
    return `<text class="axis" x="${x(i)}" y="${y0+ph+23}" text-anchor="middle">${esc(text)}</text>`;
  }).join('');
  const pointPeriod=p=>monthOnly?months[Number(p.slice(5))-1]:periodLabel(p);
  const styles=series.map((s,k)=>{
    let connected=false;
    const path=rows.map((r,i)=>{
      if(!Number.isFinite(r[s[1]])){connected=false;return '';}
      const point=(connected?'L':'M')+x(i)+' '+y(r[s[1]]);
      connected=true;return point;
    }).join(' ');
    return `<path class="plot-line" data-series="${k}" stroke="${colors[k]}" d="${path}"/>`+
      rows.map((r,i)=>Number.isFinite(r[s[1]])?`<circle class="dot tip-shape" tabindex="0" aria-label="${esc(pointPeriod(r[0])+' · '+s[0]+' · '+display(r[s[1]])+' '+unit)}" data-tip="${esc(pointPeriod(r[0])+' · '+s[0]+' · '+display(r[s[1]])+' '+unit)}" cx="${x(i)}" cy="${y(r[s[1]])}" r="${rows.length>28?3:4}" fill="${colors[k]}"/>`:'').join('');
  }).join('');
  return `<div class="chart"><svg viewBox="0 0 ${w} ${h}" role="group" aria-label="Gráfico de linhas em ${esc(unit)}">${grid}${labels}${styles}</svg><div class="hover-tip" hidden></div></div><div class="legend">${series.map((s,i)=>`<span><i data-series="${i}" style="color:${colors[i]}"></i>${esc(s[0])}</span>`).join('')}</div>`;
}
export function bars(rows,warm=false,display=money) {
  if(!rows.length) return notice('Sem resultados neste recorte.');
  const max=Math.max(1,...rows.map(r=>r[1]));
  return `<div class="bar-list">${rows.map(([label,value,url])=>`<div class="bar-row"><div><span>${url?`<a href="${esc(url)}">${esc(label)}</a>`:esc(label)}</span><strong class="mono">${esc(display(value))}</strong></div><div class="bar-bg" aria-hidden="true"><i class="${warm?'warm':''}" style="width:${Math.max(0,Math.min(100,value/max*100))}%"></i></div></div>`).join('')}</div>`;
}
export function download(name,rows) {
  const data=rows.map(row=>row.map(item=>{
    let value=item==null?'':String(item);
    if(typeof item==='string' && /^\s*[=+@-]/.test(value)) value="'"+value;
    return '"'+value.replaceAll('"','""')+'"';
  }).join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a'); a.href=url; a.download=name+'.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function enableTips(root) {
  for(const spot of root.querySelectorAll('[data-tip]')){
    const container=spot.closest('.chart,.map-wrap'), tip=container?.querySelector('.hover-tip');
    if(!tip)continue;
    const show=()=>{
      tip.textContent=spot.dataset.tip;
      tip.hidden=false;
      const box=container.getBoundingClientRect(), point=spot.getBoundingClientRect();
      tip.style.left=Math.max(1,Math.min(box.width-tip.offsetWidth-2,(point.left+point.right)/2-box.left-tip.offsetWidth/2))+'px';
      tip.style.top=Math.max(0,point.top-box.top-tip.offsetHeight-8)+'px';
    };
    const hide=()=>{tip.hidden=true;};
    spot.addEventListener('pointerenter',show);spot.addEventListener('pointerleave',hide);
    spot.addEventListener('focus',show);spot.addEventListener('blur',hide);
  }
}
