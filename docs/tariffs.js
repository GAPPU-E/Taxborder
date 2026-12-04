export const EU = ['023','245','386','573','275'];
export const BRAZIL = '076';
export const REVIEW = '2026-12-01';
const BR_START = '2026-11-25';
const juneStart = '2026-06-01', juneEnd = '2026-06-30';
const coffee = ['090111','090112','090121','090122'];
const chinaCoffee = {'090111':8,'090121':15,'090122':15,'210111':12};

export function dateIn(date,from,to=REVIEW) {
  return date>=from && date<=to;
}
export function percent(text) {
  if(typeof text==='number')return Number.isFinite(text)?text:null;
  const clean=String(text).trim();
  if(/^free$/i.test(clean))return 0;
  return /^\d+(?:[,.]\d+)?\s*%$/.test(clean)?Number(clean.replace('%','').replace(',','.')):null;
}
const unified = (values) => {
  if(!values.length)return null;
  const first=percent(values[0]);
  return values.every(x=>percent(x)===first)?first:null;
};
const common = values => [...new Set(values.filter(Boolean))].join(' / ');
const dates = {
  br:'Planilha de 25/11/2026',
  eu:'Tabela do Siscomex de junho de 2026',
  us:'Instantâneo HTS consultado em 01/12/2026',
  cn:'AgroInsight / MOFCOM, 2025'
};

export function coffeeAdditional(code, date) {
  if(!coffee.includes(code))return null;
  if(dateIn(date,'2025-04-05','2025-08-05'))return {rate:10,items:[['Tarifa recíproca · EO 14257',10]],sources:['usRec']};
  if(dateIn(date,'2025-08-06','2025-11-12'))return {rate:50,items:[['Tarifa recíproca · EO 14257',10],['Adicional específico · EO 14323',40]],sources:['usRec','usBrazil']};
  if(dateIn(date,'2025-11-13','2026-02-23'))return {rate:0,items:[],sources:['usAgri','usRemove','usEnd']};
  if(dateIn(date,'2026-07-24'))return {rate:0,items:[],sources:['m301','usProposal']};
  return null;
}

