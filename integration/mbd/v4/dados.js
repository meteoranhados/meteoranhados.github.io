/* Meteo Beira Douro 4.3.1 · funções puras partilhadas pelas duas línguas. */
(function(host){
'use strict';
const valid=x=>(typeof x==='number'||typeof x==='string'&&x.trim()!=='')&&Number.isFinite(+x);
const num=v=>valid(v)?+v:null;
const avg=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null;
const dayMs=86400000;
function iso(ms){return new Date(ms).toISOString().slice(0,10)}
function shift(day,n){return iso(Date.parse(day+'T12:00Z')+dayMs*n)}
function days(a,b){return Math.round((Date.parse(b)-Date.parse(a))/dayMs)+1}
function columns(obj){
 return (obj?.time||[]).map((time,i)=>Object.fromEntries(Object.entries(obj).filter(x=>Array.isArray(x[1])).map(([k,a])=>[k,a[i]])));
}
function stats(rows,key,step){
 let lo=null,hi=null,first=null,last=null,n=0,total=0;
 for(let i=0;i<rows.length;i++){
   const v=num(rows[i][key]);if(v===null)continue;
   if(lo===null||v<Number(rows[lo][key]))lo=i;
   if(hi===null||v>Number(rows[hi][key]))hi=i;
   if(first===null)first=i;
   last=i;total+=v;n++;
 }
 let expected=step>0&&rows.length?Math.max(rows.length,1+Math.round((rows.at(-1).x-rows[0].x)/step)):rows.length;
 return {lo,hi,first,last,n,expected,total:n?total:null,mean:n?total/n:null,delta:n>1?+rows[last][key]-rows[first][key]:null};
}
function nearest(rows,x){
 let l=0,h=rows.length-1;
 if(h<0)return -1;
 while(l<h){const mid=(l+h)>>1;if(rows[mid].x<x)l=mid+1;else h=mid}
 return l>0&&x-rows[l-1].x<rows[l].x-x?l-1:l;
}
function records(samples,daily=false){
 const byTime=new Map();
 for(const r of samples||[]){
   const x=daily&&r.date?Date.parse(r.date+'T12:00Z'):num(r.time_ms);
   if(x==null||!Number.isFinite(x))continue;
   const item={...r,x};
   // Também protege leituras antigas presentes na cache do navegador.
   if(!daily&&num(r.temp)===0&&num(r.hum)===0){
     for(const k of ['temp','temp_min','temp_max','temp_avg','hum','hum_min','hum_max','dew','feelslike','wind_chill','heat_index','apparent','humidex','et'])delete item[k];
   }
   byTime.set(x,item);
 }
 return [...byTime.values()].sort((a,b)=>a.x-b.x);
}
const ids=['best_match','ecmwf','gfs','aifs','icon','arpege'];
// O arquivo publicado conserva os valores tal como foram emitidos. As reconstruções ficam noutro conjunto.
function verification(payload,source,key,lead,model,from='',to=''){
 const values=new Map();
 const inside=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&(!from||d>=from)&&(!to||d<=to);
 if(source==='published'){
   for(const r of payload?.records||[]){
     const d=r.target_date;if(!r.verified||Number(r.lead_days)!==lead||!inside(d))continue;
     const o=num(r.observed?.[key]);if(o==null) continue;
     const m=r.meteo_ranhados?.[key];
     const row={date:d,x:Date.parse(d+'T12:00Z'),obs:o,local:num(key==='precip'?m?.expected_mm:m?.value),issued:r.issued_utc};
     ids.forEach(k=>row[k]=num(r.models?.[k]?.[key]));
     const current=values.get(d);
     if(!current||String(row.issued||'')>String(current.issued||''))values.set(d,row);
   }
 }else{
   for(const id of ids)for(const r of payload?.models?.[id]?.cases||[]){
     const d=r.date,o=num(r.observed?.[key]);
     if(!inside(d)||o==null)continue;
     const v=values.get(d)||{date:d,x:Date.parse(d+'T12:00Z'),obs:o};
     if(o!==v.obs)continue;
     v[id]=num(r.leads?.[String(lead)]?.[key]);
     values.set(d,v);
   }
 }
 const all=[...values.values()].sort((a,b)=>a.x-b.x);
 const models=(source==='published'?['local',...ids]:ids).filter(k=>all.some(r=>valid(r[k])));
 const chosen=model||models[0];
 const rows=all.filter(r=>valid(r[chosen])).map(r=>({...r,pred:r[chosen],err:+r[chosen]-r.obs}));
 const common=all.filter(r=>models.every(k=>valid(r[k])));
 const table=models.map(k=>({model:k,mae:avg(common.map(r=>Math.abs(r[k]-r.obs))),bias:avg(common.map(r=>r[k]-r.obs))}));
 return {models,chosen,rows,table,common:common.length,mae:avg(rows.map(r=>Math.abs(r.err))),bias:avg(rows.map(r=>r.err)),
  wet:rows.filter(r=>r.obs>=1).length,hits:rows.filter(r=>r.obs>=1&&r.pred>=1).length,
  falseAlarms:rows.filter(r=>r.obs<1&&r.pred>=1).length};
}
function climateMetric(r,kind){
 const annual=!r.month;
 const ok=kind==='rain'?(annual?r.annual_quality?.precipitation_year_valid:r.precipitation_month_valid):(annual?r.annual_quality?.temperature_year_valid:r.temperature_month_valid);
 if(!ok||!r.calendar_period_complete)return null;
 return num(kind==='rain'?r.anomaly?.precip_pct_normal:r.anomaly?.tmean_c);
}
function csv(rows,series,lang){
 const safe=x=>{let s=String(x??'');if(/^[=+@-]/.test(s)&&!valid(s.replace(',','.')))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const sep=lang==='pt'?';':',';
 return '\uFEFF'+[[lang==='pt'?'Data / hora':'Date / time',...series.map(s=>s.label+(s.unit?' ('+s.unit+')':''))],...rows.map(r=>[r.iso||r.date||r.time||new Date(r.x).toISOString(),...series.map(s=>valid(r[s.k])?String(+r[s.k]).replace('.',lang==='pt'?',':'.'):'')])].map(r=>r.map(safe).join(sep)).join('\r\n');
}
const api={valid,num,avg,iso,shift,days,columns,stats,nearest,records,verification,climateMetric,csv,dayMs};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else host.MeteoDados=api;
})(globalThis);