export function tariff({code, from, to, date}, data) {
  const hs = code.slice(0,6);
  const result = {base:null,baseLabel:'Sem dado local',applied:null,appliedLabel:'Sem dado local',
    optional:null, optionalLabel:'Não verificada', offer:null, additional:null, special:[], lines:[], note:'', sources:[], reference:'', calculation:null};
  if(from===to){result.note='Escolha dois países diferentes.';return result;}
  if(date>REVIEW){result.note='A data é posterior ao corte da pesquisa. Consulte a autoridade aduaneira.';return result;}
  if(to===BRAZIL){
    const [tec,tb,exceptions]=data.br?.[code]||[null,null,[]];
    const profile=EU.includes(from);
    result.reference=dates.br;
    result.sources=['tec','tipi','ra','defense','classifHistory',...(profile?['euSheetBR','aeu']:['agree'])];
    result.baseLabel=tec?rateLabel(tec[0]):'Sem linha correspondente no Anexo I';
    result.base=tec && typeof tec[0]==='number'?tec[0]:null;
    result.appliedLabel=tb?rateLabel(tb[0])+' · Anexo II':tec?rateLabel(tec[0])+' · Anexo I':'Sem dado local';
    result.applied=typeof (tb||tec)?.[0]==='number'?(tb||tec)[0]:null;
    result.special=exceptions;
    result.internal=data.tipi?.[code]||[];
    const historical=!dateIn(date,BR_START);
    const generic = !historical && exceptions.length===1 && exceptions[0][0]==='Anexo V' &&
        ['-',''].includes(String(exceptions[0][1]??'')) && typeof exceptions[0][2]==='number' &&
        ['-',''].includes(String(exceptions[0][4]??'')) &&
        /^\d{4}-\d{2}-\d{2}$/.test(exceptions[0][6]||'') &&
        (exceptions[0][7]==='-'||/^\d{4}-\d{2}-\d{2}$/.test(exceptions[0][7]||'')) &&
        date>=exceptions[0][6] && (exceptions[0][7]==='-' || date<=exceptions[0][7]);
    if(generic){
      result.applied=exceptions[0][2];
      result.appliedLabel=rateLabel(result.applied)+' · LETEC';
    }
    if(profile && date>='2026-05-01'){
      result.offer=data.eubr?.[code]||null;
      result.optionalLabel=result.offer?.length?'Consulte os cronogramas abaixo e comprove a origem':'Verifique origem, cronograma e contingente no ITA';
      if(result.offer?.length===1 && result.offer[0][0]===0 && !result.offer[0][1]){
        result.optional=0;result.optionalLabel='0% · cronograma imediato, sujeito à origem preferencial';
      }
    } else if(from==='063' && coffee.includes(hs) && dateIn(date,'2025-07-14')){
      result.optional=0;result.optionalLabel='0% · ACE 18, sujeito à origem e regime';
      result.sources.push('ace18');
    } else if(['063','158','493','361'].includes(from)) {
      result.optionalLabel='Consulte o acordo e a comprovação de origem';
    }
    result.note=historical?'O quadro brasileiro é uma referência de novembro de 2026. A vigência na data selecionada exige consulta ao histórico.'
      :exceptions.length && !generic?'Há anexos especiais para este NCM. Examine vigência, Ex, quantidade, origem e condições antes de aplicar a alíquota.'
      :'O quadro apresenta o II de referência. IPI, contribuições da importação, ICMS, transição de IBS/CBS, defesa comercial e outros encargos requerem os dados da operação.';
    if(!historical && result.applied!==null && (!exceptions.length||generic)){
      result.calculation={base:'br', charges:[['Imposto de Importação (II)',result.applied]], preferential:result.optional};
    }
    return result;
  }
  if(EU.includes(to)){
    result.lines=data.eu?.[hs]||[];
    result.reference=dates.eu;
    result.sources=['euSheet','eu','aeu','eurVat'];
    const snapshot=dateIn(date,juneStart,juneEnd);
    const validCoffee=coffee.includes(hs)&&dateIn(date,'2026-05-01');
    result.base=unified(result.lines.map(r=>r[3]));
    result.baseLabel=common(result.lines.map(r=>r[3]))||'Sem linha NC encontrada';
    result.appliedLabel=result.baseLabel;
    result.applied=result.base;
    if(from===BRAZIL){
      result.optional=unified(result.lines.map(r=>r[5]));
      result.optionalLabel=common(result.lines.map(r=>r[5]))||'Sem linha na oferta disponível';
      if(date<'2026-05-01'){result.optional=null;result.optionalLabel='ITA ainda fora de aplicação';}
    }
    result.note=snapshot?'Tarifas da planilha de junho. Confira a linha NC/TARIC, a prova de origem, a eventual cota e o IVA do Estado-Membro.'
      :validCoffee?'Para o café nas subposições selecionadas, o quadro registra o primeiro ano de desgravação do ITA. Consulte o TARIC para medidas adicionais e o IVA do destino.'
      :'A planilha retrata junho de 2026. Verifique a tarifa, a preferência e as medidas em vigor na data solicitada pelo TARIC.';
    if((snapshot||validCoffee) && result.lines.length===1 && result.base!==null && /^\d+$/.test(result.lines[0][2]) &&
      !result.lines[0][6] && from===BRAZIL){
      result.calculation={base:'eu',charges:[['Direito aduaneiro · NMF',result.base]],preferential:result.optional};
      if(to==='023' && coffee.includes(hs)){
        result.calculation.germanCoffee={excise:['090121','090122'].includes(hs)?2.19:0,vat:7};
        result.sources.push('deCoffee','deVatBase','deVatRate','deVatList');
      }
    }
    return result;
  }
  if(to==='249'){
    result.lines=data.us?.[hs]||[];
    result.reference=dates.us;
    result.sources=['hts','htsArchive','cbp','m301'];
    result.base=unified(result.lines.map(r=>r[2]));
    result.baseLabel=common(result.lines.map(r=>/^free$/i.test(r[2])?'0% · Livre':r[2]))||'Sem linha HTS encontrada';
    result.appliedLabel=result.baseLabel;
    result.applied=result.base;
    const a=from===BRAZIL?coffeeAdditional(hs,date):null;
    result.additional=a?.rate??null;
    const referenceForDate=date===REVIEW||Boolean(a);
    result.note=referenceForDate?'A coluna General reúne direitos ordinários. Medidas de capítulos especiais, taxas de processamento e outros encargos dependem da operação.'
      :'A coluna General é a referência da coleta de dezembro de 2026. Para a data selecionada, compare a revisão histórica do HTS e os atos de sobretaxa.';
    if(a){
      result.sources=[...result.sources,...a.sources];
      result.note+=' O recorte do café presume entrada para consumo fora das regras excepcionais de trânsito e demais regimes.';
      if(result.base!==null && result.lines.length===1){
        result.calculation={base:'us',charges:[['Direito ordinário · General HTS',result.base],...a.items],preferential:null};
      }
    }
    return result;
  }
  if(to==='160'){
    result.sources=['cn','cnCoffee','ttd'];
    if(from===BRAZIL && Object.hasOwn(chinaCoffee,hs)){
      result.reference=dates.cn;
      result.base=chinaCoffee[hs];
      result.baseLabel=rateLabel(result.base)+' · NMF 2025';
      result.appliedLabel=result.baseLabel;
      result.applied=result.base;
      const referenceForDate=dateIn(date,'2025-01-01','2025-12-31');
      result.note=referenceForDate?'O adido agrícola descreve a pauta de 2025. Consulte a linha chinesa e o IVA de importação aplicável ao produto.':'O dado disponível retrata 2025. Confirme o código chinês e a tarifa da data selecionada antes de usar essa referência.';
      if(referenceForDate)result.calculation={base:'cn',charges:[['Direito de importação · NMF',result.base]],preferential:null};
    } else result.note='A alíquota da linha nacional não está integrada. Consulte a pauta chinesa e o Portal Tarifário da OMC.';
    return result;
  }
  if(to==='063' && from===BRAZIL && coffee.includes(hs) && dateIn(date,'2025-07-14')){
    result.optional=0;
    result.optionalLabel='0% · ACE 18, sujeito à origem e regime';
    result.reference='Siscomex · ACE 18';
    result.note='A preferência intrazona presume café originário com prova de origem e fora de zonas francas e áreas aduaneiras especiais. Confira a pauta ordinária e os tributos internos com a aduana argentina.';
    result.sources=['ace18','arg','ttd'];
    result.calculation={base:'ar',charges:[['Direito aduaneiro · ACE 18',0]],preferential:0,requirePreference:true};
    return result;
  }
  result.note='A pauta linha a linha deste país não está integrada. Consulte o código nacional, a tarifa aplicável, preferências e tributos nas fontes indicadas.';
  result.sources=['ttd','agree'];
  return result;
}
export function rateLabel(value) {
  return typeof value==='number'?value.toLocaleString('pt-BR')+'%':String(value??'Sem dado local');
}

export function estimate(rule, amounts, prefer) {
  if(!rule || (rule.requirePreference && !prefer))return null;
  const {goods,freight,insurance,weight,currency}=amounts;
  if(![goods,freight,insurance].every(v=>Number.isFinite(v)&&v>=0)||goods<=0)return null;
  const base=rule.base==='us'?goods:goods+freight+insurance;
  if(!Number.isFinite(base))return null;
  const round=n=>Math.round((n+Number.EPSILON)*100)/100;
  const charges=rule.charges.map(([label,rate],i)=>{
    if(prefer && i===0 && rule.preferential!==null){
      rate=rule.preferential;
      label=rule.requirePreference?label:'Direito aduaneiro · tarifa preferencial';
    }
    return {label,base,rate,amount:round(base*rate/100)};
  });
  const dep=rule.germanCoffee;
  const missingWeight=dep?.excise>0 && (currency!=='EUR'||!Number.isFinite(weight)||weight<=0);
  if(dep && !missingWeight){
    if(dep.excise>0) charges.push({label:'Imposto alemão sobre café torrado',base:weight,rate:dep.excise,amount:round(weight*dep.excise),specific:true});
    const vatBase=base+charges.reduce((a,r)=>a+r.amount,0);
    charges.push({label:'IVA alemão de importação',base:vatBase,rate:dep.vat,amount:round(vatBase*dep.vat/100)});
  }
  return {base,charges,subtotal:round(charges.reduce((a,r)=>a+r.amount,0)),missingWeight};
}
