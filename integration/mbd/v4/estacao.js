/* Meteo Beira Douro 4.3.1 · interface local. Todos os textos do percurso principal têm duas versões. */
(()=>{
'use strict';
const D=window.MeteoDados,{valid,num,avg,shift,days,columns,stats,nearest,records,verification,climateMetric,csv,dayMs}=D;
const demo=window.MBD_EXEMPLO||null, mount=document.getElementById('mbd-app'), meta=window.MBD_CONFIG||{};
const routes={now:'agora',forecast:'previsao',explore:'graficos',year:'calendario',skill:'acerto',climate:'climate',radar:'radar',camera:'camera',records:'recordes',reports:'climate/boletins',events:'climate/eventos',station:'estacao',status:'estado',data:'dados',contact:'contacto',privacy:'privacidade',observatory:'observatorio'};
const pathView=()=>Object.keys(routes).find(k=>'/'+routes[k]+'/'===location.pathname.replace(/index\.html$/,''))||meta.page||'now';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const clean=o=>Object.fromEntries(Object.entries(o).filter(([k,v])=>v!==undefined&&v!==null&&v!==''));
const esc=s=>String(s??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const safeUrl=url=>{try{const u=new URL(String(url));return u.protocol==='https:'?esc(u.href):'#'}catch{return '#'}};
const choice=(s,arr,def=arr[0])=>arr.includes(s)?s:def;
const keep=(n,min,max)=>Math.max(min,Math.min(max,n));
const kv={read(k){try{return localStorage.getItem('mbd4_'+k)}catch{return null}},write(k,v){try{localStorage.setItem('mbd4_'+k,v)}catch{}}};
let page,lang,params,epoch=0,controller,observer,clock,warningClock;
const t=(pt,en)=>lang==='en'?en:pt;
const locale=()=>t('pt-PT','en-GB');
const now=()=>new Date(demo?demo.instant:Date.now());
const lisbon=x=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Lisbon',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(x)).replace(' ','T');
const today=()=>lisbon(now()).slice(0,10);
function locDate(v,opt){
 const d=typeof v==='string'&&v.length===10?new Date(v+'T12:00Z'):new Date(v);
 if(!Number.isFinite(d.getTime()))return '—';
 return new Intl.DateTimeFormat(locale(),{timeZone:'Europe/Lisbon',...opt}).format(d);
}
const date=(v,long=false)=>locDate(v,{day:'numeric',month:'short',...(long?{year:'numeric'}:{})});
const month=(m,short=false)=>locDate('2024-'+String(m).padStart(2,'0')+'-12',{month:short?'short':'long'}).replace(/\.$/,'');
const timestamp=x=>locDate(x,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const hhmm=x=>locDate(x,{hour:'2-digit',minute:'2-digit'});
const dayName=d=>d===today()?t('Hoje','Today'):d===shift(today(),1)?t('Amanhã','Tomorrow'):locDate(d,{weekday:'short'}).replace(/\.$/,'');
const f=(v,n=1)=>valid(v)?(+v).toLocaleString(locale(),{maximumFractionDigits:n,minimumFractionDigits:n,useGrouping:false}):'—';
const signed=(v,n=1)=>valid(v)?(+v>=.5*10**(-n)?'+':'')+f(v,n):'—';
const val=(v,unit='',n=1)=>valid(v)?f(v,n)+(unit?' '+unit:''):'—';
const diff=(v,unit='',n=1)=>valid(v)?signed(v,n)+(unit?' '+unit:''):'—';
const asset=p=>demo?.media?.[p]||'/integration/mbd/'+p;
const icon=(k,c='')=>`<img class="vi ${c}" src="${asset('icones/'+k+'.svg')}" width="22" height="22" alt="">`;
const lines=(sym)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" width="20" height="20" aria-hidden="true"><path d="${({next:'M5 12h14m-6-6 6 6-6 6',prev:'M19 12H5m6-6-6 6 6 6',close:'M5 5l14 14M5 19 19 5',menu:'M3 6h18M3 12h18M3 18h12',share:'M10 14l4-4M7.5 10 5 12.5a4.25 4.25 0 0 0 6 6l2.5-2.5m-3-8 2.5-2.5a4.25 4.25 0 0 1 6 6L16.5 14',back:'M9 4l-6 6 6 6M3 10h10a7 7 0 0 1 7 7v2',expand:'M4 10V4h6M4 14v6h6M20 10V4h-6m6 10v6h-6',play:'M6 4v16l13-8Z',pause:'M8 5v14m8-14v14'})[sym]}"/></svg>`;
const weatherText=c=>!valid(c)?'—':t(window.MeteoWeather.text(c),c==0?'Clear':c==1?'Mostly clear':c==2?'Partly cloudy':c==3?'Overcast':c==45||c==48?'Fog':c>=95?'Thunderstorms':c>=85?'Snow showers':c>=80?'Showers':c>=71?'Snow':c>=61?'Rain':c>=51?'Drizzle':'Variable');
const wx=(code,light=1)=>valid(code)?`<span class="wx" role="img" aria-label="${weatherText(code)}">${window.MeteoWeather.icon(code,light).replace(/ aria-label="[^"]*"/g,' aria-hidden="true"')}</span>`:'';
const label=k=>({now:t('Agora','Now'),forecast:t('Previsão','Forecast'),explore:t('Gráficos','Charts'),year:t('O ano','Year view'),skill:t('Acerto','Accuracy'),climate:t('Clima','Climate'),radar:'Radar',camera:t('Câmara','Webcam'),records:t('Recordes','Records'),reports:t('Boletins','Reports'),events:t('Tempestades','Storms'),station:t('A estação','Station'),status:t('Estado','Status'),data:t('Dados abertos','Open data'),contact:t('Contacto','Contact'),privacy:t('Privacidade','Privacy'),observatory:t('Vento','Wind')})[k];
const modelName=k=>({primary:'Best Match',best_match:'Best Match',ecmwf:'ECMWF IFS',gfs:'GFS',aifs:'ECMWF AIFS',icon:'DWD ICON',arpege:'ARPEGE Europe',local:t('Modelo local','Local model')})[k]||'—';
function link(k,p={},l=lang){
 const query=new URLSearchParams(clean({...p,lang:l}));
 if(demo)return '#'+k+'?'+query;
 return '/'+routes[k]+'/?'+query;
}
const go=(k,txt=label(k),p={},css='')=>`<a class="${css}" data-route="${k}" href="${esc(link(k,p))}"${k===page?' aria-current="page"':''}>${txt}</a>`;
const anchor=(k,txt,p={},css='action')=>go(k,txt+lines('next'),p,css);
const option=(items,selected)=>items.map(([v,l])=>`<option value="${esc(v)}"${String(selected)===String(v)?' selected':''}>${esc(l)}</option>`).join('');
const select=(key,caption,items,sel,cls='')=>`<label class="picker ${cls}"><span>${caption}</span><select data-set="${key}">${option(items,sel)}</select></label>`;
const seg=(key,items,selected,aria,cls='')=>`<div role="group" aria-label="${aria}" class="seg ${cls}">${items.map(([id,n])=>`<button data-choose="${key}" value="${esc(id)}" aria-pressed="${String(id)===String(selected)}">${n}</button>`).join('')}</div>`;
const head=(title,kicker='',right='')=>`<div class="pagehead"><div>${kicker?`<div class="over">${kicker}</div>`:''}<h1>${title}</h1></div><div class="tools">${right}</div></div>`;
const empty=(msg=t('Sem leituras neste período.','No readings in this period.'),action='')=>`<div class="empty"><p>${msg}</p>${action}</div>`;
const details=(name,body,cls='')=>`<details class="fold ${cls}"><summary>${name}</summary><div>${body}</div></details>`;
const card=(title,value,sub='')=>`<div class="metric"><span>${title}</span><strong>${value}</strong>${sub?`<small>${sub}</small>`:''}</div>`;
const table=(heads,rows)=>`<div class="tablewrap" tabindex="0"><table><thead><tr>${heads.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`;
const share=()=>demo?'':`<button id="v-share" class="quiet" title="${t('Copiar endereço desta vista','Copy link to this view')}">${lines('share')}${t('Partilhar','Share')}</button>`;
const api=n=>'/api/v1/'+n+'.json';
const local=new Map();
async function get(path,ttl=180000){
 if(demo&&path===api('status')&&['1','zeros'].includes(params.avaria)){
   const st=demo.files[path]||{};
   return {...st,overall:'attention',station:{...st.station,thermal_unavailable:true,thermal_reason:params.avaria==='zeros'?'zero_pair':'maintenance'}};
 }
 if(demo)return demo.files[path]??null;
 const cached=local.get(path);
 if(cached&&Date.now()-cached.at<ttl)return cached.data;
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),14000);
 try{
  const res=await fetch(path,{cache:'no-store',signal:ac.signal});
  if(!res.ok)return null;
  const data=await res.json();
  if(res.headers.get('X-MBD-Cache')==='offline')data.stale=true;
  local.set(path,{data,at:Date.now()});return data;
 }catch{return null}finally{clearTimeout(timer)}
}
function readUrl(){
 const raw=demo?location.hash.slice(1).split('?'):null;
 const q=new URLSearchParams(demo?raw[1]||'':location.search);
 page=demo?choice(raw[0],Object.keys(routes),'now'):pathView();
 lang=choice(q.get('lang')||(location.pathname==='/en/'?'en':kv.read('lang')),['pt','en']);
 params=Object.fromEntries(q.entries());delete params.lang;
 if(page==='observatory'&&params.view==='forecast')page='skill';
 if(page==='observatory'&&params.view==='quality')page='status';
 if(page==='observatory'&&params.view==='extremes')page='records';
 if(page==='observatory'&&params.view==='anomalies')page='climate';
 if(page==='observatory'&&params.view==='relations'){page='explore';params.metric='temp';params.compare='hum'}
 if(page==='forecast'&&location.hash==='#fx-hourly-table')params.detail='hours';
}
function urlSet(p,rerender=false,add=false){
 params=clean({...params,...p});
 const url=link(page,params);
 try{history[add?'pushState':'replaceState']({},'',url)}catch{}
 if(rerender)draw(false);
}
function visit(k,p={},l=lang,add=true){
 if(!Object.hasOwn(routes,k))return;
 page=k;params=clean(p);lang=l;
 try{history[add?'pushState':'replaceState']({},'',link(page,p,l))}catch{}
 draw(true);
}
function activate(a){
 const u=new URL(a.href,location.href);
 const q=new URLSearchParams(demo?u.hash.slice(1).split('?')[1]:u.search);
 const p=Object.fromEntries(q);const l=p.lang||lang;delete p.lang;
 visit(a.dataset.route,p,l);
}
function file(name,blob){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function on(el,name,fn,opts={}){if(el)el.addEventListener(name,fn,{...(opts===true?{capture:true}:opts),signal:controller.signal})}
const isISO=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')&&Number.isFinite(Date.parse(d))&&D.iso(Date.parse(d))===d;
const source=(label,stale)=>`<span class="fine">${label}${stale?t(' · última cópia disponível',' · last saved copy'):''}</span>`;
const slate=['#05445B','#728044','#BF6441','#775283','#2B819A'];
const serie=(k,label,unit='°C',color=slate[0],type='line',dec=1)=>({k,label,unit,color,type,dec});
const TMAX=()=>t('Máxima','High'),TMIN=()=>t('Mínima','Low'),RAIN=()=>t('Chuva','Rain'),TEMP=()=>t('Temperatura','Temperature');
const leadList=['1','2','3','5','7'];


/* Um único elemento de leitura para observação, previsão, climatologia e verificação. */
function plotBox(o){
 if(!o.rows.length||!o.series.some(s=>o.rows.some(r=>valid(r[s.k]))))return empty();
 const series=o.series;
 return `<section class="plot panel" id="v-plot"><div class="plothead"><div><h2>${o.title}</h2><div class="key" ${o.hideKey?'hidden':''}>${series.map((s,i)=>{
 const name=`<i style="--ink:${plotColor(s.color)}" class="${s.type}"></i>${s.label}${s.unit?' · '+s.unit:''}`;
 return series.length===1?`<span>${name}</span>`:`<button data-curve="${i}" aria-pressed="true" aria-controls="v-surface" title="${t('Mostrar ou ocultar','Show or hide')} · ${esc(s.label)}">${name}</button>`;
 }).join('')}</div></div>
 <div class="tools">${o.tools||''}<button class="symbol" id="v-expand" aria-label="${t('Ampliar gráfico','Enlarge chart')}" aria-pressed="false">${lines('expand')}</button></div></div>
 ${o.pre||''}<div class="chartbody"><div class="chartleft"><div id="v-surface" role="slider" aria-label="${esc(o.title)}" aria-valuemin="1" aria-valuemax="${o.rows.length}" tabindex="0"></div>
 <div class="span-info" id="v-span" hidden></div>
 <div class="chartfoot"><div class="tools"><div class="magnify"><button id="v-less" aria-label="${t('Afastar','Zoom out')}">−</button><button id="v-more" aria-label="${t('Aproximar','Zoom in')}">+</button></div><button id="v-a" class="pill">${t('Comparar dois pontos','Compare two points')}</button><button id="v-zoom" class="pill" hidden>${t('Ampliar intervalo','Zoom to range')}</button><button id="v-reset" hidden class="quiet">${t('Repor','Reset')}</button></div><div class="tools"><button class="quiet" id="v-csv">CSV ↓</button><button class="quiet" id="v-png">PNG ↓</button></div></div></div>
 <aside class="probe"><div class="probetop"><button class="symbol" aria-label="${t('Anterior','Previous')}" id="v-before">${lines('prev')}</button><strong id="v-date"></strong><button class="symbol" id="v-after" aria-label="${t('Seguinte','Next')}">${lines('next')}</button></div><div id="v-read" aria-live="polite"></div></aside></div>
 <div class="plotbase"><span id="v-tip"></span>${source(o.source||'',o.stale)}</div>
 <details class="fold" id="v-values"><summary>${t('Ver tabela','View table')}</summary><div id="v-rows"></div></details></section>`;
}
function chart(o){
 const box=$('#v-plot');if(!box)return;
 const {rows,stamp,axis}=o,zone=$('#v-surface'),n=rows.length;
 const hidden=new Set(),has=o.series.map(s=>rows.some(r=>valid(r[s.k])));
 if(!o.hideKey&&o.series.length>1){
   const skip=(params.hide||'').split(',');
   o.series.forEach((s,i)=>{if(has[i]&&skip.includes(s.k))hidden.add(i)});
   if(!has.some((yes,j)=>yes&&!hidden.has(j)))hidden.clear();
 }
 const ownExtremes=$$('[data-probe]').length>0;
 let series=[],grid,track,textInk,back,barX,spanKey='';
 function syncKeys(){
   series=o.series.filter((s,i)=>!hidden.has(i)).map(s=>({...s,color:plotColor(s.color)}));
   grid=night()?'#405b61':'#dfe4df';track=night()?'#c3d987':'#68763a';textInk=night()?'#c5d8dd':'#506974';back=night()?'#142d37':'#ffffff';
   for(const [i,dot] of $$('.key i',box).entries())if(o.series[i])dot.style.setProperty('--ink',plotColor(o.series[i].color));
   for(const b of $$('[data-curve]',box)){
     const i=+b.dataset.curve,show=!hidden.has(i);
     b.setAttribute('aria-pressed',String(show));b.disabled=!has[i];
     b.setAttribute('aria-disabled',String(!has[i]||show&&!has.some((yes,j)=>yes&&i!==j&&!hidden.has(j))));
   }
 }
 syncKeys();
 const pick=(v,d)=>valid(v)?nearest(rows,+v):d;
 let left=pick(params.l,0),right=pick(params.r,n-1);
 if(right<=left){left=0;right=n-1}
 let index=keep(pick(params.i,o.initial??right),left,right);
 let a=valid(params.a)?keep(pick(params.a,0),left,right):null;
 let focus=valid(params.i)||a!==null,press=null,plot={},lastWidth=0;
 const display=j=>stamp(rows[j],j);
 const mark=(j,s)=>val(rows[j][s.k],s.unit,s.dec);
 function coords(i){return plot.x(rows[i].x)}
 function rangeReport(start,end,two){
   const el=$('#v-span'),key=series[0],id=[start,end,two,key.k,series.length].join('/');
   if(id===spanKey)return;spanKey=id;
   const group=rows.slice(start,end+1),summary=stats(group,key.k,o.step);
   el.hidden=summary.n<2||(o.hideKey&&series.length>1)||(ownExtremes&&!two&&!left&&right===n-1&&!hidden.size);
   if(el.hidden){el.innerHTML='';return}
   const jump=(l,j)=>`<button data-extreme="${j+start}" title="${esc(display(j+start))}">${l} <b>${mark(j+start,key)}</b></button>`;
   el.innerHTML=`<span>${two?t('Seleção','Selection'):key.label}</span>${jump(t('Mín.','Min'),summary.lo)}${jump(t('Máx.','Max'),summary.hi)}`;
 }
 function info(i,save=false){
   index=keep(i,left,right);
   const v=rows[index];
   const start=a===null?left:Math.min(a,index),end=a===null?right:Math.max(a,index);
   const two=a!==null&&index!==a;
   if(save)urlSet({i:v.x,a:a===null?'':rows[a].x,l:left===0?'':rows[left].x,r:right===n-1?'':rows[right].x});
   $('#v-date').textContent=display(index);$('#v-before').disabled=index===left;$('#v-after').disabled=index===right;
   $('#v-tip').textContent=two?display(a)+' → '+display(index):a!==null?t('Escolhe o segundo ponto.','Select the second point.'):focus?t('Ponto fixo. Toca de novo para soltar.','Pinned. Tap again to release.'):t('Toca para fixar. Arrasta para comparar.','Tap to pin. Drag to compare.');
   $('#v-a').textContent=a===null?t('Comparar dois pontos','Compare two points'):t('Terminar comparação','End comparison');
   $('#v-reset').hidden=!(left||right!==n-1||focus||a!==null||hidden.size);
   $('#v-more').disabled=right-left<3;$('#v-less').disabled=left===0&&right===n-1;
   rangeReport(start,end,two);$('#v-zoom').hidden=!two||end-start<=1;
   zone.setAttribute('aria-valuenow',String(index+1));zone.setAttribute('aria-valuetext',display(index)+' · '+series.map(s=>s.label+' '+mark(index,s)).join(', '));
   let detail=series.map(s=>{
     const dx=two&&valid(v[s.k])&&valid(rows[a][s.k])?v[s.k]-rows[a][s.k]:null;
     return `<div class="readrow"><span><i style="--ink:${s.color}"></i>${s.label}</span><b>${mark(index,s)}</b>${two?`<small>${mark(a,s)} → ${mark(index,s)} · <b>${diff(dx,s.unit,s.dec)}</b></small>`:''}</div>`;
   }).join('');
   if(two){
     const key=series[0],slice=rows.slice(start,end+1),summary=stats(slice,key.k,o.step);
     const total=key.total??(key.type==='bar'&&['mm','h','kWh/m²'].includes(key.unit)&&page!=='records'&&!(page==='climate'&&['history','indices'].includes(params.section)));
     detail+=`<div class="inside">${series.length>1?key.label+' · ':''}${total?t('Soma disponível','Available sum'):t('Média das leituras','Reading average')} <b>${val(total?summary.total:summary.mean,key.unit,key.dec)}</b><small>${summary.n} / ${summary.expected} ${t('valores','values')}</small></div>`;
   }else if(o.extra)detail+=o.extra(v,index,series.map(s=>s.k));
   $('#v-read').innerHTML=detail;
   const x=coords(index),xa=a===null?x:coords(a);
   const floating=two?display(start)+' – '+display(end):display(index)+'  ·  '+mark(index,series[0]);
   const pill=Math.min(lastWidth-6,Math.max(72,floating.length*6.7+22)),xp=keep((xa+x)/2-pill/2,2,lastWidth-pill-2);
   $('#v-cross').innerHTML=`<rect x="${Math.min(x,xa)}" y="29" width="${Math.abs(x-xa)}" height="${plot.bottom-29}" fill="${track}" opacity=".16"/>${a===null?'':`<path d="M${xa} 29V${plot.bottom}" stroke="${track}" stroke-dasharray="4 3"/>`}<path d="M${x} 27V${plot.bottom}" stroke="${textInk}" stroke-width="1.3"/>`+
    series.map((s,j)=>valid(v[s.k])?`<circle cx="${x+barX[j]}" cy="${plot.y[j](+v[s.k])}" r="5" fill="${s.color}" stroke="${back}" stroke-width="2.5"/>`:'').join('')+
    `<rect x="${xp}" width="${pill}" height="24" rx="8" fill="${night()?'#cae5ec':'#084357'}"/><text x="${xp+pill/2}" y="16.5" text-anchor="middle" fill="${night()?'#0c202a':'white'}" font-size="12" font-weight="700" ${floating.length*6.7+20>pill?`textLength="${pill-13}" lengthAdjust="spacingAndGlyphs"`:''}>${esc(floating)}</text>`;
   if(o.sync)o.sync(v,index,save);
 }
 function drawPlot(){
   const w=Math.max(238,Math.round(zone.getBoundingClientRect().width)||800);
   lastWidth=w;
   const h=box.classList.contains('large')?keep(innerHeight-318,255,620):w<500?238:295;
   const units=[...new Set(series.map(s=>s.unit))];
   const x0=w<500?36:48,x1=w-(units.length>1?43:16),bottom=h-34;
   const slice=rows.slice(left,right+1),min=rows[left].x,max=rows[right].x;
   const bars=series.some(s=>s.type==='bar'),padding=bars?Math.min(17,(x1-x0)/(2*slice.length)):0;
   const X=x=>min===max?(x1+x0)/2:x0+padding+(x-min)/(max-min)*(x1-x0-2*padding);
   let body='',traces='';
   const ranges=units.map((unit,id)=>{
     const family=series.filter(s=>s.unit===unit);
     const vs=family.flatMap(s=>slice.map(r=>num(r[s.k])).filter(valid));
     let low=vs.length?Math.min(...vs):0,high=vs.length?Math.max(...vs):1;
     const bar=family.some(s=>s.type==='bar');
     if(bar){low=Math.min(low,0);high=Math.max(0,high)}
     if(high===low){high+=1;low-=bar?0:1}
     const digits=Math.max(...family.map(s=>s.dec));
     const scale=Math.max(10**(-digits),(high-low)/4),power=10**Math.floor(Math.log10(scale));
     const tick=[1,1.5,2,2.5,3,4,5,6,8,10].map(v=>v*power).find(v=>v>=scale)||scale;
     low=Math.floor(low/tick)*tick;
     const inc=low+4*tick>=high?tick:tick*1.25;
     high=low+4*inc;
     for(let j=0;j<=4;j++){
       const y=bottom-(bottom-40)*j/4,v=low+inc*j;
       if(id===0)body+=`<path d="M${x0} ${y}H${x1}" stroke="${grid}" stroke-dasharray="${j?'3 4':'0'}"/>`;
       body+=`<text x="${id?x1+6:x0-6}" text-anchor="${id?'start':'end'}" y="${y+4}" fill="${units.length>1?family[0].color:textInk}">${f(v,Number.isInteger(+v.toFixed(5))?0:inc<.2?2:1)}</text>`;
     }
     return v=>bottom-(v-low)/(high-low)*(bottom-40);
   });
   const Y=series.map(s=>ranges[units.indexOf(s.unit)]);
   plot={x:X,y:Y,bottom};
   const nt=Math.min(slice.length,w<420?4:w<630?5:7);
   let last=-1;
   for(let j=0;j<nt;j++){
     const ix=nt===1?left:nearest(rows,min+(max-min)*j/(nt-1));if(ix===last)continue;last=ix;
     body+=`<text x="${coords(ix)}" y="${h-8}" text-anchor="${nt===1?'middle':j===0?'start':j===nt-1?'end':'middle'}" fill="${textInk}">${esc(axis(rows[ix],ix))}</text>`;
   }
   const grouped=series.filter(t=>t.type==='bar'),bw=Math.min(28,Math.max(1,(x1-x0)/slice.length*.68))/Math.max(grouped.length,1);
   barX=series.map(s=>s.type==='bar'?(grouped.indexOf(s)-(grouped.length-1)/2)*bw:0);
   for(const [j,s] of series.entries()){
     let path='',prev=null;

     for(const r of slice){
       const v=num(r[s.k]);if(v===null){prev=null;continue}
       const x=+X(r.x).toFixed(2),y=+Y[j](v).toFixed(2);
       if(s.type==='bar'){
         const zero=Y[j](0);
         if(v!==0)traces+=`<rect x="${x+barX[j]-bw/2}" y="${Math.min(y,zero)}" width="${bw}" height="${Math.max(.7,Math.abs(y-zero))}" fill="${s.color}" opacity=".79" rx="1"/>`;
       }else{
         const gap=!prev||(o.step&&r.x-prev.x>o.step*1.51);
         path+=(gap?'M':'L')+x+' '+y+' ';
         if(slice.length<38||gap)traces+=`<circle cx="${x}" cy="${y}" r="${slice.length>37?1.8:3}" fill="${s.color}"/>`;
       }
       prev=r;
     }
     if(path)traces+=`<path d="${path}" fill="none" stroke="${s.color}" stroke-width="${j?2:2.6}" stroke-linejoin="round" stroke-linecap="round" ${s.type==='dash'?'stroke-dasharray="6 5"':''}/>`;
   }
   zone.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="DM Sans, sans-serif" font-size="${w<500?11:12}" aria-hidden="true">${body}${traces}<g id="v-cross"></g></svg>`;
   info(index);
 }
 function pointer(e){
   const b=zone.getBoundingClientRect(),x=e.clientX-b.left,dx=coords(right)-coords(left);
   return dx?keep(nearest(rows,rows[left].x+(x-coords(left))*(rows[right].x-rows[left].x)/dx),left,right):left;
 }
 on(zone,'pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;zone.setPointerCapture?.(e.pointerId);press={x:e.clientX,i:pointer(e),drag:false,a,index,focus};});
 on(zone,'pointermove',e=>{
   if(press){
     if(press.drag||Math.abs(e.clientX-press.x)>7){press.drag=true;a=press.i;focus=true;info(pointer(e))}
   }else if(!focus&&e.pointerType==='mouse')info(pointer(e));
 });
 on(zone,'pointerup',e=>{
   if(!press)return;
   const i=pointer(e);
   if(!press.drag&&a===null&&focus&&index===i){focus=false;info(i);urlSet({i:'',a:''})}
   else{focus=true;info(i,true)}
   press=null;
 });
 on(zone,'pointercancel',()=>{if(press){a=press.a;focus=press.focus;info(press.index);press=null}});
 function step(i){focus=true;info(i,true)}
 function compare(){a=a===null?index:null;step(index)}
 function magnify(ratio){
   const span=Math.min(n-1,Math.max(2,Math.round((right-left)*ratio)));
   if(span===right-left)return;
   left=keep(index-Math.floor(span/2),0,n-1-span);right=left+span;
   if(a!==null&&(a<left||a>right))a=null;
   focus=true;drawPlot();info(index,true);fillTable();
 }
 on($('#v-more'),'click',()=>magnify(.5));on($('#v-less'),'click',()=>magnify(2));
 on($('#v-span'),'click',e=>{const b=e.target.closest('[data-extreme]');if(!b)return;
   a=null;step(+b.dataset.extreme);zone.focus({preventScroll:true});
 });
 for(const b of $$('[data-curve]',box))on(b,'click',()=>{
   const i=+b.dataset.curve;
   if(b.getAttribute('aria-disabled')==='true')return;
   if(hidden.has(i))hidden.delete(i);else hidden.add(i);
   urlSet({hide:[...hidden].map(i=>o.series[i].k).join(',')});
   syncKeys();drawPlot();fillTable();
 });
 repaint=()=>{syncKeys();drawPlot()};
 function reset(){hidden.clear();syncKeys();a=null;left=0;right=n-1;index=o.initial??right;focus=false;urlSet({i:'',a:'',l:'',r:'',hide:''});drawPlot();fillTable()}
 on(zone,'keydown',e=>{
   if(['+','=','-'].includes(e.key)){e.preventDefault();magnify(e.key==='-'?2:.5)}
   const moves={ArrowRight:index+1,ArrowUp:index+1,ArrowLeft:index-1,ArrowDown:index-1,Home:left,End:right};
   if(Object.hasOwn(moves,e.key)){e.preventDefault();if(e.shiftKey&&a===null)a=index;step(moves[e.key])}
   if(e.key==='Enter'||e.key===' '){e.preventDefault();compare()}
   if(e.key==='Escape')reset();
 });
 on($('#v-a'),'click',compare);on($('#v-before'),'click',()=>step(index-1));on($('#v-after'),'click',()=>step(index+1));
 on($('#v-reset'),'click',reset);
 function zoomToRange(){
   if(a===null||Math.abs(index-a)<2)return;
   left=Math.min(a,index);right=Math.max(a,index);a=null;drawPlot();info(index,true);fillTable();
 }
 const zoomButton=$('#v-zoom');let finger=null;
 on(zoomButton,'click',zoomToRange);
 // Alguns navegadores suprimem o clique imediatamente após um arrastamento.
 on(zoomButton,'pointerdown',e=>{finger=e.isPrimary&&e.pointerType==='touch'?e:null});
 on(zoomButton,'pointercancel',()=>{finger=null});
 on(zoomButton,'pointerup',e=>{
   const start=finger;finger=null;
   if(start&&start.pointerId===e.pointerId&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)<9){
     e.preventDefault();zoomToRange();
   }
 });

 function expand(is){box.classList.toggle('large',is);document.body.classList.toggle('vlock',is);$('#v-expand').innerHTML=lines(is?'close':'expand');$('#v-expand').setAttribute('aria-pressed',String(is));$('#v-expand').setAttribute('aria-label',is?t('Fechar','Close'):t('Ampliar gráfico','Enlarge chart'));drawPlot();if(is)zone.focus()}
 on($('#v-expand'),'click',()=>expand(!box.classList.contains('large')));
 on(document,'keydown',e=>{if(e.key==='Escape'&&box.classList.contains('large')){expand(false);$('#v-expand').focus()}});
 on($('#v-csv'),'click',()=>{const cut=a!==null&&a!==index?[Math.min(a,index),Math.max(a,index)]:[left,right];file('Meteo-Beira-Douro-'+page+'.csv',new Blob([csv(rows.slice(cut[0],cut[1]+1),series,lang)],{type:'text/csv;charset=utf-8'}))});
 on($('#v-png'),'click',()=>{
   const svg=$('svg',zone),img=new Image(),w=+svg.getAttribute('width'),h=+svg.getAttribute('height');
   const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
   img.onload=()=>{
     const c=document.createElement('canvas'),ctx=c.getContext('2d');c.width=(Math.max(w,530)+48)*2;c.height=(h+145+18*series.length)*2;ctx.scale(2,2);
     ctx.fillStyle=back;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=night()?'#edf8fa':slate[0];ctx.font='bold 20px sans-serif';ctx.fillText('Meteo Beira Douro  /  '+o.title,24,32,c.width/2-48);
     ctx.font='14px sans-serif';ctx.fillText(display(left)+' — '+display(right)+(demo?t(' · Exemplo',' · Sample'):''),24,59);ctx.drawImage(img,24,75,w,h);
     series.forEach((s,j)=>{ctx.fillStyle=s.color;ctx.fillText(s.label+' · '+s.unit,24,h+96+18*j)});
     c.toBlob(b=>{if(b)file('Meteo-Beira-Douro-'+page+'.png',b)});URL.revokeObjectURL(url);
   };img.onerror=()=>URL.revokeObjectURL(url);img.src=url;
 });
 function fillTable(){
  if(!$('#v-values').open)return;
  $('#v-rows').innerHTML=table([t('Data','Date'),...series.map(s=>s.label+' '+s.unit)],rows.slice(left,right+1).map((r,j)=>[`<button class="quiet" data-probe="${left+j}">${display(left+j)}</button>`,...series.map(s=>f(r[s.k],s.dec))]));
 }
 on($('#v-values'),'toggle',fillTable);
 on($('#v-rows'),'click',e=>{const b=e.target.closest('[data-probe]');if(b){step(+b.dataset.probe);zone.focus();zone.scrollIntoView({block:'center'})}});
 for(const b of $$('[data-probe]'))on(b,'click',()=>{const j=+b.dataset.probe;if(j<left||j>right){left=0;right=n-1;drawPlot();fillTable()}a=null;step(j);zone.focus({preventScroll:true});if(innerWidth<900)zone.scrollIntoView({block:'center'})});
 drawPlot();
 if(window.ResizeObserver){observer=new ResizeObserver(()=>{if(Math.abs(zone.getBoundingClientRect().width-lastWidth)>1)drawPlot()});observer.observe(zone)}
}


/* Os dias partilham a mesma abcissa. Cada socalco usa a mesma escala vertical. */
const dailyFile='/graficos/daily-archive.json';
const daily=async()=>records((await get(dailyFile,900000))?.samples,true);
const yearsOf=rows=>[...new Set(rows.map(r=>r.date.slice(0,4)))].sort().reverse();
const jumpDay=(day,txt=t('Ver este dia','View this day'))=>anchor('year',txt,{day,year:day.slice(0,4)});
const reverseLink=(day,key='tmax')=>anchor('skill',t('O que se previa?','What was forecast?'),{day,variable:key,mode:'day'});
const windowDay=(day)=>anchor('explore',t('Dias próximos','Nearby days'),{period:'custom',from:shift(day,-6),to:shift(day,6),i:Date.parse(day+'T12:00Z')});
const yearVars=()=>[['tmax',t('Máximas','Highs'),'°C'],['tmin',t('Mínimas','Lows'),'°C'],['rain_mm',RAIN(),'mm'],['wind_gust_max',t('Rajadas','Gusts'),'km/h'],['sunshine_hours',t('Sol','Sunshine'),'h']];
function yearDrawing(all,year,metric,selected){
 const rows=all.filter(r=>r.date.startsWith(year+'-')),by=new Map(rows.map(r=>[r.date,r]));
 const vs=rows.map(r=>num(r[metric])).filter(valid);
 if(!vs.length)return empty();
 const low=metric.startsWith('t')?Math.floor(Math.min(...vs)):0,max=Math.max(low+1,Math.ceil(Math.max(...vs)));
 const hue=metric==='rain_mm'?'#166280':metric==='tmin'?'#22596b':'#59672f';
 let months='';
 for(let m=1;m<=12;m++){
   const mon=String(m).padStart(2,'0'),len=new Date(Date.UTC(+year,m,0)).getUTCDate();
   let prev='',bars='',points='',buttons='',guide='';
   const base=46;
   for(let j=1;j<=31;j++){
     const d=year+'-'+mon+'-'+String(j).padStart(2,'0'),v=num(by.get(d)?.[metric]),x=10+(j-1)*20;
     const y=v===null?null:base-4-36*(v-low)/(max-low);
     if(j<=len)guide+=`<path d="M${x} 3V46" stroke="#e6e9e1" stroke-width=".6"/>`;
     if(v===null){
       prev='';if(j<=len)points+=`<path d="M${x-2} 42h4" stroke="#b8c2c0" stroke-width="2"/>`;continue;
     }
     if(metric==='rain_mm'){
       bars+=`<path d="M${x} 45V${y+2}" stroke="${hue}" stroke-linecap="round" stroke-width="7"/>`;
     }else{
       if(prev){
        const [px,py]=prev;
        bars+=`<path d="M${px} 46V${py} C${px+8} ${py} ${x-8} ${y} ${x} ${y} V46Z" fill="${hue}" opacity=".17"/><path d="M${px} ${py} C${px+8} ${py} ${x-8} ${y} ${x} ${y}" fill="none" stroke="${hue}" stroke-width="2.1" vector-effect="non-scaling-stroke"/>`;
       }
       prev=[x,y];
     }
     points+=`<circle cx="${x}" cy="${y}" r="2.3" fill="${hue}"/>`;
     const name=date(d,true)+' · '+val(v,yearVars().find(z=>z[0]===metric)[2]);
     buttons+=`<button type="button" class="dspot" data-date="${d}" style="grid-column:${j};--point:${y/50*100}%" tabindex="${selected===d?0:-1}" aria-pressed="${d===selected}" aria-label="${name}" title="${name}"></button>`;
   }
   months+=`<div class="ridge"><span>${month(m,true)}</span><div class="ridgeplot"><svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 620 50" preserveAspectRatio="none">${guide}${bars}${points}</svg>${buttons}</div></div>`;
 }
 const axis=Array.from({length:31},(_,i)=>[0,4,9,14,19,24,30].includes(i)?`<b style="grid-column:${i+1}">${i+1}</b>`:'').join('');
 return `<div class="ridgemap"><div class="ridge guide"><span>${t('Dia','Day')}</span><div class="ridgeplot">${axis}</div></div>${months}</div><div class="plotbase">${val(low,yearVars().find(x=>x[0]===metric)[2],0)} — ${val(max,yearVars().find(x=>x[0]===metric)[2],0)} · ${t('mesma escala nos 12 meses','same scale across 12 months')}<span>${vs.length} ${t('dias com leitura','days with readings')}</span></div>`;
}
async function yearView(){
 const [all,events]=await Promise.all([daily(),get(api('events'))]);
 const yrs=yearsOf(all);if(!yrs.length)return [head(label('year'))+empty()];
 const yr=choice(params.year||params.day?.slice(0,4),yrs);
 const key=choice(params.field,yearVars().map(s=>s[0])),set=all.filter(r=>r.date.startsWith(yr+'-')&&valid(r[key]));
 const target=yr+(params.day?.slice(4)||'');
 let day=set.find(r=>r.date===target)||set.at(-1);
 let body=head(t('O ano em socalcos','A year in terraces'),'Ranhados · '+yr,share())+
 `<div class="toolbar">${seg('field',yearVars().map(z=>z.slice(0,2)),key,t('Medição','Measurement'),'tab')}${select('year',t('Ano','Year'),yrs.map(y=>[y,y]),yr)}</div>`;
 if(!day)return [body+empty()];
 body+=`<div class="atlas"><section class="panel mapcard"><div class="phead"><h2>${yearVars().find(r=>r[0]===key)[1]} · ${yr}</h2><span class="fine">${t('Escolhe um dia','Choose a day')}</span></div>${yearDrawing(all,yr,key,day.date)}</section><aside class="panel daypanel" id="v-day"></aside></div>`;
 return [body,()=>{
   const pane=$('#v-day'),map=$('.ridgemap'),buttons=$$('.dspot',map);
   function change(d,save=true){
     const idx=set.findIndex(r=>r.date===d);if(idx<0)return;
     day=set[idx];
     buttons.forEach(b=>{const sel=b.dataset.date===d;b.tabIndex=sel?0:-1;b.setAttribute('aria-pressed',String(sel))});
     if(save)urlSet({day:d,year:yr});
     const same=all.filter(r=>r.date.endsWith(d.slice(4))&&valid(r[key])).reverse();
     const event=(events?.events||[]).find(e=>e.start_date<=d&&d<=e.end_date);
     const unit=yearVars().find(r=>r[0]===key)[2];
     pane.innerHTML=`<div class="probetop"><button class="symbol" data-step="-1" aria-label="${t('Dia anterior','Previous day')}" ${idx===0?'disabled':''}>${lines('prev')}</button><strong>${date(d,true)}</strong><button class="symbol" data-step="1" aria-label="${t('Dia seguinte','Next day')}" ${idx>=set.length-1?'disabled':''}>${lines('next')}</button></div>
     <div class="dayvalue"><span>${yearVars().find(r=>r[0]===key)[1]}</span><b>${val(day[key],unit)}</b></div>
     <div class="minirow">${[yearVars()[0],yearVars()[1],yearVars()[2],yearVars()[3],yearVars()[4]].filter(x=>x[0]!==key).map(([k,l,u])=>card(l,val(day[k],u))).join('')}</div>
     <div class="nextlinks">${reverseLink(d,key==='rain_mm'?'precip':key==='tmin'?'tmin':'tmax')}${windowDay(d)}${event?anchor('events',esc(event.name),{event:event.id}):''}</div>
     ${same.length>1?`<h3>${t('O mesmo dia noutros anos','Same day in other years')}</h3><div class="yearcompare">${same.map(r=>go('year',`<span>${r.date.slice(0,4)}</span><b>${val(r[key],unit)}</b>`,{year:r.date.slice(0,4),day:r.date,field:key},r.date===d?'chosen':'')).join('')}</div>`:''}`;
   }
   on(map,'click',e=>{const b=e.target.closest('.dspot');if(b){change(b.dataset.date);if(innerWidth<800)pane.scrollIntoView({block:'nearest'})}});
   on(map,'keydown',e=>{const b=e.target.closest('.dspot');if(!b)return;
     let i=buttons.indexOf(b);const k=e.key;
     if(k==='ArrowRight')i++;else if(k==='ArrowLeft')i--;else if(k==='ArrowUp'||k==='ArrowDown'){
       const cur=b.dataset.date,add=k==='ArrowUp'?-1:1,mon=+cur.slice(5,7)+add;
       const options=buttons.filter(z=>+z.dataset.date.slice(5,7)===mon);
       const match=options.find(z=>z.dataset.date.slice(-2)===cur.slice(-2))||options.at(-1);if(match)i=buttons.indexOf(match);
     }else if(k==='Home')i=0;else if(k==='End')i=buttons.length-1;else return;
     e.preventDefault();const hit=buttons[keep(i,0,buttons.length-1)];change(hit.dataset.date);hit.focus();
   });
   on(pane,'click',e=>{const b=e.target.closest('[data-step]');if(!b)return;const next=set[set.indexOf(day)+Number(b.dataset.step)];if(next){change(next.date);$('button[data-step="'+b.dataset.step+'"]',pane)?.focus({preventScroll:true})}});
   change(day.date,false);
 }];
}


/* No modo diário a data de observação é fixa. Só muda a antecedência. */
const metrics=()=>[['tmax',t('Máxima','High')],['tmin',t('Mínima','Low')],['tmean',t('Média','Mean')],['precip',RAIN()]];
const leadLabel=s=>s+' '+(+s===1?t('dia','day'):t('dias','days'));
const leadsText=s=>s+' '+(+s===1?t('dia antes','day earlier'):t('dias antes','days earlier'));
function verdict(v,u){
 if(!valid(v))return '—';
 return Math.abs(v)<.05?t('Coincidiu com a estação.','Matched the station.'):val(Math.abs(v),u)+(v>0?t(' acima do observado.',' above the observation.'):t(' abaixo do observado.',' below the observation.'));
}
async function skillView(){
 const mode=choice(params.mode,['day','period']),key=choice(params.variable,metrics().map(s=>s[0])),u=key==='precip'?'mm':'°C';
 const origin=choice(params.origin,['published','runs']),pub=origin==='published';
 const d=await get(api(pub?'local-model-verification':'forecast-skill'),600000);
 const initial=choice(params.lead,leadList);
 const models=pub?['local','best_match','ecmwf','gfs',...['aifs','icon','arpege'].filter(k=>(d?.records||[]).some(r=>r.verified&&valid(r.models?.[k]?.[key])))]:['best_match','ecmwf','gfs'];
 const model=choice(params.model,models),varLabel=metrics().find(x=>x[0]===key)[1];
 const sets=Object.fromEntries(leadList.map(s=>[s,verification(d,origin,key,+s,model)]));
 const dates=[...new Set(leadList.flatMap(l=>sets[l].rows.map(r=>r.date)))].sort();
 const day=isISO(params.day)?params.day:dates.at(-1);
 const hint=pub?t('Arquivo das previsões guardadas pela estação.','Forecasts saved by the station.'):t('Reconstrução com previsões anteriores dos modelos.','Reconstruction using past model runs.');
 const hd=head(t('Acerto da previsão','Forecast accuracy'),t('Ranhados · Verificação','Ranhados · Verification'),seg('mode',[['day',t('Um dia','One day')],['period',t('Um período','A period')]],mode,t('Verificação','Verification')))+
 `<div class="toolbar">${seg('variable',metrics(),key,t('Variável','Variable'),'tab')}<div class="tools">${select('origin',t('Arquivo','Archive'),[['published',t('Publicado','Published')],['runs',t('Reconstruído','Reconstructed')]],origin)}${select('model',t('Modelo','Model'),models.map(x=>[x,modelName(x)]),model)}</div></div>`;
 const foot=details(t('Como ler estes valores','About these figures'),`<p>${hint} ${t('A diferença é a previsão menos a observação. O erro médio absoluto ignora o sinal.','The difference is forecast minus observed. Mean absolute error ignores the sign.')}</p><p>${t('Na tabela, todos os modelos são avaliados nos mesmos dias. Dias sem valores ficam de fora.','The table compares all models on the same dates. Missing readings are excluded.')}</p>`);
 const changes=`<div class="tools">${pub?go('skill',t('Consultar reconstrução','View reconstruction'),{mode,origin:'runs',variable:key,day:mode==='day'?day:'',lead:initial,model:model==='local'?'best_match':model},'pill'):''}${day&&dates.length&&day!==dates.at(-1)?go('skill',t('Último dia disponível','Latest available day'),{origin,variable:key,day:dates.at(-1),model},'pill'):''}</div>`;
 if(mode==='day'){
   const single=leadList.slice().reverse().map(l=>{const r=sets[l].rows.find(r=>r.date===day);return {x:-Number(l),date:day,lead:l,pred:num(r?.[model]),obs:num(r?.obs),issued:r?.issued}});
   const hits=single.filter(r=>valid(r.pred)&&valid(r.obs));
   const dateToolbar=`<div class="toolbar"><div class="tools"><label class="picker"><span>${t('Dia observado','Observed date')}</span><input type="date" data-set="day" value="${day||''}" max="${shift(today(),-1)}"></label>${day?jumpDay(day,t('No calendário','In calendar')):''}</div>${share()}</div>`;
   if(!hits.length)return [hd+dateToolbar+empty(pub?t('Sem previsão publicada e verificada para esta escolha.','No published, verified forecast for this selection.'):t('Sem pares para esta escolha.','No matching observations.'),changes)+foot];
   const observed=hits.at(-1).obs;
   single.forEach(r=>{r.obs=observed;r.iso=day+' D-'+r.lead});
   const initialRow=hits.find(r=>r.lead===initial)||hits.at(-1);
   const dial=`<div class="rewind panel"><div class="dial"><div class="over">${date(day,true)} · ${varLabel}</div><h2>${t('O que se previa?','What was forecast?')}</h2>
   <div class="tape" role="group" aria-label="${t('Antecedência','Lead time')}">${single.map(r=>`<button data-when="${r.lead}" ${!valid(r.pred)?'disabled':''} aria-pressed="${r===initialRow}"><span>${leadLabel(r.lead)}</span><b>${val(r.pred,u)}</b></button>`).join('')}</div>
   <div class="tapefoot"><span>${t('Mais cedo','Earlier')}</span><span>${t('Véspera','Day before')} →</span></div></div>
   <div class="reveal" aria-live="polite" id="v-reveal"></div></div>`;
   const o={rows:single,series:[serie('pred',modelName(model),u),serie('obs',t('Observado','Observed'),u,slate[1],'dash')],title:t('Até à véspera','Up to the day before'),initial:single.indexOf(initialRow),axis:r=>'D−'+r.lead,stamp:r=>leadsText(r.lead),source:pub?t('Publicado · arquivo local','Published · local archive'):'Open-Meteo Previous Runs',stale:d?.stale,
    extra:r=>`<div class="inside">${r.issued?esc(timestamp(r.issued))+' · ':''}${verdict(valid(r.pred)?r.pred-r.obs:null,u)}</div>`,
    sync:(r,i,save)=>{
     for(const b of $$('[data-when]'))b.setAttribute('aria-pressed',String(b.dataset.when===r.lead));
     $('#v-reveal').innerHTML=`<div class="over">${t('A estação mediu','The station measured')}</div><strong>${val(observed,u)}</strong><span>${leadsText(r.lead)} · ${valid(r.pred)?verdict(r.pred-observed,u):t('Sem previsão','No forecast')}</span>`;
     if(save)urlSet({day,lead:r.lead});
    }};
   return [hd+dateToolbar+dial+plotBox(o)+foot,()=>{chart(o);for(const b of $$('[data-when]'))on(b,'click',()=>urlSet({day,lead:b.dataset.when,i:-Number(b.dataset.when),l:'',r:'',a:''},true))}];
 }
 const span=choice(params.span,['30','90','365','all'],'90'),last=dates.at(-1),first=span!=='all'&&last?shift(last,1-Number(span)):'';
 const cut=verification(d,origin,key,+initial,model,first,last);
 const rows=cut.rows.filter(r=>valid(r[model]));
 const toolbar=`<div class="toolbar">${seg('lead',leadList.map(l=>[l,leadLabel(l)]),initial,t('Antecedência','Lead time'))}${select('span',t('Período','Period'),[['30',t('30 dias','30 days')],['90',t('90 dias','90 days')],['365',t('365 dias','365 days')],['all',t('Arquivo','Archive')]],span)}</div>`;
 if(!rows.length)return [hd+toolbar+empty(t('Sem previsões verificadas neste intervalo.','No verified forecasts for this period.'),changes)+foot];
 const score=`<div class="stats panel">${card(t('Erro médio absoluto','Mean absolute error'),val(cut.mae,u,2),modelName(model))}${card(t('Desvio médio','Mean bias'),diff(cut.bias,u,2),cut.bias>0?t('Acima do observado','Overprediction'):cut.bias<0?t('Abaixo do observado','Underprediction'):t('Sem desvio médio','No average bias'))}${card(t('Dias avaliados','Verified days'),rows.length,date(rows[0].date)+' – '+date(rows.at(-1).date,true))}${key==='precip'?card(t('Dias de chuva previstos','Wet days detected'),cut.hits+' / '+cut.wet,'≥ 1 mm · '+cut.falseAlarms+' '+t('falsos alarmes','false alarms')):''}</div>`;
 const o={rows,series:[serie('pred',modelName(model),u),serie('obs',t('Observado','Observed'),u,slate[1],'dash')],title:varLabel+' · '+leadsText(initial),step:dayMs,axis:r=>date(r.date),stamp:r=>date(r.date,true),extra:r=>`<div class="inside">${verdict(r.err,u)}</div>`+anchor('skill',t('Recuar na previsão','Rewind this forecast'),{mode:'day',day:r.date,variable:key,model,origin,lead:initial}),source:hint,stale:d?.stale};
 const ranking=`<section class="panel padded"><div class="phead"><h2>${t('Comparação nos mesmos dias','Like-for-like comparison')}</h2><span class="fine">${cut.common} ${t('dias em comum','matched days')}</span></div>${cut.common?table([t('Modelo','Model'),t('Erro médio absoluto','Mean absolute error'),t('Desvio médio','Mean bias')],cut.table.map(r=>[go('skill',modelName(r.model),{mode,origin,variable:key,model:r.model,lead:initial,span},'quiet'),val(r.mae,u,2),diff(r.bias,u,2)])):empty(t('Sem dias comuns a todos os modelos.','No days shared by all models.'))}</section>`;
 return [hd+toolbar+score+plotBox(o)+ranking+foot,()=>chart(o)];
}


function measureList(isDay){
 const z=(k,pt,en,u='°C',type='line',dec=1)=>serie(k,t(pt,en),u,slate[0],type,dec);
 return isDay?[
 z('tmean','Temperatura média','Mean temperature'),z('tmax','Temperatura máxima','High temperature'),z('tmin','Temperatura mínima','Low temperature'),z('rain_mm','Precipitação','Precipitation','mm','bar'),z('wind_gust_max','Rajada máxima','Peak gust','km/h'),z('wind_avg_max','Maior vento médio','Highest mean wind','km/h'),z('wind_run','Percurso do vento','Wind run','km'),z('hum_max','Humidade máxima','Maximum humidity','%'),z('hum_min','Humidade mínima','Minimum humidity','%'),z('press_max','Pressão máxima','High pressure','hPa'),z('press_min','Pressão mínima','Low pressure','hPa'),z('solar_max_day','Radiação máxima','Peak irradiance','W/m²'),z('uv_max_day','Índice UV máximo','Peak UV index',''),z('sunshine_hours','Horas de sol','Sunshine','h','bar'),z('et_mm','Evapotranspiração','Evapotranspiration','mm','bar',2),z('chill_hours_daily','Horas de frio','Chill hours','h','bar'),z('heating_degree_days','Graus-dia de aquecimento','Heating degree days','°C·d'),z('cooling_degree_days','Graus-dia de arrefecimento','Cooling degree days','°C·d')
 ]:[
 z('temp','Temperatura','Temperature'),z('dew','Ponto de orvalho','Dew point'),z('feelslike','Sensação térmica','Feels like'),z('apparent','Temperatura aparente','Apparent temperature'),z('rain_mm','Precipitação','Precipitation','mm','bar',2),z('rain_rate','Intensidade da chuva','Rain rate','mm/h'),z('rain_cumulative','Chuva acumulada','Cumulative rain','mm'),z('hum','Humidade','Humidity','%','line',0),z('pressure','Pressão','Pressure','hPa'),z('wind_avg','Vento','Wind','km/h'),z('wind_gust','Rajada','Wind gust','km/h'),z('solar','Radiação','Irradiance','W/m²','line',0),z('solar_max','Radiação potencial','Potential radiation','W/m²','line',0),z('uv','Índice UV','UV index',''),z('heat_index','Índice de calor','Heat index'),z('wind_chill','Arrefecimento pelo vento','Wind chill'),z('inside_hum','Humidade interior','Indoor humidity','%')];
}
const pairKeys={temp:'tmean',wind_avg:'wind_avg_max',wind_gust:'wind_gust_max',solar:'solar_max_day',uv:'uv_max_day',hum:'hum_max',pressure:'press_max'};
function related(key,day){return day?pairKeys[key]||key:Object.keys(pairKeys).find(k=>pairKeys[k]===key)||key}
const periods=()=>[['24h','24 h'],['7d',t('7 dias','7 days')],['30d',t('30 dias','30 days')],['90d',t('90 dias','90 days')],['year',t('Este ano','This year')],['all',t('Tudo','All')],['custom',t('Datas','Dates')]];
async function exploreView(){
 const period=choice(params.period,periods().map(p=>p[0])),isDay=!['24h','7d','30d'].includes(period);
 const data=await get(isDay?dailyFile:'/graficos/period-'+period+'.json');
 const all=records(data?.samples,isDay),last=all.at(-1)?.date||today();
 const from=isISO(params.from)?params.from:shift(last,-30),to=isISO(params.to)?params.to:last;
 const low=period==='year'?today().slice(0,4)+'-01-01':period==='90d'?shift(last,-89):period==='custom'?from:'';
 const rows=all.filter(r=>!isDay||(!low||r.date>=low)&&(period!=='custom'||r.date<=to));
 const measures=measureList(isDay),key=related(params.metric,isDay),compare=related(params.compare,isDay);
 const m=measures.find(z=>z.k===key)||measures[0],other=measures.find(z=>z.k===compare&&z.k!==m.k);
 const series=[m];if(other)series.push({...other,color:slate[1],type:other.type==='bar'&&m.type==='bar'?'dash':other.type});
 const pre=head(t('Gráficos','Charts'),'Ranhados · '+t('Observações','Observations'),share())+
 `<div class="toolbar">${seg('period',periods(),period,t('Período','Period'),'tab')}${period==='custom'?`<div class="tools">${[['from',t('Desde','From'),from],['to',t('Até','To'),to]].map(([k,l,v])=>`<label class="picker"><span>${l}</span><input type="date" data-set="${k}" value="${v}"></label>`).join('')}</div>`:''}</div>
 <div class="toolbar measures"><div class="tools">${select('metric',t('Medição','Measure'),measures.map(x=>[x.k,x.label]),m.k)}${select('compare',t('Comparar com','Compare with'),[['',t('Sem comparação','No comparison')],...measures.filter(s=>s.k!==m.k).map(x=>[x.k,x.label])],other?.k||'')}</div><span class="fine">${isDay?t('Valores diários','Daily data'):valid(data?.bucket_minutes)?data.bucket_minutes+' min':''} · ${rows.length} ${t('leituras','readings')}</span></div>`;
 if(!rows.length)return [pre+empty(period==='custom'&&from>to?t('A data inicial é posterior à data final.','Start date is after end date.'):t('Sem dados para estas datas.','No data for these dates.'),go('explore',t('Ver últimas 24 horas','View last 24 hours'),{},'pill'))];
 const step=isDay?dayMs:(data.bucket_minutes||10)*60000;
 const x=stats(rows,m.k,step);
 if(!x.n)return [pre+empty(t('Sem leituras desta variável.','No readings for this measure.'),go('explore',TEMP(),{period},'pill'))];
 const stamp=r=>isDay?date(r.date,true):timestamp(r.x),axis=r=>period==='24h'?hhmm(r.x):period==='7d'?date(r.x)+' '+hhmm(r.x):date(r.x,period==='all');
 const highlight=(j,title)=>`<button data-probe="${j}">${card(title,val(rows[j][m.k],m.unit,m.dec),stamp(rows[j]))}</button>`;
 const mainStat=m.type==='bar'?card(t('Soma disponível','Available sum'),val(x.total,m.unit,m.dec)):m.k==='rain_cumulative'?card(t('Acumulado','Cumulative total'),val(rows[x.last][m.k],m.unit,m.dec)):card(t('Média','Mean'),val(x.mean,m.unit,m.dec));
 const summary=`<div class="stats panel">${highlight(x.lo,t('Menor valor','Lowest'))}${mainStat}${highlight(x.hi,t('Maior valor','Highest'))}${card(t('Cobertura','Coverage'),x.n+' / '+x.expected,x.expected===x.n?t('Sem lacunas internas','No internal gaps'):t('Há leituras em falta','Missing readings'))}</div>`;
 const o={rows,series,step,stamp,axis,title:m.label,source:'Cumulus MX · '+t('Hora de Lisboa','Lisbon time'),stale:data?.stale,extra:(r,idx,visible)=>{
   const d=r.date||lisbon(r.x).slice(0,10),i=rows.indexOf(r);
   if(isDay)return `<div class="nextlinks">${jumpDay(d)}${reverseLink(d,m.k==='rain_mm'?'precip':m.k==='tmin'?'tmin':'tmax')}</div>`;
   const before=rows[nearest(rows,r.x-3600000)],ok=Math.abs(r.x-3600000-before.x)<step*.49&&before!==r;
   const txt=visible.includes(m.k)&&ok&&valid(before[m.k])&&valid(r[m.k])&&m.type!=='bar'?`<div class="inside">${diff(r[m.k]-before[m.k],m.unit,m.dec)} ${t('numa hora','in an hour')}</div>`:'';
   return txt+(period==='24h'?anchor('explore',t('Ver sete dias','View seven days'),{period:'7d',metric:m.k,compare:other?.k,i:r.x}):d<today()?jumpDay(d):'');
 }};
 return [pre+plotBox(o)+summary+`<div class="toolbar">${m.k.startsWith('wind')?anchor('observatory',t('Rosa dos ventos','Wind rose')):''}${anchor('year',t('Percorrer o ano','Explore the year'))}${anchor('skill',t('Previsão e realidade','Forecast vs actual'))}</div>`,()=>chart(o)];
}


function weeklyForecast(list){
 const numbers=list.flatMap(r=>[r.temperature_2m_max,r.temperature_2m_min]).filter(valid).map(Number);
 const low=Math.min(...numbers),high=Math.max(...numbers),Y=v=>high===low?56:30+(high-v)*53/(high-low);
 function part(rows){
 const w=rows.length*160,ks=['temperature_2m_max','temperature_2m_min'];
 const trace=ks.map((k,j)=>rows.map((r,i)=>{
   const x=i*160+80,c=j?'#306FA2':'#A54D35',v=r[k],other=rows[i+1]?.[k];if(!valid(v))return '';
   const y=Y(v);
   return (valid(other)?`<path stroke="${c}" stroke-width="2" fill="none" d="M${x} ${y} C${x+68} ${y} ${x+92} ${Y(other)} ${x+160} ${Y(other)}"/>`:'')+`<circle cx="${x}" cy="${y}" r="4" fill="${c}" stroke="white"/>`;
 }).join('')).join('');
 return `<div class="wk" style="--ndays:${rows.length}"><svg class="wk-line" viewBox="0 0 ${w} 114" aria-hidden="true" preserveAspectRatio="none">${trace}</svg>${rows.map(r=>go('forecast',`<strong>${r.time===today()?dayName(r.time):locDate(r.time,{weekday:'long'})}</strong><small>${locDate(r.time,{day:'2-digit',month:'2-digit'})}</small><div class="wk-weather">${wx(r.weather_code)}<small>${weatherText(r.weather_code)}</small></div><div class="wk-temp">${ks.map((k,j)=>`<b style="top:${valid(r[k])?Y(r[k]):j?83:30}px">${val(r[k],'°',0)}</b>`).join('')}</div>
  <div class="rainline">${icon('precipitacao')}${val(r.precipitation_probability_max,'%',0)} · ${val(r.precipitation_sum,'mm')}</div>
  <div class="windline">${direction(r.wind_direction_10m_dominant)} ${val(r.wind_gusts_10m_max,'km/h',0)} · UV ${f(r.uv_index_max,0)}</div>`,{day:r.time},'wk-day'+(r.time===today()?' current':''))).join('')}</div>`;
 }
 if(list.length===15)return [0,5,10].map(i=>part(list.slice(i,i+5))).join('');
 return part(list.slice(0,7))+(list.length>7?part(list.slice(7)):'');
}
function lightCamera(){
 if(demo)return `<div class="nocam">${icon('camara')}${t('Câmara disponível no site','Webcam available on the live site')}</div>`;
 return `<img data-webcam class="shot" alt="${t('Câmara de Ranhados','Ranhados webcam')}" src="${cameraURL()}"><span class="nocam" hidden>${t('Sem imagem recente','No recent picture')}</span>`;
}
function adjustCamera(){
 const img=$('[data-webcam]');if(!img)return;
 const toggle=b=>{img.hidden=b;img.nextElementSibling.hidden=!b};
 on(img,'load',()=>toggle(false));on(img,'error',()=>toggle(true));
 if(img.complete)toggle(!img.naturalWidth);
}
function extremesToday(cur,rows,metric){
 const d=visibleNow(cur);
 if(!valid(d.temp)||![d.tempTH,d.tempTL].some(z=>valid(z)&&Math.abs(+z)<=60))return '';
 return [['tempTH','TtempTH',t('Máxima de hoje','Today’s high'),'warm'],['tempTL','TtempTL',t('Mínima de hoje','Today’s low'),'cool']].filter(([k])=>valid(d[k])&&Math.abs(+d[k])<=60).map(([k,h,label,c])=>{
   const time=String(d[h]||'').trim().match(/^(\d{1,2}):(\d\d)/);
   let pos=-1;
   if(time&&valid(d[k])&&!oldObservation(cur)){
      const mins=x=>+x.slice(11,13)*60+Number(x.slice(14,16));
      const target=Number(time[1])*60+Number(time[2]);
      let best=16;rows.forEach((r,i)=>{const s=lisbon(r.x),delta=Math.abs(mins(s)-target);if(s.slice(0,10)===today()&&valid(r.temp)&&delta<best){best=delta;pos=i}});
   }
   const name=oldObservation(cur)?(c==='warm'?t('Máxima guardada','Saved high'):t('Mínima guardada','Saved low')):label;
   const body=`<span>${name}${pos>=0?' ↘':''}</span><b>${val(d[k],'°C')}</b><small>${esc(time?.[0]||'—')}</small>`;
   return pos<0?`<div class="extreme ${c}">${body}</div>`:`<button class="extreme ${c}" data-ext="${rows[pos].x}" title="${t('Leitura mais próxima no gráfico','Nearest chart reading')}">${body}</button>`;
 }).join('');
}

/* Percorrer os dias na curva sem abrir uma página de cada vez. */
function bindDays(rows){
 const track=$('#v-weekly'),links=$$('.wk-day'),note=$('#v-weekfocus');
 if(!track||!note||!links.length)return;
 let drag=null,skip=false;
 function preview(i){
   const data=rows[i];if(!data)return;
   for(let j=0;j<links.length;j++)links[j].classList.toggle('picked',i===j);
   note.innerHTML=anchor('forecast',date(data.time)+' · '+val(data.temperature_2m_min,'°C')+' – '+val(data.temperature_2m_max,'°C')+' · '+val(data.precipitation_sum,'mm'),{day:data.time});
 }
 function target(e){return links.findIndex(a=>{const b=a.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom})}
 on(track,'dragstart',e=>e.preventDefault());
 on(track,'pointerdown',e=>{if(e.button===0){skip=false;drag={x:e.clientX,y:e.clientY,moved:false}}});
 on(track,'pointermove',e=>{
   if(!drag||e.buttons===0)return;
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
   if(!drag.moved){drag.moved=true;track.setPointerCapture?.(e.pointerId)}
   preview(target(e));
 });
 on(track,'pointerup',e=>{if(drag?.moved){skip=true;preview(target(e));setTimeout(()=>{skip=false},200)}drag=null});
 on(track,'pointercancel',()=>{drag=null});
 on(track,'click',e=>{if(skip){e.preventDefault();e.stopPropagation();skip=false}},true);
 for(let i=0;i<links.length;i++)on(links[i],'keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const ix=keep(i+(e.key==='ArrowRight'?1:-1),0,links.length-1);preview(ix);links[ix].focus()}});
}


function instrument(name,d,rows){
 const chart=body=>'<svg class="mbd-mini" viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>';
 if(name==='vento'&&valid(d.bearing)){
    const a=Number(d.bearing);
    return chart('<circle cx="32" cy="32" r="29" fill="#F6F7F1" stroke="#C9D0BD"/>'+Array.from({length:24},(_,i)=>'<path d="M32 3v'+(i%6?3:6)+'" transform="rotate('+i*15+' 32 32)" stroke="#859171"/>').join('')+'<g transform="rotate('+a+' 32 32)"><path fill="#67713C" d="M32 9L38 34L32 32L26 34Z"/><path fill="#033F56" d="M32 55L26 34L32 32L38 34Z"/><circle fill="white" cx="32" cy="32" r="2.5"/></g>');
 }
 if(name==='humidade'&&valid(d.hum)&&d.hum>=0&&d.hum<=100){
    return chart('<circle cx="32" cy="32" r="24" fill="none" stroke="#E9ECDE" stroke-width="6"/><circle cx="32" cy="32" r="24" fill="none" stroke="#67713C" stroke-width="6" transform="rotate(-90 32 32)" stroke-dasharray="'+(1.50796*Number(d.hum))+' 151"/><path d="M32 20Q16 41 32 42Q48 41 32 20Z" fill="none" stroke="#033F56" stroke-width="2.8"/>');
 }
 if(name==='indice-uv'&&valid(d.UV)){
    const u=Math.max(0,Math.min(11,Number(d.UV)));
    return chart(Array.from({length:11},(_,i)=>'<rect x="'+(i*5.7+1)+'" y="30" width="4" height="14" rx="1.5" fill="'+(i<Math.round(u)?'#67713C':'#DFE4D2')+'"/>').join('')+'<path d="M-4 21H4L0 27Z" fill="#033F56" transform="translate('+(4+u*5)+',0)"/>');
 }
 let values=[];
 if(name==='precipitacao')values=rows.map(r=>r.rain_mm);
 if(name==='rajada'||name==='pressao')values=rows.map(p=>p[name==='rajada'?'wind_gust':'pressure']);
 const v=values.slice(-12);
 if(v.length<2||!v.every(valid))return '';
 const max=Math.max(...v),min=name==='pressao'?Math.min(...v):0;
 const x=i=>(4+56*i/(v.length-1)).toFixed(1),y=t=>max===min?33:51-(t-min)/(max-min)*36;
 if(name==='pressao')return chart('<polyline fill="none" stroke="#67713C" stroke-width="2.4" points="'+v.map((t,i)=>x(i)+','+y(t)).join(' ')+'"/><circle cx="60" cy="'+y(v.at(-1))+'" r="3" fill="#67713C"/>');
 return chart(v.map((t,i)=>'<path stroke="'+(name==='rajada'?'#67713C':'#23768E')+'" stroke-linecap="round" stroke-width="3.3" d="M'+x(i)+' 51V'+(max>0?y(t):51)+'"/>').join(''));
}

/* Curvas diárias alinhadas pela data de Lisboa. Best Match é uma combinação. */
const fcCatalog=()=>[
 ['ecmwf','#05445b'],['gfs','#b45432'],['aifs','#657634'],['icon','#73518b'],['arpege','#168789'],['primary','#7d7061']
];
function fcTabs(mode,day){
 return `<nav class="c-nav" aria-label="${label('forecast')}">${[['models',t('Modelos · 15 dias','Models · 15 days')],['hourly',t('Hora a hora','Hourly')]].map(([k,l])=>go('forecast',l,{panel:k,day,model:k==='hourly'?params.model:''},k===mode?'picked':'')).join('')}${go('skill',t('Acerto da previsão','Forecast accuracy'),{mode:'period'})}</nav>`;
}
const fcParams=()=>[['temperature_2m_max',TMAX(),'°C'],['temperature_2m_min',TMIN(),'°C'],['precipitation_sum',RAIN(),'mm'],['wind_speed_10m_max',t('Vento máximo','Max wind'),'km/h'],['wind_gusts_10m_max',t('Rajada','Gust'),'km/h']];
function modelView(fc){
 const top=head(label('forecast'),t('Ranhados · Hora de Lisboa','Ranhados · Lisbon time'),share());
 const fields=fcParams(),field=choice(params.variable,fields.map(x=>x[0])),[,name,u]=fields.find(x=>x[0]===field);
 const models=fcCatalog().map(([k,color])=>{
   const m=k==='primary'?fc?.primary:fc?.models?.[k];
   const days=dailyForecast(m).filter(r=>r.time<=shift(today(),14)&&valid(r[field]));
   return {k,color,label:k==='ecmwf'&&m?.model_id==='ecmwf_ifs025'?'IFS 0,25°':modelName(k),data:new Map(days.map(r=>[r.time,+r[field]])),last:days.at(-1)?.time};
 });
 const available=models.filter(m=>m.last),pref=(params.show||'ecmwf,gfs,aifs,icon,arpege').split(',');
 let chosen=available.filter(m=>pref.includes(m.k));
 if(!chosen.length)chosen=available.filter(m=>m.k!=='primary');
 if(!chosen.length)chosen=available.slice(0,1);
 const horizon=choice(params.horizon,['15','7']);
 const dirs=Array.from({length:+horizon},(_,j)=>shift(today(),j));
 const rows=dirs.map((d,i)=>{
   const row={x:i,date:d,iso:d};
   chosen.forEach(m=>row[m.k]=m.data.get(d)??null);
   const usable=chosen.filter(m=>m.k!=='primary'&&valid(row[m.k])).sort((a,b)=>row[a.k]-row[b.k]);
   row.count=usable.length;row.range=usable.length>=2?row[usable.at(-1).k]-row[usable[0].k]:null;
   row.lo=usable[0]?.label;row.hi=usable.at(-1)?.label;
   return row;
 });
 const initial=Math.max(0,dirs.indexOf(params.day));
 const tabs=fcTabs('models',dirs[valid(params.i)?keep(Math.round(+params.i),0,rows.length-1):initial]);
 const switcher=`<div class="toolbar">${seg('variable',fields,field,t('Variável','Variable'),'tab')}${seg('horizon',[['7',t('7 dias','7 days')],['15',t('15 dias','15 days')]],horizon,t('Horizonte','Horizon'))}</div>`;
 if(!chosen.length)return [top+tabs+switcher+empty(t('Sem previsões para esta variável.','No forecasts for this variable.'))];
 const cols=chosen.map(m=>serie(m.k,m.label,u,m.color,m.k==='primary'?'dash':'line'));
 const picks=`<div class="model-keys">${models.map(m=>{
   const isOn=chosen.includes(m),disabled=!m.last||isOn&&chosen.length===1;
   const val=(isOn?chosen.filter(o=>o!==m):chosen.concat(m)).map(x=>x.k).join(',');
   return `<button data-choose="show" value="${val}" aria-pressed="${isOn}" style="--mc:var(--m-${m.color.slice(1).toLowerCase()},${m.color})" ${disabled?'disabled':''}><span></span><b>${m.label}</b><small>${m.last?t('até ','to ')+date(m.last):t('Sem dados','No data')}</small></button>`;
 }).join('')}</div>`;
 const validRanges=rows.filter(r=>valid(r.range));
 const biggest=validRanges.slice().sort((a,b)=>b.range-a.range)[0];
 const rangeHeading=t('Diferença entre modelos','Model spread');
 const spread=biggest?`<section class="panel padded"><div class="phead"><h2>${rangeHeading}</h2><span class="fine">${t('Maior diferença','Widest spread')} · ${date(biggest.date)} · ${val(biggest.range,u)}</span></div>
 <div class="dayspread" style="--size:${rows.length}">${rows.map(r=>`<button data-probe="${r.x}" aria-label="${date(r.date)} · ${val(r.range,u)}" ${!valid(r.range)?'disabled':''}><b>${valid(r.range)?f(r.range):'–'}</b><span><i style="height:${valid(r.range)?Math.max(3,r.range/(biggest.range||1)*100):0}%"></i></span><small>${r.date.slice(8)}</small></button>`).join('')}</div>
 <p class="fine">${t('Maior menos menor valor diário. O Best Match combina modelos e fica fora deste cálculo.','Daily high-to-low spread across models. Best Match blends forecasts and is excluded.')}</p></section>`:'';
 const o={rows,series:cols,title:name+' · '+u,stamp:r=>dayName(r.date)+' · '+date(r.date),axis:r=>date(r.date),initial,step:1,hideKey:true,pre:picks,
 source:'Open-Meteo'+(fc?.last_success_utc||fc?.generated_utc?' · '+timestamp(fc.last_success_utc||fc.generated_utc):''),stale:fc?.stale,
 extra:r=>`<div class="inside">${valid(r.range)?rangeHeading+' <b>'+val(r.range,u)+'</b><small>'+r.lo+' ↔ '+r.hi+' · '+r.count+t(' modelos',' models')+'</small>':t('Sem par para comparar.','No pair to compare.')}</div>${anchor('forecast',t('Hora a hora','Hourly'),{day:r.date,panel:'hourly'})}`,
 sync:r=>{for(const el of $$('.dayspread [data-probe]'))if(el.parentElement?.classList.contains('dayspread'))el.classList.toggle('picked',String(r.x)===el.dataset.probe);
 const tab=$('.c-nav [href*="panel=hourly"]');if(tab)tab.href=link('forecast',{panel:'hourly',day:r.date})}};
 const notes=details(t('Modelos e horizontes','Models and horizons'),`<p>${t('Os 15 dias incluem hoje. IFS e GFS são modelos físicos. AIFS usa inteligência artificial. ICON e ARPEGE Europa dão outra perspetiva nos primeiros dias. Cada linha acaba na última data com valor para a variável escolhida.','The 15 days include today. IFS and GFS are physics-based models. AIFS uses AI. ICON and ARPEGE Europe add short-range forecasts. Each line ends at the last available value for that variable.')}</p><p>${t('As previsões vêm do Open-Meteo. Quanto mais próximos estiverem os modelos, menor é a dispersão. Podem coincidir e mesmo assim falhar.','Forecasts via Open-Meteo. A small spread indicates similar forecasts. The models may agree and still be wrong.')}</p>`);
 return [top+tabs+switcher+plotBox(o)+spread+notes+`<div class="toolbar">${anchor('skill',t('Acerto em Ranhados','Accuracy in Ranhados'),{mode:'period',variable:field==='precipitation_sum'?'precip':field==='temperature_2m_min'?'tmin':'tmax'})}${anchor('radar','Radar')}</div>`,()=>chart(o)];
}


const dailyForecast=m=>columns(m?.daily).filter(r=>isISO(r.time)&&r.time>=today()).slice(0,15);
function strip(list,sel,model='primary'){
 return `<div class="forecaststrip" id="v-fdays">${list.map(r=>go('forecast',`<strong>${dayName(r.time)}</strong><small>${date(r.time)}</small>${wx(r.weather_code)}<div class="temps"><b>${val(r.temperature_2m_max,'°',0)}</b><b>${val(r.temperature_2m_min,'°',0)}</b></div><span>${valid(r.precipitation_probability_max)?val(r.precipitation_probability_max,'%',0):val(r.precipitation_sum,'mm')}</span>`,{day:r.time,model,metric:page==='forecast'?params.metric:null},'forecastday'+(sel===r.time?' selected':''))).join('')}</div>`;
}
const oldObservation=cur=>!cur||cur.available===false||cur?.stale||(!demo&&!navigator.onLine)||(cur?.generated_utc&&+now()-Date.parse(cur.generated_utc)>20*60000);
function visibleNow(cur){
 const d={...(cur?.data||{})};
 const alarm=x=>/^(true|on|yes|1(?:\.0+)?)$/i.test(String(x).trim());
 const localDay=String(d.date||'').trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2}|\d{4})$/);
 const stamp=localDay?(localDay[3].length===2?'20':'')+localDay[3]+'-'+localDay[2].padStart(2,'0')+'-'+localDay[1].padStart(2,'0'):d.date;
 const at=String(d.timehhmmss||'').match(/^(\d{1,2}):(\d\d)/);
 const minute=s=>Date.parse(s+'Z')/60000;
 const age=isISO(stamp)&&at?minute(lisbon(now()))-minute(stamp+'T'+at[1].padStart(2,'0')+':'+at[2]):null;
 const zero=v=>typeof v==='number'?v===0:typeof v==='string'&&/^[+-]?0+(?:[.,]0+)?$/.test(v.trim());
 const bad=zero(d.temp)&&zero(d.hum)||oldObservation(cur)||cur?.thermal_unavailable||cur?.thermal_maintenance||alarm(d.DataStopped)||alarm(d.SensorContactLost)||!valid(d.temp)||Math.abs(d.temp)>60||age!==null&&(!valid(age)||age>20||age< -5);
 if(bad&&zero(d.hum))delete d.hum;
 if(bad)for(const k of ['BlackGlobeTemp','WetBulbGlobeTemp','WBGTlevel','temp','tempTH','tempTL','TtempTH','TtempTL','feelslike','apptemp','dew','wchill','heatindex','humidex','cloudbasevalue','ET','chillhoursToday','avgtemp'])delete d[k];
 return d;
}
function direction(v){return valid(v)?windNames()[(Math.round(+v/22.5)%16+16)%16]:'—'}
function valuesNow(cur,fc,rows){
 const hour=lisbon(now()).slice(0,13);
 const sky=columns(fc?.primary?.hourly).find(x=>x.time.slice(0,13)===hour)||{};
 const code=sky.weather_code;
 const d=visibleNow(cur);
 const tiles=[['vento','wind_avg',t('Vento','Wind'),d.wspeed,'km/h',1,direction(d.bearing)+' · 10 min '+val(d.wgust,'km/h')],['humidade','hum',t('Humidade','Humidity'),d.hum,'%',0,valid(d.dew)?t('Orvalho ','Dew point ')+val(d.dew,'°C'):''],['precipitacao','rain_mm',t('Chuva hoje','Rain today'),d.rfall,'mm',1,t('Última hora ','Last hour ')+val(d.rhour,'mm')],['pressao','pressure',t('Pressão','Pressure'),d.press,'hPa',1,diff(d.presstrendval,'hPa')+' · 3 h'],['rajada','wind_gust',t('Rajada máxima','Peak gust'),d.wgustTM,'km/h',1,d.TwgustTM||t('Hoje','Today')],['indice-uv','uv',t('Índice UV','UV index'),d.UV,'',1,val(d.SolarRad,'W/m²',0)]];
 return `<article class="hero"><div class="over">${oldObservation(cur)?t('Última leitura','Latest reading'):t('Agora','Now')} · ${esc(String(d.timehhmmss||'—').slice(0,5))}</div><div class="sky" title="${t('Estado do céu estimado pelo modelo','Sky conditions estimated by the model')}">${wx(code,sky.is_day)}</div>${valid(d.temp)?`<div class="mainnum">${f(d.temp)}<sup>°C</sup></div>
 <div class="feel">${valid(d.rrate)&&d.rrate>0?t('A chover','Raining'):valid(code)?weatherText(code):t('Temperatura do ar','Air temperature')}</div>
 <div class="highlow">${valid(d.feelslike)?t('Sensação térmica de ','Feels like ')+val(d.feelslike,'°C'):''}</div>`:`<div class="no-temp">${cur?.thermal_maintenance?t('Termómetro em manutenção','Thermometer under maintenance'):t('Temperatura indisponível','Temperature unavailable')}</div>`}</article>
 <div class="panel instrument">${tiles.map(([ic,k,l,v,u,n,extra])=>go('explore',`<div>${icon(ic)}${l}</div><b>${f(v,n)} <small>${valid(v)?u:''}</small></b><small>${esc(extra)}</small>${valid(v)?instrument(ic,d,rows):''}`,{metric:k})).join('')}</div>`;
}
function skyNote(list){
 const time=lisbon(now()).slice(0,13),items=list.filter(x=>x.time.slice(0,13)>=time).slice(0,12);
 const wet=items.find(r=>valid(r.precipitation)&&+r.precipitation>=.1);
 if(wet)return t('Chuva prevista às ','Rain forecast at ')+wet.time.slice(11,16)+' · '+val(wet.precipitation,'mm');
 const available=items.filter(r=>valid(r.temperature_2m));
 if(!available.length)return '';
 const high=available.reduce((a,b)=>a.temperature_2m>=b.temperature_2m?a:b);
 return t('Até ','Up to ')+val(high.temperature_2m,'°C')+t(' às ',' at ')+high.time.slice(11,16)+' · '+date(high.time.slice(0,10));
}
async function homeView(){
 let [cur,fc,history]=await Promise.all([get(api('current'),55000),get(api('forecast')),get(api('graph-24h'),55000)]);
 if(demo&&params.avaria==='1')cur={...cur,thermal_maintenance:true};
 if(demo&&params.avaria==='zeros')cur={...cur,data:{...cur.data,temp:0,hum:0,dew:0,feelslike:0,tempTH:0,tempTL:0}};
 const d=visibleNow(cur);
 const rows=records(history?.samples),limit=['14','15'].includes(params.limit)?15:7;
 const metrics=measureList(false).filter(m=>['temp','rain_mm','wind_avg','pressure','hum','solar','uv'].includes(m.k));
 const m=metrics.find(x=>x.k===params.metric)||(valid(d.temp)?metrics[0]:metrics.find(x=>x.k==='rain_mm'))||metrics[0];
 const o={rows,series:[m],step:(history?.bucket_minutes||10)*60000,stamp:r=>timestamp(r.x),axis:r=>hhmm(r.x),title:t('Últimas 24 horas','Last 24 hours'),source:t('Cumulus MX · médias e acumulados por intervalo','Cumulus MX · interval averages and totals'),stale:history?.stale,tools:select('metric',t('Leitura','Measure'),metrics.map(v=>[v.k,v.label]),m.k),extra:r=>'<div class="nextlinks">'+anchor('explore',t('Explorar série','Explore series'),{metric:m.k,i:r.x})+'</div>'};
 const list=dailyForecast(fc?.primary).slice(0,limit),note=skyNote(columns(fc?.primary?.hourly));
 const yesterday=shift(today(),-1);
 const tech=[['temp','Temperatura','Air temperature','°C'],['apptemp','Aparente','Apparent','°C'],['dew','Ponto de orvalho','Dew point','°C'],['wchill','Arrefecimento pelo vento','Wind chill','°C'],['rrate','Intensidade','Rain rate','mm/h'],['rmonth','Chuva no mês','Month rainfall','mm'],['ryear','Chuva no ano','Year rainfall','mm'],['SunshineHours','Horas de sol','Sunshine','h'],['ET','Evapotranspiração','Evapotranspiration','mm'],['cloudbasevalue','Base das nuvens','Cloud base',esc(d.cloudbaseunit||'')],['chillhoursToday','Horas de frio','Chill hours','h']];
 const body=head('Ranhados <small>Mêda · 755 m</small>','',go('status','<i></i><span>'+label('status')+'</span>',{},'service')+go('camera',icon('camara')+label('camera'),{},'action'))+
 `<div class="nowgrid" id="v-now">${valuesNow(cur,fc,rows)}</div><div class="toolbar fine" id="v-asof"><span>Cumulus MX · ${esc(d.date||'—')} ${esc(d.timehhmmss)}</span><span>${t('Nascer','Sunrise')} ${esc(d.sunrise||'—')} &nbsp; ${t('Pôr','Sunset')} ${esc(d.sunset||'—')} &nbsp; ${t('Luz','Daylight')} ${esc(d.daylength||'—')}</span></div>
 <div class="phead"><div class="tools"><h2>${label('forecast')}</h2>${seg('limit',[['7',t('7 dias','7 days')],['15',t('15 dias','15 days')]],limit,label('forecast'))}</div><div class="tools">${anchor('forecast',t('Comparar modelos','Compare models'),{panel:'models'})}${anchor('forecast',t('Hora a hora','Hourly'),{panel:'hourly'})}</div></div>
 <div id="v-weekly">${list.length?weeklyForecast(list):empty(t('Previsão temporariamente indisponível.','Forecast temporarily unavailable.'))}</div>
 <div class="toolbar"><div id="v-weekfocus">${source(esc(note||'Open-Meteo')+' · Best Match',fc?.stale)}</div>${anchor('radar','Radar')}</div>
 <div class="todayline">
 <div class="extremepair" id="v-extremes">${extremesToday(cur,rows,m.k)}</div>
 ${go('camera',lightCamera()+'<strong>'+label('camera')+' ↗</strong>',{},'cameratile')}</div>
 ${plotBox(o)}
 <div class="pairlinks">${go('skill','<small>'+date(yesterday,true)+'</small><b>'+t('A previsão de ontem acertou?','Was yesterday’s forecast right?')+lines('next')+'</b>',{day:yesterday})}${go('year','<small>'+t('Arquivo da estação','Station archive')+'</small><b>'+t('O ano em socalcos','A year in terraces')+lines('next')+'</b>')}</div>
 <div class="bridge-links">${anchor('climate',t('Como está a correr o mês?','How is this month shaping up?'))}${anchor('records',t('Recordes da estação','Station records'))}${anchor('reports',t('Último boletim','Latest report'))}</div>
 <div id="v-extra">${details(t('Mais medições','More measurements'),table([t('Indicador','Measure'),t('Valor','Value')],tech.filter(r=>valid(d[r[0]])).map(([k,a,b,u])=>[t(a,b),val(d[k],u)])))}</div>`;
 return [body,()=>{
 chart(o);adjustCamera();bindDays(list);
 on($('#v-extremes'),'click',e=>{const b=e.target.closest('[data-ext]');if(!b)return;urlSet({metric:'temp',i:b.dataset.ext,a:'',l:'',r:'',ext:'1'},true)});
 if(params.ext==='1'){$('#v-plot')?.scrollIntoView({block:'center'});urlSet({ext:''});if($('#v-tip'))$('#v-tip').textContent=t('Intervalo mais próximo. O cartão mostra o extremo exato.','Closest interval. The card shows the exact extreme.')}
 let cycles=0;
 if(!demo)clock=setInterval(async()=>{
   if(page!=='now'||document.hidden)return;
   const id=epoch;local.delete(api('current'));const latest=await get(api('current'));
   if(id!==epoch)return;
   const c=latest||{...cur,stale:true};const prev=valid(visibleNow(cur).temp);cur=c;
   const safe=visibleNow(c);
   if(prev!==valid(safe.temp)){local.delete(api('graph-24h'));draw(false);return}
   $('#v-now').innerHTML=valuesNow(c,fc,rows);$('#v-extremes').innerHTML=extremesToday(c,rows,m.k);
   $('#v-asof span').textContent='Cumulus MX · '+(c.data?.date||'—')+' '+(c.data?.timehhmmss||'');
   const tb=$('#v-extra .tablewrap');if(tb)tb.outerHTML=table([t('Indicador','Measure'),t('Valor','Value')],tech.filter(r=>valid(safe[r[0]])).map(([k,a,b,u])=>[t(a,b),val(safe[k],u)]));
   const img=$('[data-webcam]');if(img&&cycles%5===4)img.src=cameraURL().replaceAll('&amp;','&');
   if(++cycles>=10&&!valid(params.i)&&!$('.plot.large')&&!$('details[open]')&&!$('#v-surface:hover')&&!$('#v-surface:focus'))draw(false);
 },60000)}];
}
async function forecastView(){
 const fc=await get(api('forecast'));
 if(params.panel==='models'||!params.day&&!params.model&&params.panel!=='hourly')return modelView(fc);
 const models=[['primary',fc?.primary],['ecmwf',fc?.models?.ecmwf],['gfs',fc?.models?.gfs]].filter(x=>dailyForecast(x[1]).length);
 const id=choice(params.model,models.map(x=>x[0])),m=models.find(x=>x[0]===id)?.[1];
 const list=dailyForecast(m),sel=list.find(x=>x.time===params.day)||list[0],day=sel?.time;
 const top=head(label('forecast'),t('Ranhados · Hora de Lisboa','Ranhados · Lisbon time'),select('model',t('Modelo','Model'),models.map(([k])=>[k,modelName(k)]),id))+fcTabs('hourly',day);
 if(!sel)return [top+empty(t('Sem previsão atualizada.','No current forecast.'))];
 const all=columns(m.hourly),rows=all.filter(r=>r.time.startsWith(day)).map((r,j)=>({...r,x:j,iso:r.time}));
 const opts=[serie('temperature_2m',TEMP()),serie('precipitation',RAIN(),'mm',slate[0],'bar'),serie('wind_speed_10m',t('Vento','Wind'),'km/h'),serie('snowfall',t('Neve','Snow'),'cm',slate[0],'bar'),serie('relative_humidity_2m',t('Humidade','Humidity'),'%'),serie('soil_temperature_0cm',t('Solo','Soil')),serie('pressure_msl',t('Pressão','Pressure'),'hPa'),serie('cloud_cover',t('Nuvens','Cloud cover'),'%'),serie('uv_index',t('Índice UV','UV index'),'')].filter(s=>rows.some(r=>valid(r[s.k])));
 const metric=opts.find(s=>s.k===params.metric)||opts[0],series=metric?[metric]:[];
 if(metric?.k==='wind_speed_10m'&&rows.some(r=>valid(r.wind_gusts_10m)))series.push(serie('wind_gusts_10m',t('Rajada','Gust'),'km/h',slate[1]));
 if(metric?.k==='temperature_2m'&&rows.some(r=>valid(r.apparent_temperature)))series.push(serie('apparent_temperature',t('Sensação','Feels like'),'°C',slate[1],'dash'));
 const stamp=r=>r.time.slice(11,16);
 const current=day===today()?rows.findIndex(r=>r.time.slice(11,13)===lisbon(now()).slice(11,13)):12;
 const o={rows,series,stamp,axis:stamp,initial:keep(current,0,Math.max(0,rows.length-1)),title:date(day,true),tools:select('metric',t('Por hora','Hourly'),opts.map(s=>[s.k,s.label]),metric?.k),
 extra:r=>`<div class="condition">${wx(r.weather_code,r.is_day)}${weatherText(r.weather_code)}</div><div class="fine">${RAIN()} · ${val(r.precipitation,'mm')} ${valid(r.precipitation_probability)?' · '+val(r.precipitation_probability,'%',0):''}</div>${valid(r.freezing_level_height)?`<div class="fine">0 °C · ${val(r.freezing_level_height,'m',0)}</div>`:''}`,
 source:'Open-Meteo · '+modelName(id)+(fc.generated_utc?' · '+timestamp(fc.generated_utc):''),stale:fc.stale};
 const compare=models.map(([k,m])=>[k,dailyForecast(m).find(r=>r.time===day)]).filter(x=>x[1]);
 const before=fc.evolution?.days?.[day],delta=before?.temperature_2m_max;
 const sub=id==='primary'&&valid(delta)?t('Revisão da máxima','High revised by')+' '+diff(delta,'°C')+' · '+t('face a ','compared with ')+timestamp(fc.evolution.reference_issued_utc):weatherText(sel.weather_code);
 const body=top+strip(list,day)+`<div class="toolbar fine"><span>${sub}</span>${list.indexOf(sel)>=6?`<span>${t('Tendência a longo prazo','Longer-range outlook')}</span>`:''}${share()}</div>`+
 (series.length?plotBox(o):empty(t('Sem detalhe horário para este dia.','No hourly data for this day.')))+
 `<div class="stats panel">${card(RAIN(),val(sel.precipitation_sum,'mm'),valid(sel.precipitation_probability_max)?val(sel.precipitation_probability_max,'%',0):'')}${card(t('Rajada','Gust'),val(sel.wind_gusts_10m_max,'km/h',0),direction(sel.wind_direction_10m_dominant))}${valid(sel.snowfall_sum)?card(t('Neve','Snow'),val(sel.snowfall_sum,'cm')):''}${valid(sel.sunshine_duration)?card(t('Horas de sol','Sunshine'),val(sel.sunshine_duration/3600,'h')):''}</div>`+
 details(t('Comparar modelos','Compare models'),table([t('Modelo','Model'),TMIN(),TMAX(),RAIN(),t('Rajada','Gust')],compare.map(([key,r])=>[go('forecast',modelName(key),{model:key,day},'quiet'),val(r.temperature_2m_min,'°C'),val(r.temperature_2m_max,'°C'),val(r.precipitation_sum,'mm'),val(r.wind_gusts_10m_max,'km/h',0)])))+
 details(t('Manhã, tarde e noite','Morning, afternoon and evening'),table([t('Hora','Time'),TEMP(),RAIN(),t('Vento','Wind'),t('Neve','Snow')],rows.filter(r=>[9,15,21].includes(+r.time.slice(11,13))).map(r=>[stamp(r),val(r.temperature_2m,'°C'),val(r.precipitation,'mm'),val(r.wind_speed_10m,'km/h'),val(r.snowfall,'cm')])))+
 `<div class="toolbar">${anchor('skill',t('Consultar o acerto do modelo','Check model accuracy'),{mode:'period',model:id==='primary'?'best_match':id,lead:leadList.includes(String(days(today(),day)-1))?String(days(today(),day)-1):'1'})}${anchor('radar','Radar')}</div>`;
 return [body,()=>{if(series.length)chart(o);const current=$('.forecastday.selected'),rail=$('#v-fdays');if(current&&rail)rail.scrollLeft=Math.max(0,current.offsetLeft-rail.offsetLeft-rail.clientWidth*.35)}];
}


/* Dados de apoio aos boletins. A série oficial não recebe estimativas. */
const bWater=k=>['precip_mm','rain_days','rain_gt_10','rain_gt_20','rain_gt_30'].includes(k);
const bStar=(v,partial,n=1)=>valid(v)?f(v,n)+(partial?'*':''):'—';
const bDays=(n,d)=>f(n,0)+'/'+f(d,0)+t(' dias',' days');
const bRainMetrics=pp=>({precip_mm:+bSum(pp).toFixed(2),rain_days:pp.filter(z=>z>=1).length,
 rain_gt_10:pp.filter(z=>z>10).length,rain_gt_20:pp.filter(z=>z>20).length,rain_gt_30:pp.filter(z=>z>30).length});
function bRainInfo(r,rows){
 const pp=bNum(rows,'rain_mm'),logged=rows.filter(z=>z.logged),base=bNum(logged,'rain_mm'),o=r?.observed||{};
 const aligned=!!r&&r.days_expected===rows.length&&logged.length===r.days_available&&base.length===logged.length&&
  (!logged.length||valid(o.precip_mm)&&Math.abs(bSum(base)-o.precip_mm)<.11);
 const n=aligned?pp.length:valid(o.precip_mm)?r?.days_available||0:0,total=r?.days_expected||rows.length;
 const obs=n?(aligned?bRainMetrics(pp):Object.fromEntries(Object.entries(o).filter(([k])=>bWater(k)))):{};
 const normal=bNormal(r||{},'precip_mm'),pct=normal>0&&valid(obs.precip_mm)?100*obs.precip_mm/normal:null;
 return {obs,n,total,pct,normal,aligned,partial:n!==total||!aligned&&!bFull(r),recovered:aligned?pp.length-base.length:0,
   missing:aligned?rows.filter(x=>!valid(x.rain_mm)).map(x=>x.date):(r?.missing_days||[]).filter(isISO)};
}
function bSupportMean(r,rows,source,rain){
 // Exige referência identificada para TODOS os dias em falta de cada variável.
 const est=source.support?.estimates||{}, gaps=rows.filter(x=>!x.logged).map(x=>x.date);
 if(!rain.aligned||source.stale||!gaps.length||gaps.length>6||rows.length!==r.days_expected||!Array.isArray(r.missing_days)||r.missing_days.length!==gaps.length||!gaps.every(d=>r.missing_days.includes(d)))return [];
 const results=[];
 for(const [k,dates,u] of [['tmean_c',gaps,'°C'],['precip_mm',rain.missing,'mm']]){
  const temp=k==='tmean_c',vals=temp?bNum(rows,'tmean'):bNum(rows,'rain_mm');
  if(!dates.length||!vals.length||vals.length+dates.length!==rows.length)continue;
  if(temp&&(!valid(r.observed?.tmean_c)||Math.abs(avg(vals)-r.observed.tmean_c)>.011))continue;
  if(!dates.every(d=>typeof est[d]?.source==='string'&&est[d].source.trim()&&valid(est[d][k])&&(temp?+est[d][k]>=-60&&+est[d][k]<=60:+est[d][k]>=0&&+est[d][k]<1000)))continue;
  const total=bSum(vals)+bSum(dates.map(d=>+est[d][k])),v=temp?total/rows.length:total;
  results.push({k,dates,v,unit:u,txt:(temp?t('média ','mean '):t('chuva ','rain '))+val(v,u,temp?2:1),sources:[...new Set(dates.map(d=>est[d].source.trim()))]});
 }
 return results;
}
function bLimitNote(rain,rows){
 const gapT=rows.filter(z=>!z.logged).map(z=>z.date),gapP=rain.missing;
 const span=a=>a.length<=6?a.map(d=>bDate(d)).join(', '):cDuration(a.length);
 const same=gapP.join()===gapT.join()&&gapT.length;
 if(!rain.aligned)return t('Confirma a sincronização dos resumos e do diário.','Check that summaries and daily observations are in sync.');
 const desc=same?t('Sem registo em ','No readings on ')+span(gapT):[gapT.length?t('Temperatura em falta em ','Missing temperature on ')+span(gapT):'',gapP.length?t('Chuva em falta em ','Missing rain on ')+span(gapP):t('Chuva medida em todos os dias','Rainfall measured every day')].filter(Boolean).join('. ');
 return desc+'. '+t('As falhas interrompem as sequências da variável afetada.','Gaps break runs for the affected variable.');
}
function bEstimateDetail(b){
 if(!b.estimates.length)return '';
 const input=b.source.support.estimates;
 const list=b.estimates.flatMap(info=>info.dates.map(d=>[date(d,true),info.k==='tmean_c'?TEMP():RAIN(),val(input[d][info.k],info.unit,2),esc(input[d].source)]));
 return details(t('Origem das estimativas','Estimate sources'),table([t('Data','Date'),t('Variável','Variable'),t('Estimativa','Estimate'),t('Fonte','Source')],list)+
 '<p class="fine">'+t('Só o cálculo complementar usa estes valores. Ficam fora das observações, recordes, classificações, dias de chuva e verificação dos modelos.','Only the supplementary calculation uses these values. They are excluded from observations, records, rankings, wet days and model verification.')+'</p>');
}


const labelPeriod=(y,m)=>m?month(m)+' '+y:String(y);
const reportURL=(y,m)=>'/climate/boletins/'+(m?'mensal-'+y+'-'+String(m).padStart(2,'0'):'anual-'+y)+'.html';
async function eventsView(){
 const data=await get(api('events'));
 const ev=(data?.events||[]).filter(e=>isISO(e.start_date)&&isISO(e.end_date)&&/^[\w\-]+$/.test(e.id)).sort((a,b)=>b.start_date.localeCompare(a.start_date));
 const heading=head(label('events'),t('Episódios documentados em Portugal','Documented events in Portugal'));
 if(!ev.length)return [heading+empty()];
 const sel=ev.find(e=>e.id===params.event)||ev[0],local=sel.local||{};
 const rain=local.complete?local.rain_mm:local.rain_partial_mm;
 const cardHtml=`<section class="panel padded eventopen"><div class="over">${date(sel.start_date,true)} — ${date(sel.end_date,true)}</div><h2>${esc(sel.name)}</h2>
 ${lang==='pt'?`<p>${esc(sel.context)}</p>`:`<p>${t('','Observations at Ranhados during the documented event in Portugal.')}</p>`}
 <div class="stats">${card(RAIN(),val(rain,'mm'),local.complete?'':t('Parcial','Partial'))}${card(t('Rajada','Gust'),val(local.max_gust?.value,'km/h'))}${card(t('Cobertura','Coverage'),esc(local.observed_days)+' / '+esc(local.expected_days))}</div>
 ${anchor('explore',t('Explorar estes dias','Explore these days'),{metric:'rain_mm',period:'custom',from:sel.start_date,to:sel.end_date})}
 <p class="fine">${t('Coincidir nas datas não prova que a tempestade causou os valores locais.','Matching dates alone do not attribute local readings to the storm.')}</p>
 <div class="tools">${demo?'':(sel.sources||[]).map(s=>`<a class="quiet" href="${safeUrl(s.url)}" rel="noopener noreferrer" target="_blank">${esc(s.organization)} ↗</a>`).join('')}${demo?'':`<a class="quiet" href="/climate/eventos/${sel.id}.html">${t('Ficha integral','Full record · PT')} ↗</a>`}</div></section>`;
 const list=`<div class="panel padded"><input type="search" id="v-find" placeholder="${t('Nome ou ano','Name or year')}" aria-label="${t('Filtrar episódios','Filter events')}"><div class="evlist">${ev.map(e=>go('events',`<b>${esc(e.name)}</b> <span>${date(e.start_date,true)}</span>`,{event:e.id},e.id===sel.id?'chosen':'')).join('')}</div></div>`;
 return [heading+`<div class="events">${list}${cardHtml}</div>`,()=>on($('#v-find'),'input',e=>{$$('.evlist a').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()))})];
}


/* A mesma edição alimenta a página interativa e o documento A4. */
const bKinds=()=>[['monthly',t('Mensal','Monthly')],['seasonal',t('Sazonal','Seasonal')],['annual',t('Anual','Annual')]];
const editionName=k=>bKinds().find(a=>a[0]===k)?.[1]||'';
const bName=r=>r.season_key?cSeason(r.season_key)+' '+r.year:labelPeriod(r.year,r.month);
const bQuery=r=>({kind:r.kind,year:r.year,month:r.month||'',season:r.season_key||''});
const bLabel=r=>editionName(r.kind)+' · '+bName(r);
const bInt=v=>valid(v)?f(v,0):'—';
const bCap=s=>s[0].toLocaleUpperCase(locale())+s.slice(1);
const bDate=d=>date(d,false);
const bYear=r=>r.season_year||r.year;
const bFull=r=>r&&r.calendar_period_complete&&r.days_expected>0&&r.days_available===r.days_expected&&r.complete!==false;
const bThermal=k=>['tmean_c','tmax_mean_c','tmin_mean_c'].includes(k);
const bValid=(r,k)=>cEligible(r,k)&&(bThermal(k)||bFull(r));
const bNormal=(r,k)=>num(r.normal_1991_2020_same_period?.[k]);
const bDelta=(r,k)=>bValid(r,k)&&valid(bNormal(r,k))?+(r.observed[k]-bNormal(r,k)).toFixed(2):null;
const bRain=r=>bValid(r,'precip_mm')&&bNormal(r,'precip_mm')>0?r.observed.precip_mm/bNormal(r,'precip_mm')*100:null;
const bCite=r=>r.month?month(r.month,true)+' '+r.year:r.season_key?cSeason(r.season_key)+' '+r.year:String(r.year);
const bPeriods=(rows,kind,current=today())=>rows.filter(r=>r.calendar_period_complete&&isISO(r.start)&&isISO(r.end)&&r.end<current&&r.start<=r.end&&r.start.endsWith('-01')&&(!r.full_start||r.start===r.full_start)&&(!r.full_end||r.end===r.full_end)).map(r=>({...r,kind,year:bYear(r)})).sort((a,b)=>a.end.localeCompare(b.end));
async function bSource(){
 const [m,a,s,arc,ev,w]=await Promise.all([get(api('monthly')),get(api('annual')),cData('seasonal'),get(dailyFile,900000),get(api('events')),get(api('waves'))]);
 const raw=records(arc?.samples,true);
 return {support:m?.report_support||{},monthly:bPeriods(m?.months||[],'monthly'),annual:bPeriods(a?.years||[],'annual'),seasonal:bPeriods(s?.seasons||[],'seasonal'),raw,events:ev?.events||[],waves:w||{},stale:[m,a,s,arc].some(r=>r?.stale)};
}
function bRows(r,source){
 const lookup=new Map(source.raw.filter(d=>d.date>=r.start&&d.date<=r.end).map(x=>[x.date,x]));
 return Array.from({length:days(r.start,r.end)},(_,i)=>{
 const iso=shift(r.start,i),o=lookup.get(iso);
 const mm=source.support?.rain?.[iso];
 const ext=!o&&valid(mm)&&+mm>=0&&+mm<1000&&r.missing_days?.includes(iso)?{rain_mm:+mm,recovered:true}:{};
 return {...o,...ext,x:i,iso,date:iso,logged:!!o};
 });
}
const bNum=(list,k)=>list.map(r=>num(r[k])).filter(valid);
const bSum=arr=>arr.reduce((s,v)=>s+v,0);
const bExtreme=(a,k,asc=false)=>a.filter(r=>valid(r[k])).sort((x,y)=>(x[k]-y[k])*(asc?1:-1))[0]||null;
const bFmt=(v,u,n=1)=>val(v,u,n);
const bSegment=(rows,title)=>{
 const n=rows.length,tt=bNum(rows,'tmean'),pp=bNum(rows,'rain_mm');
 return {name:title,n,start:rows[0]?.date,end:rows.at(-1)?.date,t:tt.length?avg(tt):null,partial:tt.length!==n,rainPartial:pp.length!==n,r:pp.length?bSum(pp):null,rainDays:pp.length?pp.filter(x=>x>=1).length:null};
};
function bAnalysis(source,r){
 const isMonth=r.kind==='monthly',isYear=r.kind==='annual',isSeason=r.kind==='seasonal';
 const list=source[r.kind],peers=list.filter(z=>z.end<=r.end&&z.month===r.month&&z.season_key===r.season_key);
 const rows=bRows(r,source),o=r.observed||{},base=r.normal_1991_2020_same_period||{};
 const logged=rows.filter(z=>z.logged).length,full=bFull(r),okT=bValid(r,'tmean_c'),okP=bValid(r,'precip_mm');
 const rain=bRainInfo(r,rows),estimates=bSupportMean(r,rows,source,rain);
 const partial=!full||!okP||!okT;
 const dt=bDelta(r,'tmean_c'),dh=bDelta(r,'tmax_mean_c'),dl=bDelta(r,'tmin_mean_c'),rp=bRain(r),dp=bDelta(r,'precip_mm');
 const comparable=(k)=>peers.filter(z=>bValid(z,k));
 function rank(k){
  if(!bValid(r,k))return null;
  const a=comparable(k),v=+o[k],higher=a.filter(z=>+z.observed[k]>v).length,lower=a.filter(z=>+z.observed[k]<v).length;
  return {n:a.length,above:higher+1,below:lower+1,ties:a.length-higher-lower,first:a[0]?.year};
 }
 const tr=rank('tmean_c'),pr=rank('precip_mm');
 const axes=peers.map(q=>({x:bRain(q),y:bDelta(q,'tmean_c'),yid:q.year,sel:q.end===r.end,period:q})).filter(q=>valid(q.x)&&valid(q.y));
 const parts=source.monthly.filter(x=>x.start>=r.start&&x.end<=r.end);
 const stamps=[...new Set(rows.map(z=>z.date.slice(0,7)))];
 const months=stamps.map((tag,i)=>{
  const m=parts.find(z=>z.start.slice(0,7)===tag);
  const own=rows.filter(z=>z.date.startsWith(tag)),pick=k=>m&&bValid(m,k)?num(m.observed[k]):null;
  const water=bRainInfo(m,own),partial=!bFull(m);
  return {partial,rainPartial:water.partial,rainCount:water.n,total:own.length,iso:tag+'-01',date:tag+'-01',x:i,name:month(+tag.slice(5),true),tmean:pick('tmean_c'),tmax:pick('tmax_mean_c'),tmin:pick('tmin_mean_c'),rain_mm:water.obs.precip_mm,wind_gust_max:bExtreme(own,'wind_gust_max')?.wind_gust_max, sunshine_hours:num(m?.observed?.sunshine_hours),rainDays:water.obs.rain_days,frostDays:pick('frost_days'),normal:m?bNormal(m,'tmean_c'):null,normP:m?bNormal(m,'precip_mm'):null,delta:m?bDelta(m,'tmean_c'):null,m};
 });
 const steps=isYear?months:rows.map(z=>({...z,normal:months.find(m=>m.date.slice(0,7)===z.date.slice(0,7))?.normal}));
 const segs=isMonth?[[0,10],[10,20],[20,rows.length]].map(([a,b])=>bSegment(rows.slice(a,b),t('Dias ','Days ')+(a+1)+'–'+b)):months.map(m=>({m:m.m,partial:m.partial,rainPartial:m.rainPartial,name:bCap(m.name),t:m.tmean,r:m.rain_mm,rainDays:m.rainDays,start:m.date}));
 const segWarm=bExtreme(segs.filter(x=>!x.partial),'t'),segWet=bExtreme(segs.filter(x=>!x.rainPartial),'r');
 const tx=bExtreme(rows,'tmax'),tn=bExtreme(rows,'tmin',true),lx=bExtreme(rows,'tmax',true),hn=bExtreme(rows,'tmin'),gw=bExtreme(rows,'wind_gust_max'),wet=bExtreme(rows,'rain_mm');
 const opts=recordOptions();
 function best(group,id){const metric=opts[group][1].find(m=>m.id===id);return recordSort(recordList(rows,group,metric),metric)[0]}
 const rolling=best('rain','rain3'),dry=best('runs','dry'),rainrun=best('runs','wet');
 const matches=source.events.filter(z=>isISO(z.start_date)&&isISO(z.end_date)&&z.start_date<=r.end&&z.end_date>=r.start&&/^[\w\-]+$/.test(z.id));
 const waves=['heatwaves','coldwaves'].flatMap(k=>(source.waves[k]||[]).filter(z=>z.start<=r.end&&z.end>=r.start).map(z=>({...z,k,a:z.start<r.start?r.start:z.start,b:z.end>r.end?r.end:z.end}))).sort((a,b)=>days(b.a,b.b)-days(a.a,a.b));
 const completeness=['tmean','tmax','tmin','rain_mm'].every(k=>bNum(rows,k).length===rows.length);
 const sameP=okP&&completeness&&Math.abs(bSum(bNum(rows,'rain_mm'))-o.precip_mm)<.11;
 const share3=rolling&&sameP&&o.precip_mm>0?100*rolling.v/o.precip_mm:null;
 const stamp=capDay=>capDay.start===capDay.end?bDate(capDay.start):bDate(capDay.start)+' – '+bDate(capDay.end);
 const warn=[];
 if(!full)warn.push(bLimitNote(rain,rows));
 if(!okT)warn.push(t('Média térmica sem comparação.','No temperature comparison.'));
 if(!okP&&full)warn.push(t('Precipitação sem validação integral.','Rainfall has not been fully validated.'));
 if(full&&(logged!==r.days_available||!completeness||okP&&!sameP))warn.push(t('Há diferenças entre o resumo e o arquivo diário. Confirma a atualização da estação.','The daily archive and summary differ. Check the latest station update.'));
 if(source.stale)warn.push(t('Cópia guardada. Confirma a ligação antes de divulgar.','Saved copy. Check connectivity before sharing.'));
 const coverage=f(r.days_available,0)+' / '+f(r.days_expected,0)+(!full?t(' dias completos',' complete days'):t(' dias',' days'));
 const quality=warn.join(' ');
 const metrics=cMetricSet().map(([k,name,u])=>{
  const hist=comparable(k).filter(x=>x.end<r.end),ref=avg(hist.map(a=>+a.observed[k])),v=bValid(r,k)?num(o[k]):null,n=bNormal(r,k);
  const dec=u==='°C'?2:u===t('dias','days')?0:1;
  const measured=bWater(k)?num(rain.obs[k]):num(o[k]);
  const marked=bWater(k)?rain.partial:bThermal(k)?!okT:!full;
  if(k==='precip_mm'&&rain.partial)name=t('Chuva medida','Measured rain');
  return {key:k,name,unit:u,n:hist.length,obs:bStar(measured,marked,dec),normal:f(n,2),delta:valid(v)&&valid(n)?signed(+(v-n).toFixed(2),2):'—',prior:f(ref,2),v};
 });
 const high=(n,d,k,u='°C')=>({name:n,v:d?val(d[k],u):'—',when:d?bDate(d.date):'—',start:d?.date,end:d?.date,k});
 const run=(n,d,u)=>({name:n,v:d?u?val(d.v,u):cDuration(d.v):'—',when:d?stamp(d):'—',start:d?.start,end:d?.end,k:'rain_mm'});
 const extremes=[
  high(t('Máxima mais alta','Highest high'),tx,'tmax'),high(t('Mínima mais baixa','Lowest low'),tn,'tmin'),
  high(t('Máxima mais baixa','Lowest high'),lx,'tmax'),high(t('Mínima mais alta','Highest low'),hn,'tmin'),
  high(t('Chuva num dia','Wettest day'),wet,'rain_mm','mm'),run(t('Chuva em 3 dias','Wettest 3 days'),rolling,'mm'),
  run(t('Dias secos seguidos','Longest dry run'),dry),run(t('Dias de chuva seguidos','Longest wet run'),rainrun),
  high(t('Rajada mais forte','Peak gust'),gw,'wind_gust_max','km/h'),high(t('Maior insolação','Most sunshine'),bExtreme(rows,'sunshine_hours'),'sunshine_hours','h')
 ];
 const stats=[
  {name:okT?t('Temperatura média','Mean temperature'):t('Média observada','Observed mean'),v:val(o.tmean_c,'°C',2),note:valid(dt)?diff(dt,'°C',2)+t(' face à normal',' vs normal'):t('Sem comparação','No comparison')},
  {name:rain.partial?t('Chuva medida','Measured rain'):RAIN(),v:val(rain.obs.precip_mm,'mm'),note:rain.partial||rain.recovered?bDays(rain.n,rain.total):valid(rp)?val(rp,'%',0)+t(' da normal',' of normal'):t('Sem comparação','No comparison')},
  {name:t('Dias de chuva','Rain days'),v:bStar(rain.obs.rain_days,rain.partial,0),note:t('Pelo menos 1 mm','At least 1 mm')},
  {name:t('Rajada máxima','Peak gust'),v:val(gw?.wind_gust_max,'km/h'),note:gw?bDate(gw.date):t('Sem leitura','No reading')}
 ];
 function place(stat,temp){
  if(!stat)return t('Sem classificação','Unranked');
  if(stat.n<3)return stat.n===1?t('Primeiro período válido','First valid period'):t('Só dois períodos válidos','Only two valid periods');
  const upper=stat.above<=stat.below,word=temp?upper?t('mais quente','warmest'):t('mais frio','coldest'):upper?t('mais chuvoso','wettest'):t('mais seco','driest');
  return t((upper?stat.above:stat.below)+'.º '+word+' em '+stat.n,word+' · '+(upper?stat.above:stat.below)+' / '+stat.n)+(stat.ties>1?t(' · empate',' · tied'):'');
 }
 const positions=[place(tr,true),place(pr,false)];
 let headline;
 const tPart=valid(dt)?Math.abs(dt)<.005?t('Temperatura na normal','Temperature at the normal'):val(Math.abs(dt),'°C',2)+(dt>0?t(' acima da normal',' above normal'):t(' abaixo da normal',' below normal')):'';
 const pPart=valid(rp)?val(rp,'%',0)+t(' da chuva habitual',' of normal rain'):'';
 if(partial){
  const wetObserved=valid(rain.pct)&&rain.pct>100&&rain.aligned;
  const rainLine=wetObserved?t('A chuva atingiu ','Rainfall reached ')+val(rain.pct,'%',1)+t(' da normal',' of normal'):rain.n?t('Chuva medida em ','Rain recorded for ')+bDays(rain.n,rain.total):'';
  headline=[tPart,rainLine].filter(Boolean).join(' · ')||t('Leituras com cobertura parcial','Partial observation coverage');
 }
 else if(isMonth&&share3>=50&&rolling.v>=5)headline=t('Três dias concentraram ','Three days accounted for ')+val(share3,'%',0)+t(' da chuva',' of rainfall');
 else if(okP&&o.precip_mm===0)headline=t('Sem chuva registada','No recorded rainfall');
 else if(isYear&&segWet&&segWet.r>0&&sameP)headline=bCap(segWet.name)+t(' reuniu ',' accounted for ')+val(segWet.r/o.precip_mm*100,'%',0)+t(' da chuva anual',' of annual rain');
 else headline=[tPart,pPart].filter(Boolean).join(' · ')||t('Leituras de Ranhados','Readings from Ranhados');
 const items=[];
 const add=(name,body,target='')=>items.push({name,body,target});
 const analyse=(title,k,from=r.start,to=r.end,compare='')=>go('explore',title+' ↗',{period:'custom',metric:k,compare,from,to},'jump');
 const thermal=()=>analyse(t('Comparar máximas e mínimas','Compare highs and lows'),'tmax',r.start,r.end,'tmin');
 if(valid(dh)&&valid(dl)){
  const key=Math.abs(dh)>Math.abs(dl)?'tmax':'tmin';
  const title=dh*dl<0&&Math.min(Math.abs(dh),Math.abs(dl))>=.2?t('Máximas e mínimas em sentidos opostos','Highs and lows on opposite sides of normal'):Math.abs(Math.abs(dh)-Math.abs(dl))<.1?t('Desvios de dimensão semelhante','Similar departures'):key==='tmax'?t('As máximas afastaram-se mais da normal','Highs departed further from normal'):t('As mínimas afastaram-se mais da normal','Lows departed further from normal');
  add(title,t('As máximas tiveram uma média de ','Daily highs averaged ')+val(o.tmax_mean_c,'°C',2)+' ('+diff(dh,'°C',2)+t(') e as mínimas de ',') and lows ')+val(o.tmin_mean_c,'°C',2)+' ('+diff(dl,'°C',2)+').',thermal());
 }
 if(partial&&rain.n){
  const above=valid(rain.pct)&&rain.pct>100;
  const caption=above?(rain.partial?t('Pelo menos ','At least '):'')+val(rain.obs.precip_mm-rain.normal,'mm')+t(' acima da normal',' above normal'):t('Precipitação observada','Observed rainfall');
  const line=val(rain.obs.precip_mm,'mm')+t(' em ',' in ')+bDays(rain.n,rain.total)+(valid(rain.pct)?t(', o equivalente a ',', equivalent to ')+val(rain.pct,'%',1)+t(' da normal de ',' of the normal of ')+val(rain.normal,'mm'):'')+'.';
  add(caption,line+(rain.partial?t(' O acumulado é parcial.',' This is a partial total.'):t(' A série de chuva está completa.',' Rainfall coverage is complete.')),analyse(t('Ver precipitação','Explore rainfall'),'rain_mm'));
 }
 if(estimates.length){
  const label=t('Com estimativas','With estimates');
  const src=[...new Set(estimates.flatMap(e=>e.sources))].join(' / ');
  add(label,estimates.map(e=>bCap(e.txt)+' ('+cDuration(e.dates.length)+(e.dates.length===1?t(' estimado',' estimated'):t(' estimados',' estimated'))+')').join(' · ')+'. '+t('Fonte','Source')+' / '+esc(src.length>58?t('ver fontes no site','see website for sources'):src)+'. '+t('Fora das classificações.','Excluded from rankings.'));
 }
 if(!partial&&okP&&valid(dp)){
  const lead=Math.abs(dp)<.05?t('Chuva igual à normal','Rainfall at normal'):val(Math.abs(dp),'mm')+(dp>0?t(' acima da normal',' above normal'):t(' abaixo da normal',' below normal'));
  let p=t('A normal é de ','The normal is ')+val(base.precip_mm,'mm')+'.';
  if(rolling&&sameP&&valid(share3))p+=t(' De ',' From ')+bDate(rolling.start)+t(' a ',' to ')+bDate(rolling.end)+t(' caíram ',' rainfall totalled ')+val(rolling.v,'mm')+' ('+val(share3,'%',0)+t(' do total).',' of the total).');
  else if(okP&&o.precip_mm===0)p+=t(' Nenhum dia teve precipitação.',' No rain was measured.');
  const frequency=bDelta(r,'rain_days');
  if(valid(frequency)&&Math.abs(frequency)>=.1&&Math.abs(dp)>=.1&&frequency*dp<0){
   p+=' '+(dp>0?t('Choveu mais, mas em menos dias do que o habitual.','It rained more, but on fewer days than usual.'):t('Houve mais dias de chuva, mas o total foi inferior ao habitual.','Rain fell on more days, but the total was lower than usual.'));
  }
  add(lead,p,rolling&&sameP?analyse(t('Ver os três dias','View the three days'),'rain_mm',rolling.start,rolling.end):analyse(t('Ver precipitação','Explore rainfall'),'rain_mm'));
 }
 if(!partial&&full&&completeness&&waves.length){
  const z=waves[0],hot=z.k==='heatwaves',clipped=z.a!==z.start||z.b!==z.end;
  add(hot?t('Onda de calor','Heatwave'):t('Onda de frio','Cold spell'),cSpan(z.start,z.end)+' · '+cDuration(z.days)+'. '+t('Desvio médio do episódio de ','Mean departure for this episode was ')+diff(z.mean_departure_c,'°C',2)+'.'+(clipped?' '+cDuration(days(z.a,z.b))+t(' neste boletim.',' in this report.') :''),go('climate',t('Ver episódio','Explore episode')+' ↗',{section:'waves',kind:z.k,event:z.start},'jump'));
 }else if(dry&&full&&sameP){
  add(t('Maior sequência seca','Longest dry spell'),cDuration(dry.v)+t(' com menos de 1 mm de chuva por dia. ',' with less than 1 mm per day. ')+cSpan(dry.start,dry.end)+'.',analyse(t('Ver sequência','View run'),'rain_mm',dry.start,dry.end));
 }
 if(partial&&items.length<3&&isYear&&segWet?.r>0&&segWet.m&&rain.aligned&&rain.obs.precip_mm>0){
  const title=t('Chuva em ','Rainfall in ')+month(segWet.m.month);
  add(title,t('Em ','In ')+month(segWet.m.month)+t(' registaram-se ',' the station recorded ')+val(segWet.r,'mm')+t(', cerca de ',', about ')+val(100*segWet.r/rain.obs.precip_mm,'%',0)+t(' da chuva medida no ano.',' of annual measured rainfall.'),bIssueLink(segWet.m,t('Ler o mês','Read month')));
 }
 if(items.length<3&&tx&&tn)add(t('Extremos observados','Observed extremes'),t('Entre ','From ')+val(tn.tmin,'°C')+' ('+bDate(tn.date)+')'+t(' e ',' to ')+val(tx.tmax,'°C')+' ('+bDate(tx.date)+').',thermal());
 if(!full&&items.length<3)add(t('Dias documentados','Recorded days'),coverage+'. '+t('As lacunas interrompem as sequências.','Gaps break consecutive runs.'),go('climate',t('Ver cobertura','View coverage')+' ↗',{section:'quality'},'jump'));
 const short=isMonth?t('O mês em três períodos','Three parts of the month'):t('Evolução mensal','Month by month');
 const side=partial?t('* Valor parcial. Um dia sem leitura não conta como seco.','* Partial value. A day without readings does not count as dry.'):segWarm&&segWet&&segWet.r>0&&sameP&&okT?(segWarm===segWet?t('Mais quente e mais chuvoso','Warmest and wettest')+' · '+bCap(segWarm.name):t('Mais quente','Warmest')+' · '+segWarm.name+'   /   '+t('Mais chuvoso','Wettest')+' · '+segWet.name):'';
 const scope=t('A classificação compara períodos equivalentes em Ranhados até esta edição. O desvio compara com a normal de 1991–2020.','Ranks compare matching periods at Ranhados up to this issue. Departures refer to the 1991–2020 normal.');
 const comparative=(k,unit,n)=>{
   const a=comparable(k).filter(x=>x.end<r.end),ref=avg(a.map(v=>+v.observed[k]));
   return !a.length||!bValid(r,k)?'':diff(+(o[k]-ref).toFixed(n),unit,n)+t(' face à série anterior',' vs previous mean')+' (n='+a.length+')';
 };
 const contrasts=[comparative('tmean_c','°C',2),!pr&&rain.n?bDays(rain.n,rain.total)+t(' com leitura',' recorded'):comparative('precip_mm','mm',1)];
 const method=partial?t('* Valor observado nos dias disponíveis. A chuva parcial fica fora das classificações e dos desvios da série. As médias térmicas usam os dias válidos. Só contam como dias de chuva os dias com pelo menos 1 mm.','* Measured on available days. Partial rainfall is excluded from rankings and formal departures. Temperature means use valid days. Wet days require at least 1 mm.'):t('Temperaturas em relação à normal 1991–2020 configurada na estação. A média local exclui a edição atual e os anos seguintes. Chuva a partir de 1 mm por dia. As sequências terminam nas falhas e nos limites do período.','Temperatures refer to the station’s configured 1991–2020 normal. Local means exclude the current edition and subsequent years. Wet days start at 1 mm. Runs stop at gaps and period boundaries.');
 const title=bCap(bName(r));
 const name='Meteo-Beira-Douro-'+(demo?'Demo-':'')+(r.month?r.year+'-'+String(r.month).padStart(2,'0'):r.season_key?r.year+'-'+r.season_key:r.year)+'-'+lang.toUpperCase()+'.pdf';
 return {rain,estimates,partial,r,source,list,rows,months,segs,steps,short,side,peers,axes,positions,contrasts,metrics,extremes,matches,waves,stats,headline,items,coverage,quality,scope,method,title,name,okT,okP,full,isMonth,isYear,isSeason,dt,dp,rp,share3,logged,tr,pr};
}


function bDiagram(b){
 const dx=Math.max(20,...b.axes.map(v=>Math.abs(v.x-100)))*1.13;
 const dy=Math.max(.5,...b.axes.map(v=>Math.abs(v.y)))*1.21;
 return b.axes.map(v=>({...v,u:.5+.5*(v.x-100)/dx,v:.5-.5*v.y/dy}));
}
function bMap(b){
 if(!b.axes.some(z=>z.sel)||b.axes.length<3)return '';
 const points=bDiagram(b).sort((a,b)=>a.sel-b.sel);
 const dots=points.map(z=>`<a data-route="reports" class="b-point${z.sel?' sel':''}" href="${esc(link('reports',bQuery(z.period)))}" title="${z.yid} · ${diff(z.y,'°C',2)} · ${val(z.x,'%',0)}" aria-label="${bName(z.period)}" style="left:${100*z.u}%;top:${100*z.v}%"></a>`).join('');
 return `<figure class="b-map"><small>${t('Mais quente','Warmer')}</small><div class="b-axis"><span>${t('Mais seco','Drier')}</span><span>${t('Mais chuva','Wetter')}</span>${dots}</div><small>${t('Mais frio','Cooler')}</small><figcaption class="fine"><b>● ${b.title}</b> · ${t('Centro em 0 °C de desvio e 100% da chuva normal.','Centre at 0 °C departure and 100% of normal rainfall.')}</figcaption></figure>`;
}
const bIssueLink=(r,title)=>go('reports',title+' ↗',bQuery(r),'jump');
const bDownload=()=>`<button class="primary b-download" type="button" data-pdf><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>${t('Descarregar PDF','Download PDF')}</button>`;
const bWholeDay=(d,k)=>go('explore',t('Ver intervalo','View dates')+' ↗',{period:'custom',metric:k,from:d.start,to:d.end},'jump');
function bPanel(b){
 const {r,isMonth,isYear,source}=b;
 const chartRain=params.chart==='rain';
 const measures=chartRain?[serie('rain_mm',RAIN(),'mm',slate[0],'bar'),...(isYear?[serie('normP',cNormal,'mm',slate[1],'dash')]:[])]:[serie('tmean',t('Média','Mean'),'°C',slate[0]),serie('normal',cNormal,'°C',slate[1],'dash'),serie('tmax',isYear?t('Média das máximas','Mean high'):TMAX(),'°C','#a94e37'),serie('tmin',isYear?t('Média das mínimas','Mean low'):TMIN(),'°C','#3682ae')];
 const showDate=x=>isYear?bCap(month(+x.iso.slice(5,7)))+(chartRain&&x.rainPartial?' · '+bDays(x.rainCount,x.total):''):bDate(x.date),idx=d=>b.steps.findIndex(x=>isYear?x.date.slice(0,7)===d?.slice(0,7):x.date===d);
 const jump=chartRain?bExtreme(b.steps,'rain_mm'):bExtreme(b.steps,'tmax');
 const o={rows:b.steps,series:measures,title:isYear?t('Evolução mensal','Month by month'):t('Evolução diária','Day by day'),initial:Math.max(0,b.steps.indexOf(jump)),step:1,stamp:showDate,axis:x=>isYear?x.name+(chartRain&&x.rainPartial?'*':''):isMonth?x.x+1:bDate(x.date),
  tools:seg('chart',[['temp',TEMP()],['rain',RAIN()]],chartRain?'rain':'temp',t('Variável','Variable')),
  source:'Ranhados'+(isYear&&chartRain&&b.rain.partial?t(' · * chuva parcial',' · * partial rain'):'')+(isYear||!chartRain?t(' · normal mensal 1991–2020',' · monthly normal 1991–2020'):''),
  extra:x=>isYear?x.m?bIssueLink(x.m,t('Ler o mês','Read month')):'':x.logged?cDay(x.date,chartRain?'rain_mm':'tmax'):'',stale:source.stale};
 const narratives=b.items.map((item,i)=>`<div><div class="b-item-no">0${i+1}</div><h3>${item.name}</h3><p>${item.body}</p>${item.target}</div>`).join('');
 const who=demo?t('Demonstração · Dados simulados','Preview · Simulated data'):t('Estação Meteorológica de Ranhados','Ranhados Weather Station');
 const intro=`<article class="b-overview panel"><div class="b-front"><div class="over">${b.title} · ${t('Ranhados','Ranhados')} · 755 m</div><h2>${b.headline}</h2><p>${who} &nbsp; / &nbsp; ${b.coverage}</p></div><div class="stats">${b.stats.map(s=>card(s.name,s.v,s.note)).join('')}</div></article>
 ${b.quality?`<div class="b-warning" role="status">${b.quality}</div>`:''}<section class="b-notes">${narratives}</section>`;
 const ext=table([t('Indicador','Measure'),t('Valor','Value'),t('Quando','When')],b.extremes.map(z=>[z.name,z.v,z.start?z.start===z.end?cDay(z.start,z.k,z.when):go('explore',z.when+' ↗',{period:'custom',metric:z.k,from:z.start,to:z.end},'jump'):'—']));
 const ef=`<section class="panel padded"><div class="phead"><h2>${t('Extremos observados','Observed extremes')}</h2>${anchor('records',label('records'),{year:r.year,month:r.month||''})}</div>${ext}<p class="fine">${t('Dias secos com menos de 1 mm. Sequências limitadas às datas do boletim.','Dry days have less than 1 mm. Runs are limited to these dates.')}</p></section>`;
 const periods=table([t('Intervalo','Interval'),t('Média · °C','Mean · °C'),t('Chuva · mm','Rain · mm'),t('Dias ≥ 1 mm','Days ≥ 1 mm')],b.segs.map(z=>[isMonth?go('explore',z.name+' ↗',{period:'custom',from:z.start,to:z.end,metric:'rain_mm',compare:'tmean'},'jump'):z.m?bIssueLink(z.m,z.name):z.name,bStar(z.t,z.partial,2),bStar(z.r,z.rainPartial),bStar(z.rainDays,z.rainPartial,0)]));
 const same=table([t('Edição','Edition'),'°C',t('Desvio · °C','Departure · °C'),'mm',t('% normal','% normal')],b.peers.slice().reverse().map(x=>[x.end===r.end?`<b>${x.year}</b>`:bIssueLink(x,x.year),f(bValid(x,'tmean_c')?x.observed.tmean_c:null,2),signed(bDelta(x,'tmean_c'),2),x===r?bStar(b.rain.obs.precip_mm,b.rain.partial):bStar(x.observed?.precip_mm,!bValid(x,'precip_mm')),f(bRain(x),0)]));
 const matrix=table([t('Indicador','Measure'),cObserved(),cNormal,t('Desvio','Departure'),t('Média anterior','Previous mean'),t('Anos','Years')],b.metrics.map(x=>[x.name+' · '+x.unit,x.obs,x.normal,x.delta,x.prior,String(x.n)]));
 const past=bMap(b);
 const relative=`<section class="panel padded"><div class="phead"><h2>${t('Lugar na série local','In the local record')}</h2>${anchor('climate',t('Ver histórico','View history'),{section:'history',yearMode:isMonth?'month':isYear?'full':'season',month:r.month,season:r.season_key})}</div>
 <div class="b-rel${past?'':' solo'}"><div><div class="b-positions">${[TEMP(),RAIN()].map((s,i)=>`<div><small>${s}</small><strong>${b.positions[i]}</strong><small>${b.contrasts[i]}</small></div>`).join('')}</div>${same}</div>${past}</div><p class="fine">${b.scope}</p></section>`;
 const waves=b.waves.map(z=>go('climate',(z.k==='heatwaves'?t('Onda de calor','Heatwave'):t('Onda de frio','Cold spell'))+' · '+cSpan(z.start,z.end)+' ↗',{section:'waves',kind:z.k,event:z.start},'jump')).join('');
 const storms=b.matches.map(z=>go('events',esc(z.name)+' · '+cSpan(z.start_date,z.end_date)+' ↗',{event:z.id},'jump')).join('');
 const context=waves||storms?details(t('Episódios neste período','Events in this period'),`<div class="b-episodes">${waves}${storms}${storms?`<p class="fine">${t('A coincidência das datas não atribui os valores locais a uma tempestade.','Matching dates alone do not attribute local readings to a storm.')}</p>`:''}</div>`):'';
 const methods=`<p>${b.method}</p><p>${t('Usam-se apenas períodos fechados. Uma média mensal admite até cinco dias em falta, no máximo três consecutivos. A média anual exige 95% dos dias. A classificação da chuva exige cobertura completa. Os acumulados parciais ficam visíveis com a respetiva cobertura.','Only closed periods are used. Monthly temperature means allow up to five missing days, at most three in a row. Annual means require 95% coverage. Rain rankings require complete coverage. Partial amounts remain visible with coverage.')}</p>
 <p>${t('No inverno, o ano indicado é o de janeiro e fevereiro. Os desvios de temperatura usam a média mensal de referência, sem a tratar como previsão diária.','Winter is labelled by its January and February. Temperature departures use a monthly reference, not a daily prediction.')}</p>
 <p>${t('Boletim independente calculado com os dados da estação. Referências editoriais','Independent station report. Editorial references')} · <a class="jump" target="_blank" rel="noopener" href="https://www.ipma.pt/resources.www/docs/im.publicacoes/edicoes.online/20251114/yMMHwmhGxZmLmqIWsIHS/cli_20251001_20251031_pcl_mm_co_pt.pdf">IPMA</a> · <a class="jump" target="_blank" rel="noopener" href="https://www.aemet.es/documentos/es/serviciosclimaticos/vigilancia_clima/resumenes_climat/mensuales/2025/res_mens_clim_2025_10.pdf">AEMET</a></p>`;
 const final=`<div class="b-columns">${ef}<section class="panel padded"><div class="phead"><h2>${b.short}</h2></div>${periods}<p class="fine">${b.side}</p></section></div>${relative}${context}
 ${bEstimateDetail(b)}
 ${details(t('Todos os indicadores','All indicators')+' · '+b.metrics.length,matrix)}
 ${details(t('Dados e critérios','Data and methods'),methods)}
 <div class="bridge-links">${bWholeDay(r,'tmean')}${!demo&&!b.isSeason?`<a class="quiet" href="${reportURL(r.year,r.month)}">${t('Anexo técnico em português','Technical appendix in Portuguese')} ↗</a>`:''}${anchor('climate',label('climate'))}</div>`;
 return {html:intro+plotBox(o)+final,o};
}
async function reportsView(){
 const source=await bSource(),kind=choice(params.kind,bKinds().map(k=>k[0])),all=source[kind],s=kind==='seasonal',mon=kind==='monthly';
 const title=head(t('Boletins','Reports'),t('Clima de Ranhados','Climate of Ranhados'),seg('kind',bKinds(),kind,t('Periodicidade','Frequency')));
 if(!all.length)return [title+empty(t('Sem períodos fechados nesta série.','No closed periods in this series.'),anchor('climate',label('climate')))];
 const years=cYears(all),y=choice(params.year,years);
 const range=all.filter(r=>String(r.year)===y);
 const r=range.find(z=>s?z.season_key===params.season:mon?z.month===+params.month:true)||range.at(-1),i=all.indexOf(r);
 const b=bAnalysis(source,r);
 const prev=(j,txt,sym)=>j<0||j>=all.length?'':go('reports',sym==='prev'?lines(sym)+txt:txt+lines(sym),bQuery(all[j]),'quiet');
 const badge=`<div class="tools">${share()}${bDownload()}</div>`;
 const tools=`<div class="toolbar b-controls"><div class="tools">${cYearPicker(years,y)}${mon?select('month',t('Mês','Month'),range.map(m=>[m.month,bCap(month(m.month))]),r.month):s?select('season',t('Estação','Season'),range.map(m=>[m.season_key,cSeason(m.season_key)]),r.season_key):''}</div>${badge}</div><div id="b-info" role="status" aria-live="polite"></div>`;
 const control=`<div class="b-turn">${prev(i-1,t('Anterior','Previous'),'prev')}<small>${cSpan(r.start,r.end)}</small>${prev(i+1,t('Seguinte','Next'),'next')}</div>`;
 const {html,o}=bPanel(b);
 const archive=details(t('Arquivo de edições','Edition archive')+' · '+all.length,`<div class="b-list">${[...all].reverse().map(x=>go('reports',bCap(bName(x)),bQuery(x),x===r?'picked':'')).join('')}</div>`);
 const adjusted=(params.year&&String(r.year)!==String(params.year))||(mon&&params.month&&+params.month!==+r.month)||(s&&params.season&&params.season!==r.season_key);
 const info=adjusted?`<p class="b-warning" role="status">${t('A edição pedida não está disponível. A mostrar ','Requested issue unavailable. Showing ')}${b.title}.</p>`:'';
 return [title+tools+info+control+html+archive,()=>{
  urlSet(bQuery(r));
  on($('[data-pdf]'),'click',e=>{
   const note=$('#b-info');
   try{
    const pdf=bDocument(b);
    file(b.name,new Blob([pdf],{type:'application/pdf'}));
    note.textContent=t('PDF preparado · ','PDF prepared · ')+b.name;
   }catch(error){note.textContent=t('Falha ao criar o PDF. Podes usar Imprimir no navegador.','Could not create the PDF. You can print from the browser.');console.error(error)}
  });
  if(o.rows.some(z=>o.series.some(k=>valid(z[k.k]))))chart(o);
 }];
}


/* Climatologia. A normal climatológica e o histórico local têm bases distintas. */
const cMonths=()=>Array.from({length:12},(_,i)=>[String(i+1),month(i+1)]);
const cSeasons=()=>[['winter',t('Inverno','Winter')],['spring',t('Primavera','Spring')],['summer',t('Verão','Summer')],['autumn',t('Outono','Autumn')]];
const cSeason=k=>cSeasons().find(v=>v[0]===k)?.[1]||'';
const cYears=arr=>[...new Set(arr.map(x=>String(x.year)))].sort().reverse();
const cObserved=()=>t('Observado','Observed');
const cLocal=()=>t('Média da estação','Station mean');
const cData=name=>get('/climate/climate_'+name+'.json',900000);
const cNormal='1991–2020';
const cDuration=n=>valid(n)?f(n,0)+(n===1?t(' dia',' day'):t(' dias',' days')):'—';
const cMonthDays=(y,m)=>new Date(Date.UTC(+y,+m,0)).getUTCDate();
const cSpan=(a,b)=>a===b?date(a,true):date(a,a?.slice(0,4)!==b?.slice(0,4))+' – '+date(b,true);
const cYearPicker=(yrs,y)=>select('year',t('Ano','Year'),yrs.map(x=>[x,x]),y);
const cDay=(d,field='tmax',title)=>go('year',(title||date(d,true))+' ↗',{day:d,year:d.slice(0,4),field},'jump');
const cPlot=(before,o,after='')=>[before+plotBox(o)+after,()=>{if(o.rows.some(r=>o.series.some(s=>valid(r[s.k]))))chart(o)}];
const cInfo=(title,body)=>`<section class="panel padded"><div class="phead"><h2>${title}</h2></div>${body}</section>`;
function cEligible(r,key){
 if(!r?.observed||!valid(r.observed[key]))return false;
 const temp=['tmean_c','tmax_mean_c','tmin_mean_c'].includes(key);
 if(r.quality?.temperature_valid!==undefined||r.quality?.precipitation_valid!==undefined)return temp?!!r.quality.temperature_valid:r.quality.precipitation_valid===true;
 if(!r.calendar_period_complete)return false;
 if(r.month){
  if(r.start&&!r.start.endsWith('-01'))return false;
  return temp?!!r.temperature_month_valid:!!r.precipitation_month_valid;
 }
 if(r.annual_quality)return temp?!!r.annual_quality.temperature_year_valid:!!r.annual_quality.precipitation_year_valid;
 return r.complete===true||r.missing_day_count===0;
}
const cTitle=(k,l)=>go('climate',l,{section:k},'quiet');
const climateSections=()=>[['summary',t('Resumo','Overview')],['temp',TEMP()],['rain',RAIN()],['hydro',t('Ano hidrológico','Water year')],['wind',t('Vento','Wind')],['waves',t('Ondas','Heat & cold')],['indices',t('Índices','Indices')],['history',t('Histórico','History')],['quality',t('Qualidade','Quality')]];
function cShell(section){
 const tabs=climateSections();
 return head(t('Clima de Ranhados','Climate of Ranhados'),t('Climatologia · 755 m','Climatology · 755 m'),anchor('records',label('records'))+share())+contextMenu('climate',tabs,section,label('climate'),tabs.map(([k,n])=>go('climate',n,{section:k},k===section?'picked':'')).join(''));
}
function climateIssue(z){
 if(!z||!z.calendar_period_complete||!z.start.endsWith('-01')||z.end>=today()||z.full_start&&z.full_start!==z.start)return '';
 return bIssueLink({...z,kind:z.month?'monthly':z.season_key?'seasonal':'annual',year:bYear(z)},t('Ler boletim','View report'));
}
function cFoot(issue){
 const legacy=!demo&&meta.legacy?.includes('climate')?`<a class="quiet" href="/climate/mbd-detalhe.html">${t('Climatologia clássica','Original climate tools · PT')} ↗</a>`:'';
 return `<div class="bridge-links">${anchor('year',t('Ano em socalcos','Year in terraces'))}${anchor('records',label('records'))}${climateIssue(issue)||anchor('reports',label('reports'))}${legacy}</div>`;
}
const cMetricSet=()=>[
 ['tmean_c',t('Temperatura média','Mean temperature'),'°C'],['tmax_mean_c',t('Média das máximas','Mean high'),'°C'],['tmin_mean_c',t('Média das mínimas','Mean low'),'°C'],['precip_mm',t('Chuva total','Total rain'),'mm'],
 ['rain_days',t('Chuva ≥ 1 mm','Rain ≥ 1 mm')],['rain_gt_10',t('Chuva > 10 mm','Rain > 10 mm')],['rain_gt_20',t('Chuva > 20 mm','Rain > 20 mm')],['rain_gt_30',t('Chuva > 30 mm','Rain > 30 mm')],
 ['frost_days',t('Mínima < 0 °C','Low < 0 °C')],['tmin_le_0',t('Mínima ≤ 0 °C','Low ≤ 0 °C')],['tropical_nights',t('Noites tropicais ≥ 20 °C','Tropical nights ≥ 20 °C')],
 ...['25','30','35','40'].map(k=>['tmax_'+(k==='35'?'gt':'ge')+'_'+k,TMAX()+(k==='35'?' > ':' ≥ ')+k+' °C']),
 ['heatwave_days',t('Dias em onda de calor','Heatwave days')],['coldwave_days',t('Dias em onda de frio','Cold spell days')],['sunshine_hours',t('Insolação','Sunshine'),'h'],['et_mm',t('Evapotranspiração','Evapotranspiration'),'mm'],['heating_degree_days',t('Graus-dia de aquecimento','Heating degree days'),'°C·d'],['cooling_degree_days',t('Graus-dia de arrefecimento','Cooling degree days'),'°C·d']
].map(([k,n,u])=>[k,n,u||t('dias','days')]);
/* Os dois períodos usam apenas observações. As estimativas continuam circunscritas aos boletins. */
function cWater(r,support){
 const obs={...r.observed},missing=Array.isArray(r.missing_days)?r.missing_days:[],n=+r.days_available||0;
 const fromGauge=[...new Set(missing)].filter(d=>isISO(d)&&d>=r.start&&d<=r.end).map(d=>num(support?.rain?.[d])).filter(v=>v!==null&&v>=0&&v<1000);
 const count=valid(obs.precip_mm)?n:0;
 if(fromGauge.length&&count===n&&n+fromGauge.length<=r.days_expected){
   for(const [k,v] of Object.entries(bRainMetrics(fromGauge)))if(!n||valid(obs[k]))obs[k]=+(Number(obs[k]||0)+v).toFixed(2);
   return {obs,n:count+fromGauge.length};
 }
 return {obs,n:count};
}
function cEarlier(b,z,key){
 const s=b.summary||{};
 if(!z.calendar_period_complete){
   const current=s.current_month;
   if(z.end!==current?.end||z.start!==current?.start||!z.start.endsWith('-01'))return null;
   return num(s.current_month_station_reference_prior_years?.observed_average?.[key]);
 }
 const samples=b.months.filter(r=>r.month===z.month&&r.year<z.year&&cEligible(r,key)&&r.complete&&r.calendar_period_complete);
 return samples.length?+avg(samples.map(r=>+r.observed[key])).toFixed(2):null;
}
function cMonthlyPoint(b,z,key){
 const end=b.summary?.source_last_closed_day,open=!z.calendar_period_complete&&z.end===end,water=cWater(z,b.support);
 const rain=key==='precip_mm',partial=!z.calendar_period_complete;
 const ok=rain?(open||z.calendar_period_complete)&&z.start.endsWith('-01')&&water.n===z.days_expected:open?z.complete||z.coverage_pct>=95:cEligible(z,key);
 const matched=b.summary?.matched_thermal?.month,canMatch=!rain&&matched?.end===z.end&&matched?.n===z.days_available&&z.comparison_eligible;
 return {x:z.month,iso:z.start,actual:ok?num(water.obs[key]):null,normal:num(z.normal_1991_2020_same_period?.[key]),local:canMatch?num(matched.means[key]):cEarlier(b,z,key),partial,end:z.end,incomplete:rain?water.n!==z.days_expected:!z.complete,matched:canMatch};
}
function cDifferences(z,u,visible,whole=false){
 const show=k=>!visible||visible.includes(k);
 const data=show('actual')&&valid(z.actual)&&(!z.incomplete||z.matched);
 const lines=[z.partial?t('Até ','Through ')+date(z.end):'',z.incomplete?t('Série parcial','Partial series'):'',
  !show('normal')?'':whole&&z.partial&&valid(z.normal)?t('Normal do mês inteiro','Full-month normal'):
    data&&valid(z.normal)?diff(z.actual-z.normal,u)+t(' vs. normal',' vs normal'):'',
  data&&show('local')&&valid(z.local)?diff(z.actual-z.local,u)+t(' vs. média da estação',' vs station mean'):''].filter(Boolean);
 return lines.length?`<div class="inside paired">${lines.map(v=>`<span>${v}</span>`).join('')}</div>`:'';
}
function cOverview(top,base){
 const {months,annual,summary:s}=base;
 const r=s?.current_year||annual.at(-1),m=s?.current_month||months.at(-1);
 if(!r||!m)return [top+empty()+cFoot()];
 const year=params.summary==='year',p=year?r:m,other=year?m:r;
 const start=year?p.year+'-01-01':p.year+'-'+String(p.month).padStart(2,'0')+'-01';
 const scope=p.start===start,ref=year?s?.current_year_station_reference_prior_years:s?.current_month_station_reference_prior_years;
 const match=s?.matched_thermal?.[year?'year':'month'],matched=match&&match.end===p.end&&match.n===p.days_available&&p.comparison_eligible;
 const local={...((year?ref?.calendar_days_expected===ref?.calendar_days_with_reference&&ref?.observed_reference:ref?.observed_average)||{}),...(matched?match.means:{})};
 const years=(year?ref?.sample_years:ref?.years_used)||[];
 const baseline=p.normal_1991_2020_same_period||{},water=cWater(p,base.support),actual=water.obs;
 const complete=k=>scope&&(bWater(k)?water.n===p.days_expected:p.complete&&p.days_available===p.days_expected);
 const offset=(k,ref,u)=>(complete(k)||matched&&scope&&bThermal(k))&&valid(actual[k])&&valid(ref[k])?diff(+actual[k]-ref[k],u):'';
 const cmp=(k,u)=>offset(k,local,u)?offset(k,local,u)+t(' vs. média da estação',' vs station mean'):!complete(k)?bDays(bWater(k)?water.n:p.days_available,p.days_expected)+t(' · parcial',' · partial'):t('Sem média local','No station mean');
 const normT=offset('tmean_c',baseline,'°C');
 const totalRain=actual.precip_mm,full=!year&&!p.calendar_period_complete;
 const amount=baseline.precip_mm>0&&valid(totalRain)?val(100*totalRain/baseline.precip_mm,'%',0):'';
 const labelMonth=bCap(month(m.month)),cap=year?String(p.year):labelMonth;
 const summ=seg('summary',[['month',labelMonth],['year',t('Ano ','Year ')+r.year]],year?'year':'month',t('Resumo climático','Climate summary'));
 const otherObs=cWater(other,base.support);
 const otherText=`<button class="other-period" data-choose="summary" value="${year?'month':'year'}"><b>${year?labelMonth:other.year}</b> ${val(otherObs.obs.tmean_c,'°C')} · ${val(otherObs.obs.precip_mm,'mm')}${other.complete?'':t(' · parcial',' · partial')} ${lines('next')}</button>`;
 const highlight=(name,note,foot,alt,query)=>go('climate',`<div class="over">${name} ↗</div><strong>${note}</strong><small>${foot}</small><small>${alt}</small>`,query,'clue');
 const when=year?{year:p.year}:{year:p.year,month:p.month,scale:'day'};
 const hot=m.month>=5&&m.month<=9;
 const context=`<div class="climate-period"><div class="tools">${summ}<span class="fine">${cSpan(p.start,p.end)}</span></div>${otherText}</div>
 <div class="clues c-focus">${highlight(t('Temperatura média','Mean temperature'),val(actual.tmean_c,'°C'),normT?normT+t(' vs. normal ',' vs normal ')+'<span class=keep>'+cNormal+'</span>':t('Normal ','Normal ')+val(baseline.tmean_c,'°C'),cmp('tmean_c','°C'),{section:'temp',...when})}
 ${highlight(t('Chuva acumulada','Total rainfall'),val(totalRain,'mm'),amount&&complete('precip_mm')?amount+(full?t(' da normal do mês inteiro',' of full-month normal'):t(' da normal',' of normal')):t('Normal ','Normal ')+val(baseline.precip_mm,'mm'),cmp('precip_mm','mm'),{section:'rain',...when,measure:year?'sum':'rain'})}
 ${highlight(t('Dias com chuva','Rain days'),f(actual.rain_days,0),t('Pelo menos 1 mm','At least 1 mm'),cDuration(actual.rain_gt_10)+t(' acima de 10 mm',' above 10 mm'),{section:'indices',metric:'rain_days',...(!year?{yearMode:'month',month:p.month}:{})})}
 ${highlight(hot?t('Noites tropicais','Tropical nights'):t('Dias com geada','Frost days'),f(actual[hot?'tropical_nights':'frost_days'],0),hot?t('Mínima ≥ 20 °C','Low ≥ 20 °C'):t('Mínima < 0 °C','Low < 0 °C'),hot?cDuration(actual.frost_days)+t(' de geada',' with frost'):t('Noites tropicais · ','Tropical nights · ')+f(actual.tropical_nights,0),{section:'indices',metric:hot?'tropical_nights':'frost_days',...(!year?{yearMode:'month',month:p.month}:{})})}</div>
 ${!complete('tmean_c')||!complete('precip_mm')?`<p class="fine series-note">${t('Cobertura parcial','Partial coverage')} · ${TEMP()} ${bDays(p.days_available,p.days_expected)} · ${RAIN()} ${bDays(water.n,p.days_expected)}</p>`:''}`;
 const rowsCompare=cMetricSet().filter(([k])=>k!=='tmin_le_0'&&valid(actual[k])).map(([k,n,u])=>{
   const fullOnly=full&&k==='precip_mm';
   return [n,val(actual[k],u,u===t('dias','days')?0:1),val(baseline[k],u)+(fullOnly&&valid(baseline[k])?' *':''),fullOnly?'—':offset(k,baseline,u)||'—',val(local[k],u),offset(k,local,u)||'—'];
 });
 const compare=details(cap+t(' em comparação',' in context'),table([t('Indicador','Measure'),cObserved(),cNormal,'Δ '+t('normal','normal'),cLocal(),'Δ '+t('estação','station')],rowsCompare)+`<p class="fine">${years.length?t('Estação de Ranhados · mesmos dias de ','Ranhados station · matching days in ')+years.map(Number).join(', '):t('Sem histórico comparável da estação.','No comparable station history.')}. ${full?t('* Referência do mês inteiro.','* Full-month reference.'):''} ${matched?t('Desvios de temperatura calculados apenas nas datas medidas.','Temperature differences use observed dates only.'):''}</p>`,'c-table');
 const rain=params.field==='rain',key=rain?'precip_mm':'tmean_c';
 const rows=months.filter(z=>z.year===r.year).map(z=>cMonthlyPoint(base,z,key));
 const u=rain?'mm':'°C';
 const o={rows,series:[serie('actual',cObserved(),u,slate[0],rain?'bar':'line'),serie('normal',cNormal,u,slate[1],'dash'),serie('local',cLocal(),u,'#aa6747')].filter(s=>s.k!=='local'||rows.some(z=>valid(z.local))),title:(rain?t('Chuva mensal','Monthly rain'):t('Temperatura média','Mean temperature'))+' · '+r.year,step:1,axis:z=>month(z.x,true),stamp:z=>month(z.x)+' '+r.year,
 tools:seg('field',[['temp',TEMP()],['rain',RAIN()]],rain?'rain':'temp',t('Variável','Variable')),source:(rain?t('Normal do mês inteiro · ','Full-month normal · '):'')+t('Estação · mesmos dias em anos anteriores','Station · matching days in earlier years'),
 extra:(z,i,visible)=>cDifferences(z,u,visible,rain)+anchor('climate',t('Ver o mês','View month'),{section:rain?'rain':'temp',scale:'day',month:z.x,year:r.year})};
 return cPlot(top+context+compare,o,cFoot());
}
async function cTemperature(top,b,rain){
 const {months,years,station}=b;
 const y=choice(params.year,years),yr=months.filter(r=>String(r.year)===y),last=yr.at(-1);
 const byDay=params.scale==='day',ms=yr.map(r=>[String(r.month),month(r.month)]);
 const mo=choice(params.month,ms.map(x=>x[0]),String(last?.month));
 const options=rain?[['rain',t('Total','Total')],['sum',t('Acumulado','Cumulative')]]:[['tmean',t('Média','Mean')],['tmax',TMAX()],['tmin',TMIN()]];
 const metric=choice(params.measure,options.map(r=>r[0])),u=rain?'mm':'°C',sum=metric==='sum';
 const key=rain?'precip_mm':metric==='tmean'?'tmean_c':metric+'_mean_c';
 const controls=`<div class="toolbar"><div class="tools">${cYearPicker(years,y)}${byDay?select('month',t('Mês','Month'),ms,mo):''}${seg('scale',[['month',t('Mensal','Monthly')],['day',t('Diária','Daily')]],byDay?'day':'month',t('Escala','Scale'))}</div>${seg('measure',options,metric,t('Indicador','Measure'))}</div>`;
 if(!last)return [top+controls+empty()+cFoot()];
 const unitTitle=rain?sum?t('Chuva acumulada','Cumulative rain'):RAIN():byDay?options.find(r=>r[0]===metric)[1]:cMetricSet().find(r=>r[0]===key)[1];
 let rows=[],note='',series=[];
 if(byDay){
   const days=(await get(api('daily')))?.days||[],col=rain?'precip_mm':metric+'_c';
   const p=y+'-'+mo.padStart(2,'0'),own=days.filter(d=>d.date.startsWith(p+'-'));
   const ref=yr.find(d=>+d.month===+mo),normalMonth=num(ref?.normal_1991_2020_same_period?.precip_mm);
   const length=cMonthDays(y,mo);
   const dailyTotals=new Map();
   let total=0,broken=false;
   for(let i=1;i<=length;i++){
     const d=p+'-'+String(i).padStart(2,'0'),hit=own.find(r=>r.date===d);
     if(d>last.end)break;
     const prior=days.filter(r=>r.date.slice(0,4)<y&&r.date.slice(4)===d.slice(4)&&valid(r[col]));
     const gauge=num(b.support?.rain?.[d]);
     const obs=rain&&!valid(hit?.[col])&&ref?.missing_days?.includes(d)&&gauge>=0&&gauge<1000?gauge:num(hit?.[col]);
     const priorSums=[];
     if(sum)for(const h of prior){
       const yr=h.date.slice(0,4),cur=dailyTotals.get(yr)||[0,0];
       if(cur[0]===i-1){const next=cur[1]+Number(h[col]);dailyTotals.set(yr,[i,next]);priorSums.push(next)}
     }
     if(obs==null)broken=true;else total+=obs;
     rows.push({x:i,iso:d,date:d,actual:sum?(broken?null:total):obs,normal:rain?sum&&valid(normalMonth)?i*normalMonth/length:null:num(hit?.['normal_'+col]),local:sum?avg(priorSums):avg(prior.map(r=>+r[col]))});
   }
   note=rain?sum?t('Normal mensal repartida pelos dias · aproximação','Monthly normal spread evenly over days · estimate'):t('Média do mesmo dia em anos anteriores','Same-day average in earlier years'):t('Normal mensal e média do mesmo dia em anos anteriores','Monthly normal and same-day average in earlier years');
 }else{
   let total=0,base=0,missing=false,refMissing=false;
   for(const r of yr){
     const point=cMonthlyPoint(b,r,key),ok=valid(point.actual);
     const v=point.actual,normal=num(sum?r.normal_1991_2020_until_date?.precip_mm??r.normal_1991_2020_same_period?.precip_mm:r.normal_1991_2020_same_period?.[key]);
     if(!ok||v==null||r.month!==rows.length+1)missing=true;
     if(ok&&v!=null)total+=v;
     if(normal==null||r.month!==rows.length+1)refMissing=true;else base+=normal;
     rows.push({...point,actual:sum?(missing?null:total):v,normal:sum?refMissing?null:base:normal,local:sum?null:point.local});
   }
   note=sum?t('Desde janeiro · total interrompido se faltar um dia','Since January · totals stop at the first missing day'):rain?t('A normal representa o mês completo','The normal covers the full month'):t('Médias mensais','Monthly means');
   if(!sum)note+=t(' · Estação nos anos anteriores',' · Station in previous years');
 }
 series=[serie('actual',cObserved(),u,slate[0],rain&&!sum?'bar':'line'),serie('normal',cNormal,u,slate[1],'dash'),serie('local',cLocal(),u,'#a85b3f')].filter(s=>s.k==='actual'||rows.some(r=>valid(r[s.k])));
 const o={rows,series,step:1,axis:r=>byDay?r.x:month(r.x,true),stamp:r=>byDay?date(r.iso,true):month(r.x)+' '+y,title:unitTitle+' · '+(byDay?month(mo)+' ':'')+y,source:note,extra:(r,i,visible)=>`${cDifferences(r,u,visible,rain&&!sum&&!byDay)}${byDay?valid(r.actual)?cDay(r.date,rain?'rain_mm':metric==='tmin'?'tmin':'tmax',t('Ver dia','Open day')):'':anchor('climate',t('Ver dias','View days'),{section:rain?'rain':'temp',scale:'day',year:y,month:r.x,measure:metric})}`};
 const peaks=rows.filter(r=>valid(r.actual)).sort((a,b)=>b.actual-a.actual);
 const extreme=(v,l)=>v?`<button data-probe="${rows.indexOf(v)}">${card(l,val(v.actual,u),o.stamp(v))}</button>`:'';
 const below=!sum&&peaks.length?`<div class="stats panel">${extreme(peaks[0],t('Maior valor','Highest'))}${extreme(peaks.at(-1),t('Menor valor','Lowest'))}${card(t('Cobertura','Coverage'),peaks.length+' / '+rows.length,byDay?t('dias','days'):t('meses','months'))}</div>`:'';
 return cPlot(top+controls,o,below+cFoot(byDay?yr.find(z=>z.month===+mo):b.annual.find(z=>String(z.year)===y)));
}

function cMatrix(months,years,rain){
 const key=rain?'rain':'temp';
 const head=`<div class="matrixrow"><b></b>${cMonths().map(([n])=>'<b>'+month(n,true)+'</b>').join('')}</div>`;
 const matrix=years.map(v=>`<div class="matrixrow"><b>${v}</b>${cMonths().map(([i])=>{
 const r=months.find(x=>+x.year===+v&&+x.month===+i),n=r?climateMetric(r,key):null,z=rain?(n-100)/50:n;
 if(!valid(n))return '<span>—</span>';
 const color=z>0?rain?'#125e7b':'#9D4936':rain?'#92633B':'#1C617F';
 return `<a data-route="climate" href="${esc(link('climate',{section:rain?'rain':'temp',year:v,month:i,scale:'day'}))}" style="background:${color}${Math.round(20+Math.min(1,Math.abs(z)/2)*62).toString(16)}" aria-label="${month(i)} ${v} · ${val(n,rain?'%':'°C')}">${rain?f(n,0):signed(n)}</a>`;
 }).join('')}</div>`).join('');
 return cInfo(rain?t('Chuva em % da normal','Rainfall as % of normal'):t('Desvio da temperatura · °C','Temperature anomaly · °C'),`<div class="tablewrap">${head}${matrix}</div><p class="fine">${t('Escolhe um mês para abrir os dias. Os traços indicam meses em curso ou sem cobertura suficiente.','Select a month to see daily readings. Dashes indicate incomplete or invalid months.')}</p>`);
}
const cWindow=()=>[['same',t('Até à mesma data','Same dates')],['full',t('Anos completos','Full years')]];
async function cHistoric(top,b,idx){
 const {months,annual,years}=b;
 const mode=choice(params.yearMode,['same','full','month','season']);
 const windows=[...cWindow(),['month',t('Mesmo mês','Same month')],['season',t('Estação do ano','Season')]];
 const list=cMetricSet().slice(idx?4:0,idx?undefined:4),metric=choice(params.metric,list.map(a=>a[0]),!idx&&params.field==='rain'?'precip_mm':list[0][0]);
 const [,name,u]=list.find(r=>r[0]===metric);
 const seas=choice(params.season,cSeasons().map(r=>r[0]),'summer'),mo=choice(params.month,cMonths().map(r=>r[0]),String(b.summary?.current_month?.month||1));
 let a=annual,caption=t('Anos fechados','Closed years'),pick='';
 if(mode==='same'){
  const c=await cData('annual_comparison');a=c?.same_period||[];
  caption=t('1 jan. até ','1 Jan to ')+(c?.latest_month_day||'—');
 }else if(mode==='season'){
  pick=select('season',t('Estação','Season'),cSeasons(),seas);caption=cSeason(seas);
  a=((await cData('seasonal'))?.seasons||[]).filter(r=>r.season_key===seas).map(r=>({...r,year:r.season_year}));
 }else if(mode==='month'){
  pick=select('month',t('Mês','Month'),cMonths(),mo);caption=month(mo);a=months.filter(r=>r.month===+mo);
 }
 const controls=`<div class="toolbar">${seg('yearMode',windows,mode,t('Comparar','Compare'))}<div class="tools">${pick}${select('metric',t('Indicador','Measure'),list,metric)}</div></div>`;
 const rows=a.filter(r=>mode==='same'||r.calendar_period_complete).map(r=>{
  const ok=cEligible(r,metric);
  return {...r,x:r.year,iso:r.start,actual:ok?+r.observed[metric]:null,norm:num(r.normal_1991_2020_same_period?.[metric])};
 });
 const series=[serie('actual',cObserved(),u,slate[0],'bar',u===t('dias','days')?0:1)];
 if(rows.some(r=>valid(r.norm)))series.push(serie('norm',cNormal,u,slate[1],'dash'));
 const o={rows,series,step:1,axis:r=>r.year,stamp:r=>String(r.year),title:name+' · '+caption,source:t('Períodos equivalentes · série local','Matched periods · station archive'),extra:r=>`<div class="inside">${valid(r.actual)&&valid(r.norm)?diff(r.actual-r.norm,u)+' · ':''}${r.days_available} / ${r.days_expected} ${t('dias','days')}</div>${anchor('year',t('Abrir o ano','Open year'),{year:r.year,day:r.end,field:metric==='precip_mm'?'rain_mm':'tmax'})}${mode==='same'?'':climateIssue(r)}`};
 const grid=idx?'':cMatrix(months,years,metric==='precip_mm');
 const full=details(t('Indicadores lado a lado','Compare indicators'),table([t('Indicador','Measure'),...rows.map(r=>String(r.year))],list.map(([k,n,unit])=>[n,...rows.map(r=>cEligible(r,k)?val(r.observed[k],unit,unit===t('dias','days')?0:1):'—')])));
 const quadrant=idx?'':cQuadrants(rows,caption);
 return cPlot(top+controls,o,grid+quadrant+full+cFoot());
}
function cQuadrants(rows,caption){
 const pts=rows.filter(r=>cEligible(r,'precip_mm')&&cEligible(r,'tmean_c')&&valid(r.anomaly?.tmean_c)&&valid(r.anomaly?.precip_pct_normal));
 if(!pts.length)return '';
 const tx=r=>r.anomaly.tmean_c,py=r=>r.anomaly.precip_pct_normal-100;
 const a=Math.max(1,...pts.map(r=>Math.abs(tx(r)))),b=Math.max(1,...pts.map(r=>Math.abs(py(r))));
 return cInfo(t('Temperatura e chuva','Temperature and rainfall')+' · '+caption,`<div class="quad-set"><div class="quadrants"><span>${t('Frio e chuvoso','Cool and wet')}</span><span>${t('Quente e chuvoso','Warm and wet')}</span><span>${t('Frio e seco','Cool and dry')}</span><span>${t('Quente e seco','Warm and dry')}</span>
 ${pts.map(r=>`<button class="q-year" style="left:${50+tx(r)/a*38}%;top:${50-py(r)/b*29}%" data-probe="${rows.indexOf(r)}" title="${r.year} · ${diff(tx(r),'°C')} · ${val(py(r)+100,'%')}">${r.year}</button>`).join('')}</div>
 ${table([t('Ano','Year'),'Δ °C',t('Chuva / normal','Rain / normal')],pts.map(r=>[`<button class="quiet" data-probe="${rows.indexOf(r)}">${r.year} ↗</button>`,signed(tx(r)),val(100+py(r),'%',0)]))}</div>`);
}
async function cHydro(top){
 const h=await cData('hydrological_comparison'),full=params.yearMode==='full';
 const all=(full?h?.full_years:h?.same_period)||[],good=all.filter(r=>r.quality?.precipitation_valid===true);
 const current=good.at(-1),past=good.slice(0,-1).reverse(),pick=choice(params.compare,past.map(r=>r.hydrological_year));
 const controls=`<div class="toolbar">${seg('yearMode',cWindow(),full?'full':'same',t('Período','Period'))}${past.length?select('compare',t('Comparar com','Compare with'),past.map(r=>[r.hydrological_year,r.hydrological_year]),pick):''}</div>`;
 const tab=table([t('Ano hidrológico','Water year'),t('Até','Through'),RAIN(),cNormal,t('Dias em falta','Missing days')],all.slice().reverse().map(r=>[esc(r.hydrological_year),date(r.end,true),r.quality?.precipitation_valid?val(r.observed?.precip_mm,'mm'):'—',val(r.normal_1991_2020_same_period?.precip_mm,'mm'),f(r.missing_day_count,0)]));
 if(!current)return [top+controls+empty()+tab+cFoot()];
 const other=past.find(r=>r.hydrological_year===pick),points=r=>r?.curve_points||r?.cumulative_points||[];
 const rows=points(current).map((p,i)=>({x:i,iso:p.end,m:p.month,obs:p.observed_cumulative_mm,norm:p.normal_cumulative_mm,other:points(other).find(q=>q.month===p.month)?.observed_cumulative_mm}));
 const series=[serie('obs',current.hydrological_year,'mm'),serie('norm',cNormal,'mm',slate[1],'dash')];if(other)series.push(serie('other',other.hydrological_year,'mm',slate[2]));
 const o={rows,series,title:t('Chuva desde 1 de outubro','Rain since 1 October'),axis:r=>month(r.m,true),stamp:r=>date(r.iso,true),source:t('Apenas períodos sem falhas na chuva','Only periods with complete rainfall data'),extra:r=>`<div class="inside">${diff(r.obs-r.norm,'mm')} · ${cNormal}</div>`};
 return cPlot(top+controls,o,cInfo(t('Acumulados por ano hidrológico','Water-year totals'),tab)+cFoot());
}
async function cWind(top,b){
 const w=await get(api('wind')),yrs=['all',...b.years],y=choice(params.year,yrs);
 const ms=[['all',t('Todos os meses','All months')],...cMonths()],m=choice(params.month,ms.map(r=>r[0]));
 const data=y==='all'?m==='all'?w?.overall:w?.by_month?.[m]:m==='all'?w?.by_year?.[y]:w?.by_year_month?.[y+'-'+m.padStart(2,'0')];
 const controls=`<div class="toolbar"><div class="tools">${select('year',t('Ano','Year'),yrs.map(x=>[x,x==='all'?t('Todos','All'):x]),y)}${select('month',t('Mês','Month'),ms,m)}</div>${anchor('observatory',t('Rosa dos ventos diária','Daily wind rose'),{year:y,month:m==='all'?m:m.padStart(2,'0')})}</div>`;
 if(!data)return [top+controls+empty()+cFoot()];
 const time=params.scale!=='months',unit=esc(data.unit||'km/h');
 const rows=(time?data.hourly||[]:(w.monthly_series||[]).filter(z=>(y==='all'||z.year===+y)&&(m==='all'||z.month===+m))).map((r,i)=>({...r,x:time?r.hour:i,iso:time?r.label:r.year+'-'+String(r.month).padStart(2,'0')}));
 const fmt=r=>time?String(r.hour).padStart(2,'0')+'h':month(r.month,true)+' '+r.year;
 const o={rows,series:[serie('avg_speed',t('Vento médio','Mean wind'),unit),serie('max_gust',t('Rajada máxima','Peak gust'),unit,slate[1])],title:time?t('Vento ao longo do dia','Wind through the day'):t('Vento por mês','Wind by month'),axis:fmt,stamp:fmt,source:t('Registos de intervalo · hora local','Interval observations · local time'),tools:seg('scale',[['hours',t('Horas','Hours')],['months',t('Meses','Months')]],time?'hours':'months',t('Escala','Scale'))};
 const facts=`<div class="panel stats">${card(t('Velocidade média','Mean speed'),val(data.avg_speed,unit))}${card(t('Maior rajada','Peak gust'),val(data.max_gust,unit),esc(data.max_gust_datetime?.replace('T',' ')))}${card(t('Calmaria','Calm'),val(data.calm_frequency_pct,'%'))}${card(t('Leituras','Readings'),f(data.sample_count,0),cDuration(data.day_count))}</div>`;
 const bins=details(t('Velocidade e frequência','Wind speed and frequency'),table([unit,t('Leituras','Readings'),'%'],(data.speed_bins||[]).map(r=>[esc(r.label),f(r.count,0),f(r.frequency_pct)])));
 const rose=details(t('Direção por intervalo','Direction by interval'),table([t('Origem','From'),t('Frequência','Frequency'),t('Velocidade média','Mean speed'),t('Rajada','Gust')],(data.rose||[]).map((r,i)=>[windNames()[i],val(r.frequency_directional_pct,'%'),val(r.mean_latest_speed,unit),val(r.max_gust,unit)])));
 return cPlot(top+controls+facts,o,bins+rose+cFoot());
}

const cWaveTypes=()=>[['heatwaves',t('Ondas de calor','Heatwaves')],['coldwaves',t('Ondas de frio','Cold waves')],['subcritical_heat',t('Calor · 3 a 5 dias','Heat · 3–5 days')],['subcritical_cold',t('Frio · 3 a 5 dias','Cold · 3–5 days')]];
async function cWave(top,b){
 const w=await get(api('waves')),k=choice(params.kind,cWaveTypes().map(v=>v[0])),hot=k.includes('heat');
 const sort=choice(params.sort,['long','recent','intense']);
 const matches=[...(w?.[k]||[])].sort((a,b)=>sort==='recent'?b.start.localeCompare(a.start):sort==='intense'?Math.abs(b.mean_departure_c)-Math.abs(a.mean_departure_c):b.days-a.days||b.start.localeCompare(a.start));
 const selected=matches.find(r=>r.start===params.event)||matches[0];
 const controls=`<div class="toolbar">${seg('kind',cWaveTypes(),k,t('Episódio','Episode'),'tab')}${select('sort',t('Ordenar','Sort'),[['long',t('Duração','Duration')],['recent',t('Recentes','Recent')],['intense',t('Desvio médio','Mean departure')]],sort)}</div>`;
 const rule=`<p class="fine">${hot?t('Máxima acima da média mensal das máximas em mais de 5 °C.','Daily high more than 5 °C above the mean monthly high.'):t('Mínima abaixo da média mensal das mínimas em mais de 5 °C.','Daily low more than 5 °C below the mean monthly low.')} ${t('A partir de seis dias seguidos conta como onda.','A wave requires six consecutive days.')}</p>`;
 if(!selected)return [top+controls+rule+empty(t('Sem episódios deste tipo.','No such episodes.'))+cFoot()];
 const rows=(selected.daily||[]).map(r=>({...r,x:Date.parse(r.date+'T12:00Z'),iso:r.date}));
 const list=matches.map(r=>[go('climate',cSpan(r.start,r.end)+' ↗',{section:'waves',kind:k,event:r.start,sort},r===selected?'jump active':'jump'),cDuration(r.days),val(r.extreme_observed_c,'°C'),diff(r.mean_departure_c,'°C')]);
 const o={rows,title:cSpan(selected.start,selected.end),axis:r=>date(r.date),stamp:r=>date(r.date,true),step:dayMs,source:cDuration(selected.days)+' · '+t('Desvio médio ','Mean departure ')+diff(selected.mean_departure_c,'°C'),series:[serie('observed_c',hot?TMAX():TMIN(),'°C',hot?'#a64e37':'#306fa2'),serie('threshold_c',t('Limiar','Threshold'),'°C',slate[1],'dash'),serie('normal_c',cNormal,'°C',slate[0])],extra:r=>cDay(r.date,hot?'tmax':'tmin')};
 return cPlot(top+controls+rule,o,cInfo(cWaveTypes().find(v=>v[0]===k)[1]+' · '+list.length,table([t('Período','Period'),t('Duração','Duration'),hot?TMAX():TMIN(),t('Desvio médio','Mean departure')],list))+cFoot());
}
function cQuality(top,b){
 const q=b.summary?.quality||{};
 const cover=`<div class="stats panel">${card(t('Dias válidos','Valid days'),f(q.valid_days,0))}${card(t('Dias em falta','Missing days'),f(q.missing_day_count,0))}${card(t('Registos inválidos','Invalid rows'),f(q.invalid_row_count,0))}${card(t('Duplicados','Duplicates'),f(q.duplicate_count,0))}</div>`;
 const check=r=>r?t('Válido','Valid'):'—';
 const tab=table([t('Ano','Year'),t('Cobertura','Coverage'),t('Faltas','Missing'),TEMP(),RAIN()],b.annual.slice().reverse().map(r=>[String(r.year),val(r.coverage_pct,'%'),f(r.missing_day_count,0),check(r.annual_quality?.temperature_year_valid),check(r.annual_quality?.precipitation_year_valid)]));
 const local=table([t('Mês','Month'),TEMP(),t('Anos · °C','Years · °C'),RAIN(),t('Anos · mm','Years · mm')],Object.values(b.station?.months||{}).map(r=>[month(r.month),val(r.station?.tmean_c,'°C'),f(r.temperature_sample_count,0),val(r.station?.precip_mm,'mm'),f(r.precipitation_sample_count,0)]));
 return [top+cover+cInfo(t('Cobertura do arquivo','Archive coverage'),tab)+details(t('Critérios de validação','Validation rules'),`<p>${t('A média de temperatura de um mês fechado admite até cinco dias em falta, com no máximo três seguidos. No ano fechado exige-se pelo menos 95% dos dias. Os totais de chuva exigem todos os dias.','Closed monthly temperature means allow up to five missing days with no more than three in a row. Closed years require at least 95% of days. Rain totals require every day.')}</p><p>${t('As normais de 1991–2020 vêm da tabela configurada na estação. A média local usa os anos válidos da série de Ranhados.','The 1991–2020 normals use the reference table configured at the station. Local means use valid years in the Ranhados archive.')}</p>`)+cInfo(cLocal()+' · '+t('meses válidos','valid months'),local)+cFoot()];
}
async function climateView(){
 const sec=choice(params.section,['summary','temp','rain','hydro','wind','waves','history','indices','quality'],params.year==='all'?'history':'summary');
 const top=cShell(sec);
 if(sec==='hydro')return cHydro(top);
 if(sec==='waves')return cWave(top);
 const [m,a,summary,station]=await Promise.all(['monthly','annual','climate-summary','station-climatology'].map(k=>get(api(k),300000)));
 const addition=m?.overview||{},latest=addition.current_month;
 const items=m?.months||[],annual=a?.years||[];
 const add=latest&&latest.end>=String(summary?.source_last_closed_day||'');
 const months=add?[...items.filter(z=>z.year!==latest.year||z.month!==latest.month),latest]:items,years=cYears(months);
 const b={months,annual,years,summary:{...summary,...(add||!latest?addition:{})},station,support:m?.report_support};
 if(sec==='wind')return cWind(top,b);
 if(!months.length&&!annual.length)return [top+empty()+cFoot()];
 if(sec==='summary')return cOverview(top,b);
 if(sec==='history'||sec==='indices')return cHistoric(top,b,sec==='indices');
 if(sec==='quality')return cQuality(top,b);
 return cTemperature(top,b,sec==='rain');
}


/* DM Sans, OFL 1.1. As fontes e a marca ficam disponíveis mesmo sem rede. */
const bTypeface={"regular":{"name":"DMSans-Regular","width":[266,266,266,266,266,266,266,266,266,266,266,266,266,600,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,266,250,291,804,580,786,734,159,373,373,480,550,182,541,198,392,684,312,576,591,607,610,628,534,608,628,202,227,550,550,550,524,1005,664,603,717,688,565,535,758,681,234,501,584,527,841,691,774,580,774,594,580,561,655,669,968,603,580,541,314,392,314,622,660,213,544,626,572,627,568,340,558,575,240,243,504,223,891,574,593,626,627,370,502,392,573,527,763,496,556,458,427,234,427,550,266,771,266,188,333,348,566,531,532,307,1136,580,276,1114,266,541,266,266,210,210,367,367,360,669,873,334,772,502,276,979,266,458,580,266,250,572,601,533,602,234,586,306,794,478,452,550,266,504,381,343,550,330,330,213,584,587,198,228,204,458,452,706,745,812,524,664,664,664,664,664,664,912,717,565,565,565,565,234,234,234,234,709,691,774,774,774,774,774,550,776,655,655,655,655,580,580,659,544,544,544,544,544,544,914,572,568,568,568,568,223,223,223,223,619,574,593,593,593,593,593,550,597,573,573,573,573,556,626,556],"box":[-62,-260,1095,967],"ascent":992,"descent":-310,"caps":700,"data":"78daccbd075c5447f73f3c7317760111e9202ad204a477c44e07c50af65850b14404a55812355563628d31468d25b1444d2fcfa3b126312856140d8ad1a0a0425092cd43083189b2ef77cebd2c0b82c9f37b7ffff7fdb39fefdcd973e7ce3d6dce9cb965619c316689c288b1c4b8f80497a2aea719934633c659e2d021a907deb8edc258e87aec4d4b4c1d11e33fb6e7e78c750a62acddd3435203435ec8091c86b60fd0cba4d4b4e8b4514ed1bfe2fb467c9f306576fa9cb217efec674ce38d13fc3c3d3d778e381bf6db626b323d73e1b480c30b6730f6cc8f8ca507cdc8489fea31f0ad29d83f09fb236680a0a9519dc4f7def8ee316376de82d2358336316683fe351b33b3a7a4bf61f10ccea702bfaaa2d9e90be6f07a26da77467b97acf4d919f742837e60ccdc11ed9f9f939d9b37d13cd29331cf2da0fd36272763ce0cf5caa5686f8ef69a2fb96ee9a746ab84e85ca7631db065bc924d651a3689198b6f067f2ad10a9b5b0d6720db1cddf186dd46892dda88a305c588ab23075f9f36b143efdf984af5a3d8736ba1cb1cda7e129288631f1a25aa0af155cda4c643f131c15918b3a5d28f49d973729fe1268ccd9f3e238f9b323e332f3d933be1084f668f2355a849bc9372b4cca1c4dbf3b5b0e7118526346f412d8c242fec31c6bed784b5d94079cb27b0101e6828c3f38c05f6672e031bbf270e1992c8be66edff9264d955753c022ef206f5fe80cee4c21cc5b95900eae26cdf411209344be2a80b77c6d68871f02e6f3b626f27d4cd010be68ad28379a1f461612823581f94fdd81094c3d93894e3d92c94b3d95c94b9ec55942bd83a94ebd97694efb2cf51fe9b1d41798c1d4759c08a505e62dfa3bcc1eea1ac61bfa0ac859f70e247e22ff217517f992f45b99c2f47b982af4079847fcd54fc382f95f50969dc0073d454b48f61df2966cccff12bc4bf8a9fe667f855b25b20ebc512592a9b087ee7b397d81af636fb8a9de5120fe2bd79124fe393f84b7c0d7f4bf4cfeff05ff843c944b2955c243f29528a9586482ba4ed5289542efd24fda1b25185a9faab5254a3549355b3550b542fa956ab36a976a93e5115a9aa55bf1919197530ea64e465146a34c0689ad162a3578dde347ad7e823a38bc692b185b193b1a77188715fe301c6238dd71a6f31bea996d49eea49ea15eab7d43bd59fa81f688c34969ace1a6f4dba2647b344f39a6683e690e6a4e692a64c734f536f229958983899789a849824984c359963b2c864b9c97a934f4d4e9a5c322933b967526f2a993a9a7a980699f636cd373d647ad2f4926999e93dd37a336ed6deaca39987d91ab3b7cd2eb7336a67d9ae733bef7661ed32db2d6877a0dd43f330f3fee629e6a3cda79acf315f64bedcfc0df3ede61f98df6ecfdacf69bfa8fdf2f6ebdb7fd9fe767b9d453b0b7b0b570b3f8b488b188b4116a32da659ccb5586cb1cbe2b0458945b9c54f167f7430ee60d9a17387a00e4f7758dd617387f73a7cdee158871a4b674b1fcb08cb18cbc196632da759ceb57cdf72bf958dd540ab17ad0e5b5db12ab7aab1faddbab7759275aaf544eb59d607adaf59dfb5fe8ff5231b571b7f9b289b789b6136e36d66dae4d93c6fb3d266a3cd0736676daedadcb6d1dafc656b63eb631b611b633bd876aced34db45b6afd8aeb3dd665b625b6efb93ed1f76c67656765decbadb85db45dbedb1fbc25e65dfc1be93bd977d927d9afd24fb4cfb05f62fdbafb57fdb7e8ffd17f65fd9ffe160ec60e5d0c5a1bb43b8c30c873c87f71c4a1d7e7674710c729ce0b8cbf16bc73f3ac6751cd9715747ad93da29c26998d3ab4edf389d71baec74c3e9aed34f4ebf393dea64dcc9a6935ba7e04ed19d86777ab6d3979d8a954f55a7baceacb379e7ce9da33a8fecbcaef385ce77bbf02eee5de2bba47699d465419797bbacecb2a9cb7b5d3eef72b9cbafce3d9c1739af72deeafcbef351e78bceb79d7f717ed4d5a16b60d77e5d07774def9ad57559d7755d0f773dd5f556d76a974097792edb5ded5d67bbbee6a6727bcaed23b7cb6e3a77737717777ff704f799ee3bdc6f7af87b2cf238e071b79b6d37976e23bbadeb76a45b41b7abddee747be4d9ddb3b7e728cfe99ef33d5779eef23cea79daf33f5ecccbc66ba2d7cb5e055ed7bdfee3dddedbdd3bc97b95f7afdd9776dfdefddfdd2f74aff2613e0e3e213e037ce6f8acf3f9c647ebebec3bc877b1ef87bed7fd4cfdfafbcdf75be9f7995fa15f89df6dbf7a7f0bff2efefefe03fce7f8aff77fc7ff4bff0bfeda00fb805e01c3022606cc0e783e604dc0f68023011581ea40ebc090c031814b02d7076e097c3ff068e0f9c01f02ff0c72098a0b1a1634376823053e8962aa1c8f396d8d8cbec7f645844811b7db63bc47b125ec43aee19db83b0fe59118e3e378065f8231be8e3f923a61548f910aa51f54462a1395b9ca5ae5adfada79a9f336e8fa57e73f5c6c5d9c5c9c5ddc5c3c5d825c7abac4b9e4b9ec75f9d0e590cb51571b5737574fd700d74d6e929bdaad839bb59b9d9b939bb39baf5b92db24b78c6e67fe92306331f0e0c282584ff60efb989b7167eec92378141fc027f019c4c343c99178382995aa984aad32030f9ee0e179f070c4b9d6f9818b8d8ba34b671717e2214acfc341031ed62a3c5835e3612a78c0acc923c0452d6bf5afe10d5d396d173724e81cf5d4fd0d3b1fa533567e4cfe5e1eab6cddcae79507dcfaedd6b95bb76e5dc34c79e6d6ac5ba36f2db895cad8cd1d3737dd7c1ddbf93797df5c7233e7e6d09b218c5dff8fba3359065316dbc23d10637f962c2527294c8a90d2a479d2cb64c60fa58fe533481f4b5f4a5f4b05cab7e3c019e99c54846d917449bad29c7be99c41bdf1988bcd5a9c54a6ee689ecc67f2a1984d76f37cfe341fc3c7f2217c158fe723781c1fc61378225fcf5fe76ff0813c0f1cb7c7ac67c31c983be63d6fcc7ae198f37ab0be98f3e2d950cc79a96c14e6bc749689392f0733de423e9e0f874ddfe6a3f97578dc6b98ffd662f67b0773df6eb6877d81d9ef003b8ad9af805d60c598f9ae60debbc5ee63defb0facf3005eb9883fc537f118f8c68bfc35cc422bf8623e9f5fe30b785778ec66be90dfe6cf6266eacbfbf11b7c279fc7076186eac35df834de8bf7846e53c8eb8d9819b20853d68e593167ccf19d5867168c6c2500a3c19ec5b2012c8125b1c12c99af6183d8343619f95406cb63c3d875cc88cfb117d82b1841cbd872b61ab3e39b6c23dbc43e66fbd807ec43e414c7d969768215b2f3ec14b29573ec2e2b67b7d91df62bbbc87e435ef632c6e2f3c82e96225b5bc9ac31c35ab2551899af333b64045dd916d6916d605dd8668c8badcc89bdc5bab11dc82d762167dac9bab3f790617cc642d827cc9fbdcf42d9a7183d7b992f328848b61fa3f94bcce087309e0eb2deec30f29023ac3f66f018f60d8b460e14c7be6529ec2ce6f8936c203b830ca588a5b1cb6c242b612390f58c6657d958768d8d61a5c801cad804f60332817b6c06ab625358057b9a55b3e9ac92cd643fb26cf633cb67756c1e7b86fdc116b1bfd8b3ec4f6414af22e3f91ef9e74d7e8b7fcfcbf95d5ec17fe0c7f857c8194ef2425ec08f220f39c1bfe6df221ffa8565b19fd81ca64516b50d39473d5bc07ee753f8543e91a7f3c9c8379ee3cff3c1fc55be8c7fc4f7f07dfc03fe09ff947fccf7f2f7f987fc5dbe9a6fe06f921bfbf00611e98c4c51df8b4827d791a1199d53ea12eac794ba8a8518ad54ea46ccd9284ba91bb39e46614a5dcd3a1b392a7513e6a27aa0d44d595fd521a5de8ef5573da3d4cd598caa87526fcfdd247ba56ec122f82da5de9199f3efe43a867e007f4fa973e6c4157eb8847a8e5257a13e5aa91ba1de57a91ba3eea1d4d5f00e4576ae813f57287513f8f719a52eb85364e7669066bf526f07efdba1d4cd3136362af5f64dbae21638b691b70ef0d8454add12fde429752b78f364a56e8d7e1a79b68116872b755bb41fa0d4ed508f51eaf6a8f754ea0ea887287547d47d947a47f0a9e81379b8e054ae77428de10cd98835e9f0a664702422cf4c786c3cbc290f11281d67ca443905de1c86113307d450c42cb10d01456c8311c1e4adfc3d8acaa6e30cfbca0675aa7e9b8af8301be76bfc3e08dfa7e27b3ea829d84ec7f8c93338be8996867226781e85231a6943e8bc827b21850ba2e74c8cb00c92301f6d453412f444940bd176065a44a39e077a0ef6a7d3d1f3f0cd05514cf03099f6b4dd6a589b7b16b6b927bfcd3dd3dbdc93dee69ea124d91450f2157a36bec74193a964d35cd24c1ea4cd859f04e2938bd639682774958bd82db494896d36a8d3b17f08a2788aa2df5c9c21817acc432d15b569a8cd47cf397476b985ec31197436613f17bdb67350cf434f19747432fa75212b89b6863da734ebc10f94918ae665795ce05b01041703ce9a9fb7919b7468269d644a87fd3269cf7c7c177c88bde2bcd1b09c0be9ab27b6ff330db53c6a3e7d02c82b850fa7936c0b49da697a0fcc012500fd8b31d7560f5368346493870ae9fd1f3b5ee624b6453b59a34ded841e07d09e2c7c13be22789b414767fdedd1863ee48f31948133e69356731eb34e18780ac2270c73e874f2916cea3d17335a10f64501a1a88da75e5df4fdbab4e8d7b09f44e87908ca5e4fe4a4f9b7e6bdc792740bc99672847041cc0aa23825fb91f08d961c0d45fb6cccd71934aa5ce02bf9e43bd924b10bb2b696769bae78573efcadd1b6822a74309d3c709ae2e9b9a04fc55e7f034a77c98b0d943632e77f02d55a19d2381c739e053d864f411738c14c08e1a8ff5354e278076cebb135c43ed07e82dcf7b03d80ece71ee68d7bba6aa006a8c3f75885560894033ff2df58672909ed053a102c95ad8ceecc56958ced17ad43a566414f840973135ba3b1e02f0ec7c4c9c748c35137441cf37f0cef811e0c1d1a620d8bfbc7d8caec55a758a796804d3cd1bf6dabe882f31a80787561a1ff04aa7532a41c9620f566c18f21173801ec0466013dfe2bf8f234662705807743f4c3b9b260f35fb036b989c87013d9dd4ddd1da00ad0e27b5f85761cb8015ce35f81f6abee2ebbadbbcb1fb00481c66379086dfbf369d8fec54c55cfa2ffbe6d6018f87a1246306fb1555d465de844003a40de976080685e0fd95a407a8325f2e5cccd10521fd6e71fa3037394fe7a1cfc17d8d80f7a6c05fc0cf33004d9eb1f40755b86f4420b84808f7f8a7eac77ab08056f002f63a1e029585ac602a40f5910efc15ca4feacbf3404fe3691759326b368298f45221fef244d023d8ff5e3e9182f2358983483054a43712c80f55a673e80b9024e3c1a2bb216dff927ba1fa56ac484e3acb3ca0fabb396fb91890ad0f5e993c85cf763657106dbdbaca31481ed9f88d38064cedc017fd186cf60bdb136e8abf2c05a6039fa03d847cc0d2b35778cb1248cd324d54c6cd7b3249e0fd9f29927ff80a50161bc271b08f4c62acf883f0564336701ac9f09bc80f90121c8bbfd8150ee8e75c27600fdf300c09d751540fe4f901ec2fe001fa4fb4ef5134b91ca988f3410fa1b80b1ee84e31fb0309511ebc44761457a8f622841b241fcb745db3f110fc458b683be11a3542ae6a00a842db299b79113da3dc7c2a531b0d1589cf715e8d113754f3608180ba4000395ed14602a90aea01bd05386ae1e63da53fa9275e392ee7b951dc6c301d8b204df8f838f53cc1af13a418a645e2a6bd6dd680eebae1a83b196cfbc55e6682bb64ddfbbd1b60a18887d8afc7f8bee5895fffff087f8e3c85e633658ad33019ec42c79a8829e5897fdc23af0c1a82f46fd0eda7ca3dc4531e3ded0b914979092c67ec94ccfcbc28af44b66123d36de85ad8c8d4e7361936287a35c39307a2cca414352900d0d1f3208659ad8bb326df840948ce974383ba3fb0a2ac44d35d360c66c87d598b82224568662156883959a5dab6d4dff8bb6264f686badb43552dab6ded248e8cca0b5ea89adedd3d333f3b8cf14517a4c49cfcde0ce53a6cc9ec3eda9349f9a953d9baba7e5a44fe12c73e6f474f66766f6944c5647e5cf54fe98953f3b875564e74ccd623772738382d9259421ec14ca50760c6518fb17ca70f63eca08f60eca48b601650fb632377f4e2e5b469cb603979c754255433527d4d454eb889a31d51c5133a29a036a2aaad9a326510d5ae29c6ab68db7d1202da33b56a2d4506942a59a4a2b2a2da86c4fd78d2568cb98ae224bb4e58a85ac952bcb9c75d6dcd12c51d7a9cbd4c7d55bd4cbd5596a3fb5b9718df177c6278dbf345e641c666c6d748f3fc37b2326d6b2efd971f63edb808cb327b1c4e91e9b3333e773790eff8c7fcebfe0ffe2ffe6fbf901fe253fc80fd1ddc1743e194df7f04ff1ade9284bccc57edc9f07f0401e049a3177e7ddb827f7e6befa5642325fba2b39bc19ad1bf554cb7e57c64623dd8fe8b710cf9ad3a713fd5db6ab057d09d197b0570de8126c60c253791a9fc533f96c9ec5b3f91cb187c7f3443e914fa26b5a53f85483235c587b7e8e9fe745fc02bfc88bf9257e997fc74bf8157e959736bb6b570839cff0b3f00fa3463e5493d06202c6a004fed57c2eac738b15b01b6c3d1f4dd752d7b363a85d42fd163b46d75c0f20abb03168b5821d40fd0ad59bb5439cbb286d9332a59e9209bf01dbace6337802f7808f89365bd8f3582d0cc7ece3c3f780974b74740d7ab9c52ef08fc05313e5005debbd8139cb90ba566cc1df3e48d444bdc4f6d055e11bb079fb16bd361df3197ca0e5bee6527ed8acc515da7783ed46bd06fbafa0fff7db6cb11e76152d3e6ed6425c9dbed4a28fbd6db668ece393662d1a356128e70158adf51686f2fcbb59ab463db46cf5056cdb9a2e5bb63b8418d1966e5bb6dd8f68f3644db63ce25f6d1ed1a89596477cd9ec88d634ddf288cfdb3ca2ad731c6c76446b96683902c4acb1841563bc9928e3de4919b5e6186dced81ee05d50eea138f38ec1a8b64036d695bb08c8cf0cb078f45440d156621ef2d54b7a5ac05a891ff4ac015a15d01ea7c7f67039e27037c438d61401286ed9a33f9c85f746b418c63de9fc6a6404e29b07efa550c5b30c88930651cc0ded9abed9e28c8611ce89cee78e230dcf67ad6c8d30f2253e8824efd1eafec3fafd07945946d0cde8f90f6b92a907e9581c2bb73c40e7376d46eb216730cd38e3d4622c9bc8aeb1b2667be47d7b9419aaf17c8ef2f9e4272760a703541ab632a1d94f1c2b669abd88b22dcf27d17d2ab5dec2e26aee04964477583da87f23e529182e3f434376512bb987a45055cddaa8f4f19dd353199ce2bb44b9ca1ef2aa4f899f2ff0e10ab762cfa7f8ae32b09b868d6683b126edcd42e00f9e34c32f81e53c68561473a884b92807e56ccc11469837c3780fde1f357fbaebdb0f5c84f008de17143f1eccc3791f9ced21ef6ae0d11bb0fe10debc988d6393d823d6c07410827389abb81137e66aaee126dc949bf176ec23b4fb9edde4e6bc3db7e01db825b7e2d6dc86db723b6ecf1db823efc89d7827de59ccdffaf91273656b79c0136747074593f1f888997e386863f151c13726c206cf617e36a6d9db92346a8bf15580d8770d1f7bf84e197a1073be236504eec820bc5977ee8b31e683393b1eebed449e885514e66eaca1c4cc1d48d9483059ad17cdcafdc96a094a5e2472ce2db0436bf97b25f9ca69cca0856c32b404cdb129ec63b616595d37d8ed11d3b1a9c8f5bc842e5935f3661942a3ec143b03ad9e6dd427eb8eb5e403a155f0670dee6cd839acefceb322ac2e2fc83ac6ea32803b825b45d3ac425c33142300569dc6c535c48bdc15b16d3abbccc54af075f609fc2a94fd84a8142e7b0e8be05e5847fc05ad746791dc077af1c378fc8efb63f531835d91f32ff84b088b623de14961f09c08d60b7e789f47b2c3f0b128d60771a892f7426c8a6333e157b358267b5adca565596c367b075e180fdd35c088d9584327f21864aef730aee6f0581e27ae56c20a73e90e74124f66c96c00fb830fe003b1f24d6129ec2acb439498c7e663dd93cf87f0a18874c3d9209eca06f33436848fe023f928c4f5db6c281b46f7b5c7b105582b0f17f7a4d9b36c117b864fe013e1218bd9672c95fdccd2d808394f6323f9147617a3602a7c6814cfe0d3f8748cb32558b13fcf5e60cff199fc6939cf6363d85839d7c3e81ac79ec2fc92c30ef15c9ec7c663bd5ec5e7f1f97c015f885cf859be882fe64be8aee60bfc45fe9278828b2fe3aff0e5fc55fe1a5fc157f255c8b4d6f0b5fc75be8ebfc1d7f337f906fe16fb1aabb9ad6c1b7bbb71bd02cf75c48ac049dcc1e61bf926be99bfcdb7f0ad7c1bdfcedfe1eff21d7c27dfc58eb03af61babe7bbf97bf0dcbd18e9fb90f958613dd005d9f70718233b310fec60dfb257906fa911c9faf10f287bfa1c512686564b1330e2fbb2fe183927d8bfd8bfd97e44d07dc8e68fb1af30baccf847fc63ba2bab8c5ef61e7347145f8ef5cc0aac5757b29730167f4406f3223b8e6ce265769469f4a3fb305bca36f02388be5aac5fbf443ebc86b9b2aeec4dccc06f60c4a663ec46b3756c0b3fca8fb1cd6c13e6f8afd846c4a493fc6bfe0d46e0b7bc809fa07bcba7e859b6b32d23063bd81433f835fe3dbf8e7cf6075ec6c53dea725ec16ff33bfc2eafe455fc475ecdeff1fbbc86ffc47fe65afe0b5b8dac2296ad623759292b67d7d90f881cdf236edc52474fcec99897a1899e9d3e25273b4b139d3d3d3b2b6396263a3e7d4a7e5e8659ecd4ecbcf4295332b2f2d47153d2d1029b9cecf43c753c1da78e27a259bcbe99265ee9295ee9293f6b66707c4cacd80605f74890b721216689fa438c9226a7e748c903d4c9322fc94a0fc9720feae4bc99995333e4034323d429c4993a85ceac50638c52d09d7ab0bc6bb0c1aeb070557cd674f510eabafd9019f959d3d373f26767a6e7e76986c827520f970f1b6e705878843a95a8f43524b8872c4754bc3acda0554488b23b5a3d423ec188662718a148324296c47844ce4cf03282e4518fa2fedb8d9a3233674afeec6999190b4c474d9d999193913b33573d6a7a4efabc8c76639a76aac71049e623a1877aac6ca0b14d061a162056e4ea74598be9cab9d3153ba467c8074c693a60aa6cd10cd99419b229339a4c99a17491d1cc9471b2cce1518a2943cda6379972064ca99e491d9ace0c105714d2860fd4cc543a9aa958742669409af9b4dc5568a462c64875a66c8a4c43e3c61a650ae366c9bbb20c8d1ba1ca8042b365dd6737d37db662dc1cf9b01c43e346aa730d8d1ba5ce33346aa8428e51e7cb1de737eb385f11265f316a3e19355f36ea7cd9a8f30d8c3a5f6fd4f9b251171a1875a1a151a3d4cfc8367aa6c946e9c2a821edd269875227aea86e99ded417112cd21bcfa6b4a5fea96eae7884f245e69ebe98a50b119403480eaac36594b6194d675753bbd076d3f54c849a2b7e405f3a3439037d57e78b4d58bb7c7d17a8eb8f0db3cc6f2e409845bea10068ab1720ccba991d88649edf2413be34c9146696df2813fad0cb14a65e2836e1ed16ead909b75cd89c85708b85862ca0ad9e857073c550f4c50427139548b3bc19391972d5745a767e0ed54c72672e9049593395767480b8066792373f9b2aca91a22a1f497b453371198e9a898ad24c54e566a2465e1a1413a56c43942d796f48506498fc3d3a488a1d6e36257bf66cf2a4608bdc8cd933a76467ca3a0bb6999b9f9d0751b3a6674e4ecf253683ad883675722b94cc8c69a4f860eb464acecce93364920591f42d3ad0d7a6dd8ff5d1e3f13e28ca860407879a66e4e6216860af517c7e4eb62c524cb4b28d93b7d13d94efa4829090e070f9f09008f97b5084a292704d7a4e4ef6fcfc39f2fea84833fa4ea755483d4c8934357b7e9642899229825b851221532667e7cd30553a9c9a65aed4887d73a57ffad2a1e924863b7bd0170bfde90cf74519ecd3ab49d91761b04fb060f055f0a1575f50a87e1b694a9e0be34f36257f1735655f4c3b791b1b909e99a7d042946dacb28d50b6d1a634800c8e969d2b3458392244691912a96c8969c14980b808ad7c89a42f167a9ee4af7ac60c9bc6187e0931fc126bf825c2f04bb4dc9f9e55c37d61065f42220dbfc81c36bebd6186d5ca50e51e8385728fa1f10abcaaf10afcac8c9c2ce6363b3d6716eb3c7bd6ec59e2fab4b2de65ca4a8ed6cee6e279b6afd1a79aae7e98d1be0d58f588eb01e6c8391d694d6f4e6f30cc52ed44192289372466493fd0f560f1bce12991038aebe3ed0a8063c0970a3e073e54f01ef00eb019580fac06e60173c41b430aa60213148c0686032940421b6f553472cde89d107b71ad9c3815d7810274e25a01e7a785cc663f033f129adec4d05f4b696769ba92a9cc9c9839d7983ec398699e691695cf3c56b64597cb19a693b17d8aca91a643510ea072e463659cb09852f635287b988698fa997a52d9e389655b6d5c4c9dd04f6369abaf5b00264a2919d41f2fdbd86bf2d0a49e3194bfa0bc677207651995f794b2545fbf64720ee54913d8cbe410952795f25f067551d213d7267ba9fcf8b1b22dba5cee30d9a2af6f30598bf2352a3728e5cb2897982c409943e592666526ca6926931e2bc7a24c03069b245199f658d916ddb08c113e60d29bca188352a66c209e5f933937280d2911540619d4230c64f7013c4c9ca9f479ac6c8b2e978e26d6d89a53a91637a7347f8a52ae1b969a3acdcf2dca1f35159a1b9a2b54fef8c4b28d3626933417356734f49cbc521e33a87fa941ccd07ca8794fbe92a379478378a159af594de5e636ca36f62a3d2cd7bc88ed72cd2294f33488379aa7a99ca79453f5f5091a441dcd70923d854ab93e5c93a0aff737b9a3e9a909a3b2ff63e5e3f4008db7c64da977d6d8a3074b0d2296c6884ab96ea96e604cfd405d8bb286ca07cd4a713d8ba96f3d567e0f7ca72e529f521fa7f2bbc7cab6e886e511f57ef4f32995470c4a99f2be7a17ca6d54be6f501a52e83d18f53a2a371a942b353fab97a99fa772e563655b74b97c469d871eb2a89ca19eac2f9f6aaa6b2eaa47aa87aa078852ae1b966dd19bb58913b142dd97ca3883d280a28c088a1bea1eea10947ef26546ee2f1d41b995ea5ba9ee26e645eec61f88b718a9fe9a9855b913b5891173278fd6798852b491246ad320f64a121d15205d473d80da07f0df3043dda1b9f60eedb5a7f6f6b4d79e288b89b298288b89e24894074471944b4167b53423fe46b3de03aaff413dff49943fa84d16d16f107d2ed16f509f74b796dfa3fa9be2ce09dd1d4149141f3ae37aa2fb10a5b3e88707123d907a260ed962e9a2784393ce3247b55f94449f43f43f89fe90280f89328738d92cb7a17e76d0ac3e8428ef8a36dc85ea39546f4f1a36a7961ff11aa179e2c795385921b203de1599122844ef4d52f4a6639da98d33519c69ef19a29c21ca19a2b427ca1da2b4274a079115f10e64fd4aaa57523d91ea6ba86522516c49270e44e948144fa2b8504b6fa2bb10dd85e86e447723ba9ba04bb9e4279cdabc447b5fa2fa686a3f962863a9fd58a2c79266dea4ba17e9f6596ad39de8cf12dd838ef5a4a33c0585e5539eb79d72c17c6ab390da2ca2368be4a3a81fb214f7904ba2fb52694fe5746a339df64e27fe8365fd9014c1d46690a048cf509b41a0c8771acce9fd60576cc5fbbe2ef4beaf07bdef1b48effb46d2fbbe49f4beef707adf379ddef79d46effb2ea6f77d97d2fbbeafd3fbbe3be97ddf0fe87ddf4fe97ddfc3f4be6f01bdef7b99def72d156ffa72155d273612eff87235136f8b23dba16715ee2828034a155c02ced133680c59346387c0fbbf808fc5bd2d7cdf21de37033628403461af2910ef9c2d011055588efe186cc906aba89c49e54a2a5fa5328bca59548650f98224bfcf2c2c1a4b360ba27a308d818fa97c8bca9954aea4f25579b473cae5a91e42e50b28c5f3208db97629d60092b82fd57eb3b8c367ba5964cde64166eb5937d8e7ffd09faec670ab7ba4d3b6d85ff284638b800b54aba2f286c1be0bba0a836f779fc843a9b2fd89cafb8d3cfd231e2a9eb0ef42cb9e9af8d195ea6ac4b1badfe8fb011d7222dd21e09aee33a2b778f350f7adae40b75daeb5d1e77f946dbdb2adfdaf6df19fbfd95fa4af953fb64fdb48d53d6afcded2c6adf4785ff795a10e755b206705e9a142f7baeeb0e13969ff25d2d372596754ee83960f90deee2a941a614fdd21e2e884ee13f454a3fb5af79cee23a513af163c14b7260f68b70d65d59d070efe433d563469a0a53fb7ae15dd795d95f0649d56572ba4d76bf41ad5aee9aed2161ed0b8f77f30d26ad9ffe77fbafb86230bdb7b7fd31eed743fff5db41016d195b5d1e23ddd0d1d72595da1ae48f799ecb5a4c9c3bab3547f4f57067d9ed76dd57dfa4f2cf3ff5a03622c9f90add87c0c3dd6f2daff26078d1a6f737f5dcbe8f77f83bffcad54a5ff23fdd7b61cd51867da271e75dbb007c36ff8fe2f8a05e729be17b5c595a177e96eeaaeca9edf7856e5b87ae2aea0699c3cc11a15865ea1fb488e71621cb4e6c74a24fcf47f55f7985d750f9facabbfe9a1c4703e7bc23cbcf31ff5f6a41e72ff6be94afe71cbaf30d39c1272ebeae41959b14ea112abbf1576d27daa7bf19fe85ff7c57f6d08897557ae845ad0536a6ef8d82067eec66c31b77983e6838f23f34326dd11997434f6c7e213c0e2590ab2eac1f844b2543682f560a3d858d60bb9f55ce4dab96c114b439eba8e4da0ac3a979ee07b0e59f597c8600fe1b39c1d456efd2a72e9b36c0d3bcf2eb2b728c37e1b19f64db68b32ecbdac96fd85f5981a39f501eeceddd9973c8ec7b1833c8927b1433c95a7b2c37c041fc58ef0c97c32fb8a4fe519ec6b3e1dab87e37c269fcdbea5277c4f89a73ad819fa359e737c355f8d7c5e627124b9fc1cbb3d6b8f8f78c6cc1aab51f1048778725bfc72903b3e9c34a28246bc507ae3c3492fe2e9be107a4e50fe5da1de28fb42479c74c449472a686808caa16c98f204948af4c5495fe6d0d724668975c82c64cc99f874a175497b686c01b85b8c8f8a9e623642f6ff1a33c54a653b78174f4c5943a3bb4111cf4d7585aef63235e9d794f46b4afa55937e257af64862c5f848d07209e857a06b0bd2b50d3d61a5218d77a0e7acdab107d0bb2d56d40f91d30bed8b67f3ba3067d2be0369df81b46f47dab7e219d0bb239fc6a7b18ea47d473e83cf407d267f9a75124fe1a0e56cd8a333ec918d720eace2425611bf91f4323327ab5889a760e8b9c69e641b63b2870938b4074df8a64496e8489610fe1889b5560facef4c49d712f9a344fa7532d0af35e9d788f4ebde4cbf0be1a736d0ef2bd0c872fae527a16515b4bc06e75e8b756007f8f03a501a7f0b6a17b323bd6be8399baeec0034de8134de8134ae218daba0f1f3288be897a22ec0bb55a4777bd2bb25e9dd81346e65a07147d235272d77212d77212d77222ddb928fbbc1c7a7a2141a77265d3b93965d48cb9d48cbaea46557d2b287a2dfa5f07d13d2327c9bdfa0bb18d57ef75af9ccf19ba6ffd8fafe2c7f7cf6faccf389c3c7ace9d3b8aff1d3fd81efcfdeaf795b7afd499fb5ca6759ab1f0fcf638d9f6ecc6383c167adf299d7cae7297c7c3cccf51f1fa2b4f2717776b7543e92db02b72cb719ee52d307c735fbb84da69e446db45b4ff9e3fad0f58af2e9ec6a2d7fbafed8b548ffb175ae6cfae8b97eca39a9737de7d19d2a3b31a79e0e0f1c7adaafb7abb733b7996cf394cd489b249b181b5beb106b5bab7b36b65677ac7658f959f6ed606e9e605660f6bed916f131dd66e2a119a0bea83e89cf2ef58b8445f84c564f469bf7d543f109300e320af19b66e461e4acda6bb64565af32977e966e48570c227a7b25a2bbc3e2e11823f6182383e1b1221275a731e28bd1b108b17c09bc7d30f9f924f8f96e8c16f1446b2e79781e79f53c78f54db4bd0f2fdd485eba8fbb7137f63ef7e0beec03eecffdd917f4b6c7bf78380f67fb79248f44cc8ee25188d97d781fc4ec389e82983d840f41541e06af2e80578f61857c1c7f0a517922fcb988fcb98422f715f2e1eb3c97e7b31be4bd37f92bfc15768b7e47ad9cafe26b598578fe8e55f21d7c07fb91ae8bcd16cfccea1ef2205d051fab2be57998c535bc3b6afeba3f41d5f2385d014f02c6ea4e60ef51f1ccb5ae122dca1059387227095001468031a006348009600a9801ed74e79839301ef9d60460223009c8c42a733666ff2c201b9803cc0572908fe7627f1e900fcc03e6030b805ae471bf0275c06f403df03bf8141c750147d7c1d17570741d1c5d0747d7c1d17570741d1c5d0747d7c1d1757072029c9c002727c0c9097052084e0ac149213829042785e0a4105c1c041707c1c5417071105c1c04170771b673a49d6158c18aeb7c764c056d5e85d64a7820b8efc72cb016ef005802568035e0017403bc80782001480492806460003010480106034380e1c078e86402301198046422039e8d955816900dcc01e602b9c8cbf2807c601e301f58002c461ff7811ae027e067400bfc02d402bf0275c06f403df0bbee11a47908292bb9afae06523d82b40ff940f8c510ddf77c38a49cac7bc0a702337597f8d3c01cd477ebaaf97bba6a48cf75976187cbb0c365d8e132ec701976b80c3b5c861d2ec30e976187cbf08c02784601242c84848590b010121642c202487815125e85845721e1554878159e216cb20752ee81947b20e51e48b90752ee81745a48a785745a26d618bf00b5c8077f05ea80df807ae07748e4aed3710fdd75de0d754ff29eafb90fa4f5c7f720200ee3215e77139e5f01a92b20f54dd8ba089217f1d1341a0e43f20b90fc027f03588f36bba19df7307e4cb807465537c01b5ed19d75e73e62940181384310228a110bd77d8af396a2cf6f30aa0e61360dd71d02e52cf7424fdd31470542c779c862e15df02713ec3f86fd37b0ff2a382dc5fe6f70f4ab68b385e7c31f4c943e0fa145395a68d1e2044fd17d82565bb8d09704491e41824f9833ec5308fb14c23e85b04f21ec5308fb14c23e85b04f21ec5308fb14c23e47619fa3b04f05ec5301fb54c03e15b04d056c5301db54c03615b04d05ec5204bb14c12e45b04b11ec5204bb14419745d065397459840cc4027eda01b004ac006bc003e80680738c8b728c8b728c8b728c8b728c8b728c8b728c8b728c8b728c8b728c8b728c8b72f875395b815e5702ab80d5c01a602df03ab00e7803580fbc096c00de0236029b80cdc0dbc016602bb00dd80e14002780934021700a380d9c01ce02e78122a0187808e9d4d84e804ecba0d332e8b40c3a2d834ecba0d332e8b40c3a2d834ecba0d33268e0283470141a380a0d1c85068e420347a181a3d0c05168e0283470141a380a0d1c85068e420347a181a3d0c05168e0283470141a380a0d1c654b302e9e039e075e005e045e025e069602cb805780e5c0abc00a6025b00a580dac01d602af03eb803780f5c09bc006e02d6023b009d80cbc0d6c01b602db80ed4001700238091402a780d3c019e02c701e28028a812b1883578152e01af03d700363f507a04cfc8a01f0105eae06dc74d7e0d3d7b83746850fbefbc28f02e1fd41baf3f0e96bf0fc528ab525d06809345a028d9640a325d06809345a028d9640a325d06809345a028d9640a325d06809345a028d9640a325d06809345af2d81c958e334c06a60053810c601a301d9801cc049e06660199baad18198730320e61641cc2c8388491710823e31013a33c1f9807cc0716008b71be2f102fdc1051dc219127007e21ed67623e83c42590f810a2d205487d1552afc018be8068f40ec6f158921e1106e37c18a8c375171047ee433bee40771c1ba42ba4e8351cb3d62468490b2d69a1252db4a48596b4d092165ad2424b5a68490b2d69a1252db4a48596b4d092165ad2424b5a68490b2d69a1252db4f407b4f407b4f407b4f48712af5b9b3fdb925c0b3fac851fd6c20f6be187b5f0c35af8612dfcb0167e580b3fac851fd6c20f6be187b5f0c35af8612dfcb0167e580b3fac851fd6c20f6be187b5f0c35af8612dfcb0167e580b3fac851fd6c20f6be187b5f0c35af8612dfcb0167e580b1fab858fd542fbb7a1f1729aed7ce053bed05820cd7847793c8b5234389f8fc07624300a188da83e9105f24940baee0bcc8687f8146ca7623b53b71bf3c26e0e4fe0f002cc8c87f86ac4c7cf906146c10a15b04205ac50012b54c00a1558514521e78cc20a278a39021d0127a013d019e80238035d0117c01570073c706c37007306d6d85158614761851dc5fce9b77d7ab34064ac41a8070321182761d886c36722b08d047a00e2d313e805f406fa02fd80fe4034100bc4a3ff042011c08c08cfa8806754c0332ae019156c10301818020c45fb61c070d453b14d034600e321e10460223009c88444b3b1ca13bf53970dcc01e602b9c8a5f2807c601e301f58002c467f4b30cf3d073c0fbc00bc08bc04bc0c2c059601af00cb81578115c8ce5602ab80d5c01a602df03ab00e7803580fbc096c00de0236029b80cdc0dbc016602bb00dd80ebcabbbc976003b815dc05eddcfec28700cf80af81af806380e14a0fd09e02450089c024e036780b3c079a00828062ea1fd65e03ba004b80279af02a5c035e07be0a1ae181e5b0c8fad41e62222e361ca17bce1c13e8817bea0f9c38b03293bbd8d99f735ccbc227f7f0d99c0b7881b7f22522ce7a9baedf0e6afe1cd5fc39bbf4646338b4fd4ede1938059d89709e421c66026e78b30021603ab104b56ebbe662998e776639edb8d796e37e6b9dd98e776639ec30a1f30014c0133a09d6e0d728735f0b8c3b05c2d2c570bcbd5c272b5b05c2d2c570bcbd5c272b5b05c2d2c570bcbd5c272b5b05c352c570dcb55c372d5b05c352c570dcb55c372d5b05c352c570dcb55c372d5b05c352c570dcb55c372d5b05c352c570dcb55c372d5b05c35ac510d6b54c31ad5b04635ac510d6b54c31ad5b04635ac510d6b54c31ad5d0fe6d68ff36b47f1bdabf0deddf86f6aba1fd6a687d0bb47e9362860fb4ef0f2b0422034e86765374ef41c31ba1d177a0c1f3d0e055718dafc56a2317c803f28179c07c6001b00233e14a6015b01a5803ac055e07d6016f00eb8137810dc05bc0466013b019781bd8026c05b601db8102e004701228044e01a78133c059e03c50041403f77595ec01c6e61fc09f005dd382afa9016ff896bc1e400e8b196720be23074314f44214f442f6fb23b2df1f690d7608fe7108fe7108fe7108fe81fc16d0002680296006b4c36c690e8463decaa19c7b37bcf510bc7537f4b80e7a3c084fbd0a5dbe877cfb0c3cb4141e5acaa731c66700b3b02f13c8c33c63091d1743c7c5d07131745c8c19a9bc8d2cb51cba2f87eecba1fb72e8be1cba2f17cfbae8fec4fa7f3cb899004c042601b9580fe501f9c03c603eb000d0e00c6df7d60371be0671be0671be0671be0671be06f1ba06f1ba06f1ba0631b50631b50631b50631b50631b50631b50631b50631b506f1b406f1b40671b4063c7d0a9e3e054f9f82a74f71e68390ed3c643b0fd9ce43b6f390ed3cb8d90f6ef6839bfde0663fb8d90f6ef623768a0cab0219560532ac0a645815b0f50526ee82ff04fc0c68815f805af4f32b5007fc06d403bfc39383104786637db25bf71decfc1d6b4799861b651bd5949f7507c4dc19849589ec1d057c1c22c87ae4069c478af7837908a24f286c17a67b1ab428dd722ab7307cd31d80d71c80d71c80d71c80d71c80d71c80d71c80d71c80d71c80d71c80d77c04aff988bc261359c46cc8960564037380b9400e59a60cba28832ecaa08b32e8a20cba28630b75f7d933c0b3c0226009f01cf03cf002f022f012f032b0145806bc022c075e0556c0ba2b8155c06a600db016781d580788df585e0fbc096c00de0236029b80cdc0dbc016602bb00dd80ebc8b88b303d809eca248558e315b8e315b8e315b8e315b8e315b8e315b8e315b8e315b8e315b8e315b8e48f53b22d5ef8854bf2352fd8e48f53bc66c39c66c3956b8b5ca0af74744ac1a442bb196176bc7728cb6428cb6b3186d85186d5fd0681baebb8f11578011b71323ae443fe26681860c8f8beb313d61a94a58aa1296aa84a52a61a94a58aa1296aa84a52a61a94a58aa92f5412c18afbb0ecfbd0ecfbd0ecfbdae5c6739018b9d80c54ec0622760b113b09818698761b1c3b0d86158ec302c7618163b0c3fbbd6c6dabe149e5a0a4f2d85a796c2534be1a9a590ba0cbef810bea8852f5e57d6efa7206199b27e2f87740f91b7d5206fbb86bcad0679db35e46d05c8db0af4eb782f487a0d925e83a4d720e935487a0d925e83a4589103a68019d00e763007647fd4423a2da4d3423a2da4d342ba5248711b52dc8614b721c56d48711b52dc86146590a20c5294418a3248510629ca20c54f74550e6b5de27c34ea62c5f30632d3f5ba87e2aaa5ee22b8bb08ee2e82bb8be0ee22b8bb08ee2e82bb8be0ee22b8bb08ee2e80bb0bb08703ec51067b94c11e65b04719c5b0d990200bc806e60073811c8a26adafe7dda157ac1be0595a2567d6d2f51271ad44be4682fc18dbb1c88e02c16505b8ac009715e0b2025c5680cb0a7059012e2bc06505b8ac0097b7c1e5ed5638fc011c9682c35270580a0e4bc16129e9341752e501f9c03c603eb080e2da63de02ae6b886b790ebb0dddde816e2b14afb8068e4bc0f1557884f0861ae8ba92ad05f7fbc0fd3e70bf0fdcef03f7fbc0fd3e70bf0fdcef03f7fbc0fd3e44fb4a44fb4a44fb4a44fb4a44fb4a44fb4a44fb4a44fb4acabae3b14d00128124201918000c04528041babb88fa9588fa9588fa95c8906d5bcd901763df1268e639e079e005e045e025e0656029b00c7805580ebc0aacc0185b09ac0256036b80b5c0ebc03ae00d603df026b001780bd8086c0236036f035b80adc036603bf00e78791733c10e6027b00bd80bde8e02c780af80af816f80e340018e39019c040a8153c069e00c7016380f140117c06f31b69770cc65e03ba004b8a2fb0691ee1b44ba6f10e9be41a4fb0691ee0422dd09cc43b5dc9d19c1c295f0cb4a44bc138878625d27fba72f5ddbbb4fd70ec415ed78f867226283b8b29da23b062fd887c8f72f64c565c88acb90158b1157880858800858c033b0be9e0ecc64cefc696016da660279ba4dc8f18af98bf0a05538c76a1cb706dbb5d8ae47bc0bfe2f624831fcbfb815ff2f6bc3ff2fb69947be0b9fdf01ec0476d168ada4f8df743d57c4969fa0896bd0c03525c68819fb2ea42ec53810b1a61291508b48a8c5ea8deb4a204509a42881142590a2045294408a12485102294a204509a42883146590420b29b490420b29b48a146590a20c5294418a324851a68ce24b90e212a4b804292e418a4b90e212a47804291e418a4790e2511b7340eb7703e491ae55467a25493814fe318c62d3058cf2fb18e5f711f3b588f95a1aed9dc17529b82e05d7a5e05a5ccfb90eaeef83ebfbe0fa3eb8be0faeef83e30a705c018e2bc0710538ae00c72277ba0f6eee839bfbe0e63eb8b90f6eee8383fbe0a084e7234fde01efd98dd9e73dc47031c39442afa5d06b29f45a0abd9642afa5d06b29f45a0abd9642afa54f888ed75bcd729f101d297e37d74d8db88f4151300fb446aba721aad523aad523aad523aad523aad523aad523aad523aad523a2d523a2d523a2d523a2d523a2d523a2d523a2d523a2d5239ad5239ad5239ad583f37be0fc1e38bf07ceef291e5109ce2bc1792538af04e795e0ba045c9780eb12705d02ae4bc07509a25e3da29816514c8b28a64514d3228a6911c5b488625a44312da29816514c8b28a64514d3228a6911c5b488625a44312da29816514c8b28a64514d3228a69298a15607b0238091402a780d3c019e02c701e104fb21503f7d1fe3fc04368490db8e9ea953b085a25d2d4d3757ee16db9cc81a202f84444a8fcafec7d09f6bed44afe74ad8d6870159a2b65e2fe9db82a380f980f2ca07ca81edcd562d48b79ba14b14fccd5e2de43a932f389fb198840ec1ce63f4fbaff20ee0a96418e1ab4fe1611f204b546ac41b47b24e411774131269f039e075e005e045e025e069602cb805780e5c0abc00a8c8695c02a6035b006580bbc0eac03de00d6036f021b80b7808dc0266033f036b005d80a6c03b60305c009e02450089c024e036780b3c079a00828061e62148abb936ab297b095d088d006665fbaf33900325541a62ac8540599aa20531564aa824c5590a90a325541a62ac8540599aa20531564aa824c5590a90a325541a62ac8540599aa20531564aa824c5590a90a325541a62ac8540599aa20531564aa824c5590a90a3255c1236d11fbee23f6dd47ecbb8fd827e4ac829c5590b30a725641ce2ac8590539ab2067152c770fb25641d62ac85a85b9b212736525e6ca4acc9595982b2bd90d78ed0f401970933cb80afaa812ff75011a11b3c23db2b8ec2345e42329880ba9ba9b98ef6e62bebb092d5d8007fcc4241ce5cce3e9b7c157e8eaa0833ae8a00e3aa8830eeaa0833ae8a00e3aa8830eeaa0833ae8a00e3aa8830eeaa0833ae8a00e3aa8830eeaa0833ae8a00e3aa8830eea206f1de4ad83bc7590b70ef2d641de3ac85b0779eb206b1d64ad83ac75b492adc558f915a8037e03ea81df8187ba3ac85827eea121d6892be7057c3664cb462e6b8a23ef2ad1b098e64571e76f2022e0106406c329837dc43a88566d46f6bf3b5a03cbfcc4ae60c5ebc134bc1b341d24f486d9288159d12f61398931c838ce22fe2f9ab8ee247e998b51cd8dad406d25b00a580dac51de6e781d10ef8189fffa26debf7b5379f3e12d40bc13b609106ff3bcadbc1921de9dda068867e6c41b802794b729c47373a780d38078ffe62c701e10cf4816030fe9b73ac52f7bdd4714198295fe7011bdc0b7ad88847c38f6f5c2a8a9c1a8a9c1a8a9c1a8a9c1a8a9c1a8a9c1a8a9c1a8a9c1a8a9c1a8a9c1a8a9c1a8a9f93f729deb5df0b503d809ec02fe9beb5e5760a3ab4029700df81e68bceee5a9dc0d4ea29ce83a2c7a5ff70b457b31abcb6bcb6aba238e352533c7de2af61ff20c710fe6b0b20aad515a96218efe86d69fd15ae32978a1b863538323aac94707a2a5dcdf79ec11efafdc479ed69daeb93da2bbd0c311e9c5931b95cc09ab8a4fb06ab8803657e84a8c9cfd1663ef7ee47bc5c87e2f20ce5d50ae0b8b3bc207d04f15fcef6b9e001f4cd4dde003b04dd1ed015fdf62263844576cf274eb30ca0f61ee3a88585f80d5870532d30e8025600558031e00ce864ca0189940313281626402c5c8048a9109142313284626508c4ca0189940313281626402c598c98bffefb8eaa2bc39249e7815bf86fadf5d75d1c263b4f0182d3c460b8fd1b25bba6a560e5400b7813bc05da012a8027e04aae917faab61b18a36aebeb51a67f45774dce035f2159d227a12405c95154f03f8d2133b1574652708961f080fcca3cce31aeb48abcf41f0b273f0aafb94b334faca3da5a732f454aaf4745bb98750447e2bee1f24a2d701b4562e507c448c854fe9fe80b82fb006f99923ce52a0f47e4de95d8bdedf47ef95e8bd0c59852dcef003ce7047f1c6a3f40c4d3cbc2c013d0ea055c86788296a9c652bceb01b672850ce207e7d51cede4bc9f33f8234ef31f114f87d9cf73f7457e43a5d3591a52a50ee886895794d3c83f02924398ff3403fe02545b79dbc7e38b29dd174ad5248b55d91ea0479be317abaad5c3b133dd573917b8ae7272e208fbb803cee02f2b80bc8e32e208fbb803cee02f2b80bc8e32e208fbb80fc6d3ff2b7fdc8dff6237fdb8ffced421bf9dba1b6ae7fd1953a71954ee468e370e6bd38f35e9c792fcebc1767de8b33efc599f7e2cc7b71e6bd38f35e6490cf20837c069afa42b91e5a87deebd07b1d7aaf43ef75e8bd8e2d845f3c033c0b2c0296c03b9f039e075e005e045e025e069602cb805780e5c0abc00acc532b8155c06a600db016781d5807bc01ac07de0436006f011b814dc066e06d600bb015d8066c07de459cdd01ec04760105a09d004e0285c029e0347006380b9c078a8062ba4b731b23e536ec5608bb893caf0e76bb0e0fa880260fc10b3e82360f91a7c9d73abfa0f56ed335ce6278c035b2b3118e28436b11b5af92e7593037ba767e94bcdc1d1eeb89bd5e186de21e5c778ab585ca7d779109ec14f3a5f0609a192a7054b5327ec51177e8fe911871f2330dd538aa1667afe5e26916f37f7aed0c5cd670710f61188e3888230ee2888338e2208e3888230ee2888338e2208e3888230ec23b96c33b96c33b0aff07d792fef7f3f8c763f13fcfeb5b7b9e44c9f595515ba958bf40b91b5aa0dc572a35b887540abdd77091899862bc142b5710c45360a564fde1e845be467814f37639f21fb462e2f701c43b6ae2adb3dbca9babe27d47f1eead782f52fcafe16af9cdd6bfed51a2bb60f0458a2f75b0631dec58073bd6c18e75b0631dec58073bd6c18e75b0631dec781d76bcdecaf5969a36ee8c54b775f5027e789fd9b377c41a175152beb353a178eb4ff071f114ce0fca15df0a65c6119e2bae227c41777c8620620fa7d56419a26921b4aa85275fe7c2432436103ab8211d41f6a8612cd7cad5aa9bab95eb40fe7ac3bfb971c35fd291477151d200fa0d75263d8376e297ed592e0fe5eeaa605564a4ab833397c6703ea6e48ab323efe3280e90521f7df4afb838f19b3c74946aa7da937e7147c32f089be8e94bf5f4cbe2bf08e8e9cbf4f4629117ebe9b3f4f473e2cde356fa2f6ad6ff383dfd8ac8b1055d172e2d968ee8e9a5fc8841fb423dfd3be133adf453426f3a93365423a18d0ee2f7ea73b9ab9dfe6315cca1153b67be86ef6bb8c9550d8fb86bc38a864d7eeebc9f7424f6f79847b1d2fc47af6e8f8d55fa578d24fedbc9fae12729af8755243ff46fc33a8bff02916b151a626f6f67ab566b229d25b175f70a0d89080ff374770f6fac0cac1f901e1438d0c7c23fc53f2c63c0fbef260e1996b87d4b5c6262e226e948e0b09088244f23331e3038287c5468426cef5e89b1fd23c3fb8b77a67575d236e914ebc258bc9ba76778584404cee7e0eee9e9eea656dbd9dadbe31c91a16a357f76da9b4387be396dc106bbf19693d30666f5ee9d35306db2e578bb0de6e3766666ee1c9733237a48fc0b63c7be103fa87f460e24a4be49420bc5031e926665fa523dfd9278b75cd01b1e0a5ef4f4ab18a13a7dfbc97afa791e4e96109a7a1e9a3213ff8fa0494fa41fa117a198a267b70f1ab4fdd967164c5b101686423a32626b56e696b484d8c523472f8943efd40b7163a370b38ab83101fd4df88b5afcdf03d845f98e9a85f83f09a9e1ae76bcd5739af0fc86db2dcfcb2353521a4eb7383bf42fc6e043f4da8e46a0de9706f2cf1a76f27e0ddff0f1d291f8bab83fe3654ef943d2a783a2cf83c4a94c5faaa75f162bce56e897c4ea534f5fa6a71737a3cfd2d3cf89e8afa74fd6d3cf8bff67db0a3f45cdf819a7d0d5fcca3ca2eac2b98ec69f8332fefab6d25a8cb3b7e83d7e61f503f04c6fe19901123c1363cb552d1cb2af144eaa76536bdcfb4a8d36e059c9f9697e9c4bbd1b9c78cf19f121a3a2bbf59d15372cd77e82edc8e7864c7e6378ea7af380910b53da77b64c4c99d5cb2d7a527fafb18b628624c566f418b72b2b73c718a658e43758c4d4c0225603f9fb0def73f7861f608dfab8866f15fe0e833f8f278e1cf770572b77af600b892f98bc7e78eaa619f3b6d9a75bcc481d94dbb76f76d29c1c9333dc6590a663f468f3713b3267ed7a6a6e46bf01f1cf8f19f342dccb73631a5ecbed1ed545190187c9921e8a857f514692b5e0414f3fcd53f423ec3059cc43193103f4b1658212f1e171e956a188faa1562af8b26496f6e8a7344bbe96c238c063e2e3c5af8c43ffd209fd311d64cf57191ce92d6ddda41ccbb5f072abe63d9046d976ea418c52ab8169622779449d94291d31f2643e824b16ce8e13f7e2dd8f9be4573ee43f17cc40c53cc9b8443a90a997ab0555bc05da40be2c538b6b0455bccffb3b79b24c3d5727fa15bf0ab287b42253cfc7b676b6223a5b21cee6465e2953af140a6ab92e82ed201f96a9a5e51c54e414dcdea06dc98ff4df4b90e7be0fa9ad191b25fc2354f6888870a8c0565dd56f5cf00887505f9f60bbb4e9e64163fbba47b9ba44ba4baa478f264c977546bf14d24ed619265dccba1ae88e7b3cddf0909b4c2b1b2c1d69f896f769a86e18c7a7a63668e531662d8e022711b23fb07ad6e8d377d19bb1dc1be24b1a4f80155e210d588abda4811eb2be2d1bc7e55de9bc42d5f06f7807dd03f91ca22f3dfd34fb8335b56fa20fe22afa5d77f11f6274647d53e13bdd64dfb1b3e5cee7c104ef1c9b19dbb040e645915b47b3abe0d426d826d4cadd2a58858cc36ae0e4df1f4c49abea5709c11d78357cccb3a1373ffee846e37133f4fae2c138873b4ac8999f96d6b002fd5f90827148f0a30b4acc9f4112f75322a9b65106d097eae997c4353745af3348b67eca38f331683f4e4f2fa16b75e046e741dcd8357123260979c20e6fe4cba55f409897a74b23770f6b83fa7449eada6da86052cc6f62145f4584e9c0ba368b3114edbc1ae71b25d8f09732368d18b12963fac61123364e4fc9edd72f3765a028c5ec3c6be7534fed9c85397a004dd07171344d37468aaba48978250b71644df4a57afa65f1ff6cf4f4657a7ab1f815253d7d969e7e8e4bacb5fe8b9af5dfd4cf456e67401fa7a75fa1ff45a5c22aaf4eaa842ec4bbadee72166afc371a7193668d79b4816bdad08b0842ff44374dbc94d06822bb18b952cee4df3837d12ce4106e900c865b488f99e8e5e445e34342c62f4a1efa8a1fdfdc70887b3794f2848669ce43278627e7c6c5e52627e6c5c5e59987a5bf3c6ce8d249e131fdf269eecfebdeb34b73ee94ec47fc6a92798becc7ddca4a9f16de499d151afa74dada35694949696ba423914ff58a1adfa3e1169f3ea04f74a2612f1662f6452f764dfdd835a59769eb863f1d1af274eabab5a94949a99822d685a3a7a722deb896d4a77f82b04f90ee5df255c53ef1aa509b6e7f631fa9cffdf4fb0d77db30cf443ea7616d6adbf651663359039622236ba6035730c0f5fc570c9f1112fa74ea6bdc79f384ed0dcf2d1f3a3039f515a18e9e3d26f440aa1ed550c8a70ceed3375919d32ee4b1a94a6c38a01feb2e34225295d8b0491f1b5c2836a42af1b09662803fbcc71e1a0951c6ae3efe8705485e069a71172af1142a71961ce40c9ffb0ccae93bda33392230d6ddbdf710dfd4c1e153e262a7f418eddc27c0b3976b97c801fea143fcc36798f7981ad33dbe7bd708b7eea12e1d2d3aa7c5468d0c0e1915d5a54737de29c4c3cda78b6307abe0945e21637a084e8923926c9422d9bf59137da99e7e496460828e7cdc9eb20b997e95dda57cdc1f121bd24fb3074ad4fb4b422417bf29038985c04a528cc01709abdb21940ba95ded34fa9c6d6fc6d3a951b181918ea9c9b967fef274154191cf2db2499ed92364bc71e6cc3ec3bd633c07a5f63aede2f9a8580a4184ec7f3674727cec94087146b146b3a59529ac8f54cbcedd4a5bcceb8ba5f9f1f18f5e6d5cc5d9926ce389d79bec39764ed0219b2d594da6df61df916cce90cd907e9aae1a7016071da5c8119dac2922bae17caee68949f90969fe43c3c207fba525cc33ef397f3c3fd4101f37d2db7b641c3fdc90307e7e4ff44ffd900dd2151bdc205dcbf4a57afa6576d880be4c4f2f16bf78a5a7cfd2d3cf89bb47adf45fd4acffa67e2eb26b06f4717afa15c5abe3b05a4e213dc8f4bbca4c28b72fd4d3bf53d66e2dfb296187486f583b49cb640ba5739acf39efd2f0c7b81f6e8e69f8032178ab34e5519cfcdfe8549f28f3be8ada0988795f75fdebb16f7d3061cfa6b10593f67c8043f64aa31fbd278dc5641efbe8a838371d4b32cf56e6b06759137d999e5eccc71bd067e9e9e778066bad9f22d10f78f3840c61e0ad3d78b3919953d908ce3caf5c99f8e1ae0957ae4efc68274fe7e31aaab943c38e861ddca9a152fedf785260e34a02c7b9e338ab0777261ee97878c26d6ec63f6f58ca9f6d18dc508f73535b3a776eb3a823d397e9e9c58a7d64fa2c3dfd9cb862d74a3f45cdfa19a7a797d01d4a2e6630fe8bc2633877158b5a573b7f3ebe612fbc77079f1c230527c73cba904cf140b4a5be172a3cee624df4a57afa25f17f06f5f4c97afa79f60393e78af95299c15ce115e9f0b773c5dccf071737ec6e63ae78f5e34ea717b73d55482c14b9f81dc988b98adf881bd578aed0166b485aa8a9bc6879d978e27b0840e1e9314bbb44760f4a3019a9ee332134617cc04063b3ae3ee176ee51de764b827b3b750c36f74df4094dec16d8cf25283022d92b745cdf865363ecba75b24cec12dad74de5d0dda993b7bdd089ccc94de86409e9e42b7195554fff564f2f602f18d00feae9c7c5efe7e9e9dbf4f423ca7fcf6cd9ffb166fdbfaed0d5bc70a24c0de7559291bef559f17b888dad55267afa09c5d2722fefea7b39394fd81354d57468371c2bac816dead7a1d1bab61a576789ae2a5948ee6e9e5e72a214a957793757d9ee357d87770f9fd87f79e7086fff389351ea3ee342a2c73aba4cea99342d92372c91fc133d7bc4590e37ef3dae67ecd35d6d7ba678f9c676573d17d8cba96320b7e64146a97d3ce3fc65cbb807f5972d13e4eb171833abaf99bd45afc15ee101c183fcfa45ba453827fa0ff0ed60efd5c9c9dbe13ff129aefd65592195d0e472d9527c22657f09887431d2458c2865e5ef15ac71c71cf084d47cb06f7c98952625cd716c4c72569f3e59a9c129bebe29c121293e3e29e61d7d3aa74a171b4abc7ac4cf4f495910971c34a267d4c8a0a091513d4788ff3d198cf3b58376bbb6719d8174295fa2eb9e38b77fffb9896317588e341b1cee3bc0cfc9af978b474f6fcd48cb85e631f3070f9d173b7e706098efc87e81c9411d1d02baa69017c8671092ae507cf20bd6443fa9a77f2b6286a063ee6c475e23d3cfb0eb3477caedb7ebe947590d694cd0fd0d35d6288358a4896b238f29cc2339ab77efece4bee33ba6a5682c43123c485521c1a4b0f8052929f3e342fcb9efa3a0d48ebe9d9a2b4ce1e3b0546ee4494f6660e52a8d468ea822fab392f82513477155235a04bb7fc2cd401ed4b0ef091c493da3a31f1d7a325bf2d97b4a05c854bbcbeb86a63307a8bc429d55adb98e0aeb651e3a303f26262f2960944bfb6e81bd3dd2a2868538c4cf4f0e1c1a14342428706860d0106bded53c7efec041f9b15ddd5d63faf7710e9a99352732edb9c4c48051bd7b8df00f48ebd57b5400af899a1aa578547b7854b796ab4a8ccc7065f0d9e92ffd5a48dc3d7176df3ed94903a663dc4de5035523fafb26fbf927fb84c7774835ef3d06ae3564e8bc989859fd31aca2e3077b0decd1b96f9a4fa0b77f52f7467bb427ff5aaff8d77ed644ff564f2f68f42fa29fd4d3bf55ae67caf4837afaf166f46d7afa11f68e017dbb9e7e5459e5b7e4e758337e5e57e88891b932b5bfd096bef559acf1dbe95bbfaba79fa4a74338f305dd44d66e74e37a84b41c26ae5f2a39a3c1e54b6e9738bb5fdface4e419919c6f6df8b724b4eb1f00edc659a6b6ef3556328a993774c8fc9898cc7e42bd0983bc52223bf74bf509ec1e90e883d125fe176f38bc5aac82906750e0b5a36c5b5c9c9b8c7c3acaaf9bebbbdc454a10d7179c3d1f1de19f25263223e6a973946cc0a93febc392d9a0266f8874d05fc014dee805ff0c8f74d0443aab94058aeaf1e95aa4f96ee2a848af503bde3e6e664f9b40df9ee12e9e71bebe7dddc2927b0d0d73b7484f9edabe9dad5b9f90f8d46e819307f71b131038ba5fbfd10101a3fb45f4ed1b111edd7f79c7a21fdd93c21dc2426cddeca31c5dfdec1dfd9cdd038d8c2c6c1cdb3b4c721aeb6e6261666264ecd9dfcf7750085f16342c24646870f0d090906141f13d22c27bf4088fe85194d84f584e964ff8d7bb8a7f3dcf9ae8357afa2976dd80be5d4f3fcabe278b62812b49d0b0bd7cf52c58915bac66e4b1629590d6715c44cf9101a9fdfbf8c67b239a5ff60f0b9c94dcf01d774f19e43338aae1371107bde99a9e883f4e4d57515be9cd9b07dd6eead027c19b02ccc956bb9598f8ff099f4b25e855be666605e3c036e81496199ce6d3d1d5b5a3a39b1b7fd060224d71edd8b16bd78e1d5d65a9d866fea0f1aa6c429a68012d88ffc5fc3d8d8ebd340abe3216573ec57dd447a44b995a704750c5dae80f1a9132f57895a08adff5aba5f128538fd0b549c1e70ed2ae4c3dda97b572b66374b6e3507b171a8932b5f0b8a0ded0851bf4e0297ac0beb337c4be6be2bf59d368948f38798dcea9f3e02f4a259809f6d015e62fe8fa9ca4bbabf360fba13373f17fae13e93a877289cec640799dbc3c5dc47a742aa9d0d5f54652d76e52d2a3fd1846aa7e4d9aa4dede8326cd5bf4d578bcc171227f00a755f002b5b8f29cae8a0c55457271299d2ffae5faf4bf38b7699898c66def3434f46e28922e3ea2192d41672d8e8174ff5656a5e71a3d936d268f526c280e68d4aaea00da1f5022ae312b15fde0206f9a1965fa37ec043307bdbfce9abd43fd1f20ed9deecf94d649d2457deb41ec439acf4dc9be17e5fbc6a9e191e4c7a6d5dbd3f8c0d849710d23896b993b555f89ee20803b07c5d31d5af17883919462ec382cc8ab5f5007a771613d4705a6f6ede1d5d723ad6f94671f0ffe20c9cbdfced7352034706272c365ee9192d21d83a04e5f51c62ac739ed9b9db3f9198c1cc744f51a199416dbc727c68b3f181d18ded4dfa0a8865f15d9d18ff0cb638a06e5bbd132fda49efe2d7b8f291612e7d5d34fb39f0ddabfaba79fa4a741c1a7ce83f8ecda82cfa6cbc48f33ac5c2f6ecef60bf245639ed7c8bc9c6fb9a2ef7f76ddd82b614effe8b90949d9d13173127d0704f827fbf90cf4f74f368f9e3f64d8fce8e8f94387ce8f4e42ced87f84afef88fefd46fa36ce95aea49f02453f5fb126fab77a7a8178ca554f3fa8a71f57d6ab327d9b9e7e84ed63adf57fac59ffc7f5f4afd91166a2a7bfaed011311689958937a87ed084c1556387bfd18737fff7908694cf12855212e5d26f80bfdf005f528d88916d2b46cfc7bb7afe4ed213c194fda9f682132f1629ee15fc3fcd7d7b7c1bc5b5f0ceca961cdbf123b22ccbb62c4bb2b57acbd27ab592255996654bb265c70f2971123b8913db8df326011a5e814078b710a05c120a84a4f4f1b5b4975780d2e606484a282d3f7acbc7e32ba485de5242cbbb102edcc4eb7b66762dcb7220e57edf1f9f1269a533b367ce9c393373ce9973d6d9dadf97d945f3699bb18c9059242c3aa9d56de8ec5aef45c20e99336ef6254ac11c1a0945d7ebead67710826d363c96c88078d9d2b0b9d3512c921de0bd41515f6b596c22665090e382733af341e7627d3bb1771ac0dec913b5f7212cabb347ae98cc72650e9531a2203bba3783a5d31d5aa9f94996b573827e69b0ca5613db21eacac2ef91668e9a9c69efdfc51183f6cacfd55ceacb5b93fd5478059a9b51cde73587e74a03d82652ef3acb6774b599a58a87ed3477c2fca16a38d24dac0130ebca0a7aa6b34c8113c8c9f0d88edbd15965ab4d4dd973fb475628b41c5a2c93663e740fd4b5121a4f747939976cd2d5b73834e8f3514353f5b27253a4493823adc5cbc97c7851dc95b7cdacd013643512a1c752181a81dd6239598b44e87311492f45c7a05d9764b5b2a2e188bb060ade5cb312f773c6179d175ec9cb97e6d7f366a353adf599f56d1ead3dc50f8c2f48e5f34d2e770dc7780659d7d2626b92adb6d7a81a54ba7aa5425ea16f32daa2a6c5dd269b4957a1ab542ca80b785d3106e81329c17d79455a3b6e26735b841f97e0d09bf308543883e9ced4fe0df538b1366dd0cb6cf873245e1ee1dc277a337d02e619ee27c31235166bb1785c5b65929e2ab9a2896095c8487f258ff4a1259b0a52f921b68973f8177768ad566dacb52b9e6afe4632b6da5d6bb5d52addf6aeb063b070759a6d75594c0e658dcf59c7d4d61a6b9cdc40a7806845eb280f6b46834b5755ad2cd554956a927e579799fc3d740a8dd2dbb1376e0df122c352cfb32a1080f28a4a50db51b1a3ddb86c5951d76db7999abcb5513fd2c42fb9242e9c74e9139817f8fecdf41fa1cf27a433d942b2fa19804777d0db33f0df500f131e198047a359f0e7489e01a242c0e9cf4163a994bc35c49b3de3cc0623582e9f82bd37dd1eb47630e99e7cf58a62e768023985d793b0c9f850895000bb0fe02778c848be298de4cfc8488af06319f8af24ef94087f22033f8af32732f0fd19f861e9042217ff9139f88f66e04f513f217c10e1b74a70d8053688b539741a7d9ea9fd5bd4328b8578b9de94bc5c0f64613f98811fc7be38e01ae88ae83f816b8a8c8f5af6ea93cbf6ddb9f449d81696a31f0905522dfa3fa096e4c9362a59a58278b259d94f6f4f9f5fba73f51565db977c67e9d5e557c36d43e8c7c232041f05e8b040e2e6c8fda4cfef497e2725350b7f22033f4a7d9a05df9f811f96a2ac72f11cc17844af34c27fdb067bb3c156c36b9c420d63aea8b8fffe91eb6f5c71fffd2b6ebcfecc99175e3873e677bf83fa2a5821d5501fb4be21a551ec37da79a9f6f8f0f77f3a241c39812ad053c215e8ca293b6e95d426adfe439288fba959f81319f85129ca4a84efcfc00f4b3e805c3c47e6e03998811fa7ae20bd82d51b1d10a99cf5633720b5f001da2ebc83b49d6873ac53f84e0ce3207509eecfc5b5f4e259e8f10cf4d8f02cf45e098a6dc287b37c5a7992073b6b37e7a509f4153e2df9e2c5f955cb0367f369a58482c18696b37ab41cf409a0e28cc4d563d34206fe5406fe2bea7b59f0c732f0a3d40fb2e07765e087a99f65c167f11f9983ffe60cfc596a9704e7e826b2f69e9166d4d68c76e690e567e038bf7c16cffe0cfc38b5775a90b4a29f933d294cc573f9a8fa32c5487556375d46396aecda8a191d1cae962775435cd73a513d4a30a27a341c6297ea9272351faec91a01e4010d69491bd690c4b170597b5bf48d737524a3de17ad3596cd199ef7899a24f611fa025245f2b3f0bcdd2b494a151d94343f122d90d97939d29db9da4645093d4fe168752fe9b017a48a5c31abbbd751d69c74779ed7debeadd3deed2b2fe8314557469afb1c8ebe6677bfc3d1ff8ea62966d7376b2da970a2d65d17ddd1d37b61b4c659bb5c686c5d1335226bd3129f3fed72a5fdbe19d9c2f4c15a8d0a24197a949a85bf9781ff1a9566c1efcdc0ff0dc3a53de514cc40a578fa9b7b408aaa272f4cd7859c8e605dfa82e26ddb915ef82b9768684870a8467863fb3669dd3d4538582c49f9ec7a7c8a50582c51787316fc890cfc28cec2cbc0f767e087a533b35cfc47e6e03f9a813f05766e41067eab0487dd6493583b8cfb99a9fd5bb0c50b676ae3dd44823f433d9485fd60067e9cda4df8159cae42f86f8f31b952e19694d0399b32d64cd48e1ebf3e6f30bfc1df686f35542d0ffad24db047db3acc697ee29d2a47c46af4545b87a21e8bc7b5a61b598537fa7aacfd7eb440684c5f10c2b490360907d412877f4ecdc29fc8c08f4a1c13e1fb33f0c392d5968be7c81c3c0733f0e3e42440f4519e221e34837852cf72b37e4a951e94316339caf2bcaceded0563d7d3d8a847cef46b28bfca60a8d2e8f5e8a1f862d187d903fbe543421fbd2ce386c17b03b4f201f1571c20de9ec7519ab4cea26174907e0624b39ea2525fbe568b8aef6b4d6040245d6c47a9221854947418f4cdbaa8db158da261678af30e386cf59dc2f73af5564ee73787a2d160a803cf723482be3b13ab953a878df91637e0700e002ea76b90d3b13af85fc76ab51e34e21cf4f2830ec720ef1d74f25abfc5eaafabf35b2d7e2d961827746619484cd16cb403feb7b38fb6f6a5df428fb5b70bdde831a17b2676ecb27f3a766c68e49a58ec9a9191ddb1d8ee95c1555eefaa607035c7ad9622bbc5cf9cf81b84b949bd4f1fa6e4981e0507dcdc77d1ed7e7a555db08d9ce9b70121e54003f6717044f3165bccc4ec96c8147a555bfcca717fb5bfc9d5aa1b40fef1b6f0286fe9480d99d092806ffbb64d9ec6b0d91235778e35bb4662eeb52b97f6e862809b85fe95026ef77c6b66362e7e6e7cb04232681aa39bdbe825a831e676b71b5c7daee6e6cec5a1d6402c7f89cc371ae9187155379b2d11133759ec5edb658e9a4d61c61dd2c6db7cced60ecebfccddd4dfd4106e2a2c7026ddfe3501e07523f4334ae2d04b40afe7f41c62cb41b4558d3823e07ae11e945e3b3929fc0815de11417f151abaef78135d81f917813e58e0bec6993e643cee22e94abd4aafc0a386092fa1119f581f2a182c5e1af5c41973cce5efaf186801ede6778c26c537a7837a7deb8ae2e6153e5fccd9ef6617db3c0cbabceb556d6343fbb2667679270394f2d022075c33526c26aa5adc7ba4e3444545856a9663f3e424d633d9aa6dbb7849fb6a9f7c71616fa039edce2bf3f7bb039311ffa67e6797c5d2e574625749b17ff545ad173c30c62ee57ca1c835eb501eadf3d6fb263a029b3aba2d71071882d6b8dd11375362ec07fa5892235175bb11950bbbd02bc23fe80b12e1a9dda029b401e5f524e6ce427159271573045b1ae1ecd30865d677d4d4b1a9cd1032fb42deb1ced81817f25942faf0e68ebede25f1f892c58bc3dd5d6de1aeae62763868ebe68b2ad2eee6b4c7936e76a72b8af86e5b7098edee0a76c4621dc12eb4a4bd39100c069ab187240cb48566b93a3b927c73f39c3d5e3a3cc9e5aaab7d150fecec69e1065959694b9f3bb03ed2b2a93b3919ae0d5fdc4ff8e9747659ad40d950b32fd4b67b42269765d889397dfe836368c09ab03963664bcc09cc15f354509470b530333f1990a83ddb6ef21f424ae17d7a95a6253405fdc163d03c7d9ac67f9b5137a70752ec961a0f8a8211d76639b244374414a98281eeae74aa6bfcaf7ae17674e7df5d8bb75cd6b229bf69752c3438104b0c04fe521d6f7bbb66fb240ed542d8eb40fb499ca1344310cbf1d8f055a1cb858750c36ae1b5cffa26277f10815167ef571ee9fec18c965d4fa2ae66b56c1e8c2926f7e8698699c8923c2f6434fdebd853b486d3c63704c25bbb92cbcc5d1e77b7797971644b2737c12399705253b430b0219ed8d2da3b9cf424add66e4fcf306e8f4414fe5a6cef7ca57aae3b084b984c96bd57541e27edc436423b891ed232ed819692ddd026d2680a4b021b63d04adbd64e6edc274c21a735e9ee19266de21d0bff9dc5efa151b90285284a3800103d8e3b47df0048ab04a99e3e8dcc04129620789f83fd06206d12a4168d52df033b408ef1602c681419c096914b3916d5b0039ac9efb0684541398e1397630c142211ec2f8911fa6330345568ef1261528ad2071ae9a7e9a7f24c18376542fe49bcb3b7a27bc596a1f4e179a56de84a91768a92d5d2c7a114c74733c84f3c52b8fc5de1008e9117e9c6333f254ae8eae80a3b1057b7c86a2535a49e881937bc37b3accf8e880284e83c2d53afaeaecb8bcada5b4dbcd6ed1a78148d368d54790cda3a5dadb34ddb5467091983246650e2056523fbb4b471cc49a7ca6c1b18bd8ab47230d4991f952dd296d71919add3a16d34686bf5f96199bec5e2ed36d66999041ae69b559a42ada6466ba9add1683595b58eea16bbce5c402fb0e8cd7eac05895c17f7891407138bb87e540ccbb99ffee9f76192ffaf8d68b4ddf3ce5bdef68bee267fdb7dfa34750fb519eff84359ea113990d2d4d7e7ebabaaf4f88debe64d5f03b6f35a3c864360d2e7b50c0d5dfac73fe2d12658e83c18850ec27df8447b01ae813b1e033803100d582b72d45921d5a717529b09fce764dc3ad0794403ee20fa5407e07b8c480b68fe3b64ac4c9145db8ac2e1c2064c55b54ef72c3a25143d9f2112df19c52d8a77a6b07384dc6324f7af88170e3be0ae6aa88e78a1987e3aeb4e23cc8237a4f59fdac1901ca08c3e91a5da1815d9c4eccfd3597b03c68636abb5cdd8ef1b8f4426fce12d0959a3c4c0e7ee2ed2059bacc1fa7abf39b8c2e31909778f58d7be90d5ae639a477f038a49bb113571d4ced8356c45d6fac0f3595d415b320ddbc2c67eff1869786b9c36114db6be1e717715d5079a2ca1fafa1626d3f29adf655a86b1475aea1eb4078f7dea2c638fb47a8c4843ea06a997911db46d3c1e39bade23f57c3dfc37e0cf97eb793df962d0f3f558665ad124ba8ffe23550e6df00a86677835c32a78b542ad60d4bf2fbeccf8ad1bf597977494eeacbff15bfa9d2568f2cea150281818baf3cea196d65060e99d541ed14ac17a9acd0f5a030bb41e2fd2b06934e2ddfce1dbfbbe23dc7c7bffed0fd3774fdd44efa78f4eb5e2f733c9e407dddd62aecc41b4813e436417eeac3d9d3abd5a367ce60739659d46198b36a44ea7a0107b53a7f753d75013d89335c4e1c40a98c1a4d3c66a55d332793ebb96a9a9a91ad43895fe662cd746a87f8728efd35f10794f2dc0f004ca432fa1649e1cdd7c1ab708bfe9344ae216f1297d822e4679f1b85422abcf2ef93f9992e99be89ee913a407a424effcbe3e9225b615f5c96cd82a1e12d52d98f4a20ca9555f7847787ec4bb3434ccb223c15b9bf73cbc7efdc3b7b005c1db7fbc72e58f6f0f127fa20930744a188c9c28f60cc78abac465e4dee1d0527e98e7876f9dbd93bd05e3da03f7a7a727d10eb85fd494310522061113962bd10caba8cc5aeff04fec8f8e74a48b8a16396d36e7a2a2a2748797b1d88b0a9b0381e6c222bb85d9974c1af88049e330147414e89d1ac6cf1b7aba138c53cb05cccdbd0be985bd1c13e0ea9c4c42d43126d19048c9d0cc624b7674ce34431759846708000e899c82df1b70d385455c4b0b5754084d7b31614aa7d5ea540261fba0cd3a2ec070a4cd667380d3429bdd3d06decf689c7aa0cee0d09802bc21992471eaeb2901e85090f325b0a25855f291f1f1bdb2a39d679e8b89b6f97aea43a90650840dd60fa1c6237b6332be93acb5d75177511b326bad7fd5f0c57ff90b5e1ba104054889422c63a5f209dfaa155047ac55875e41033399d729a86184f72f8683feff5a11f4a157de86d7bc5aa48e917f54aa451f26b510ae451d12f76e8ca94ec2905302771e92ee02cc76ea22741b94e6e3d56582c11e603df944e1356b52e3e3c26972b9e801e98569f6c03dfb66eed961c4ae6335f9bc066aa6d60c90cf993b4864f145d49f497d58af31ee9b6771621eb3507e522a2778aecd6080d64c34434dd19f487d8745c908ef278afb0b8f16f517d1ccf3f0c273036a5d4c6a913aecc254312efba7d6067375f6da00f5919c9a80b561237515d9eb3692bd4e472b6135780df080959252617705488c386fe6fcba525349f03e245e3df46ba4816a073430fb0d5a92309296aea02f84fd78e3b40057844ba8ab485b392dcde0cec649302d82fa7fc813315c005ca8007df91dd825959481cc77b24b3a6971d7aaa39573b0e674c08b2e4fee1ef7f9c67727a52b6fa8099faf50687d2fea6bc3db0b1475fee2ac5272451fb246a36ea32150e569adcbfa3a9f968844032bd1249b332a72e3dc9f67a7a540aef5ff1e68812f753efad7b9c408e53314b8c375595f71c4cf4bd311d4430bd4227ce615e7b13759091c5080ae2703134dc9eb157679659d2eaf73c18631793090df99dfd0e66a96a34af99331ad89be71f940dcc94d7db329544bdf0326134df54cfb6507e95d5407959eb14d327e0d6cf3f1bc683ecc248729785626af9c555c328a04ae87ad0ade9b01a37f5d7f6079fcaa439bb7dcb7a2c6bb980d720a59b966535b326d080f79430979853aee51a81bebddfab2ee1b560defdd12ecba7ea56d496389636da52de6cccfaff49899a0b5d2fb6ceacec90d8f5edfb364df78cb96655c778ba12edc35d2c78ff73923e18557097fb672ceeea596e53b3bda77dc333cb22b5a5eee572e42c839e065da18634bc2e46dc7f3c00aa3f90c8ca61a6777ae41b33a86c238630ca9331979d075c56c0a34fecdc26ff84f0f0bbb9d66fb809f1fb0a3949f71720d06f47d6130be3160190cd4db4d9d5126e60c0cbb54768d6eb9a386abf15f8aae76f6381d71b325e172b8dca6fad646616931371af12c898059be50d3cf5bda4d6c4b75a78deff70cd677866026354edf4d2358f9caf0997e464563453f634de1c07a0fbbbeffa3eec171f42d6ec4df32ec3df326fda72903d1f7aae85ae8676866541992b75529a66d8969e8f393b76673b71400ac94cb95993c2f86c468cbd460e71bdac7798473b8fc5d3885cbd3efa8ad5d58e2cda4768960b6cf51ab2d5988bc6391d25243b0d7a636959596569abd6d06b5e91dcf321fceee0a72066b2d49ee6a69eca8553a6a6713bfb28b3a6ba0c837e446fda54ca5c5a3d39416942f2835a9ebed3a7545b1629118bd7f863e0936582989039def2bfccaa74228727d1937adbb7b68e8ee75ebee5ab6ecae7581b100fcef3e4fd95b12738038c17f57b4b457795ef7ea1b92c91b56afba3199bc316ff8c0bac9032b561c985c7760f8527e1207c2f6753b5c4c8fdfd76b72d963034b07f6ac5cbda7bf7fcfea957b0660bf680613f557c4b7894fdf9cf85c659ec715f6935cda1849b5c8ce6c9c0a60f529d0b28265572c6a65a3a3eeb8d91c77bbbbcce62edd6a03c3189aec0bcbcb17da11db3cd21218e638a83cd23c3a3616b4259bdcd835e36e4ada82af1a7575c6f425c525254578b6d4a011fa4592f55481354596786a95e5ac92a433cb8cb2f29a53cba32f2ed9f6cdfed6ed4de7d1d7719cf032b2c17b54f810950b07905cf82f54207c0eb8187418b9486f6bceea59ce3823ee6f083634061b1a020df0a5ca66add2582de8b03e68b606f5faa0d51cd4b736482f315bef6eea5e3176708864e58fcb9acf3c4f7242332578efc511a5a43c9d46bb51aff088a0c19f5f81015116610afd4d564c6c17a5822346858a51be59f0e49305a98223470a8429fa5d45b4e0a38f0aa28a2915b676e08ebfc31d4a628970eaf2cc5de5f056bfb9e049782d4815e00bdcfd11dc8c9e9dc120f8e1e323e2f5fe82fe0dfd4baa7aeea92ccc4c955e25f9e460b5457a4e74b1a26bd7deb5bcf75f36f65fb6c43ef50e33dec52eedb330adb70bafa06febc65bc3eb8d8abe3b36adfbd19877f88270e8876eb7aec56c8df6a22b1eb2399b9ac5b8ae7d74113d4a78854f7260ac65f87d8e4c0d7a6060c0fa15d91a93b7dc42fb6eb94568f892ac0d4a4e45a861b05abe20b3400d6ddbb08f6d22473ec0a653abb155973b1724382a64173b9c7d1e779fd3d5f7bf9994e5a33e53ff6fd476add6aeaeb2d7d4d8570f3283cf1807988b6d7d5e6f9f4dfcac33a74c4bfacdfdbcdacd98dd6ab5dbccb8d5c707cc83366b0a0739c32afa63ba52a606ae7845d960be6606ec7467f53f97023b24db72e6b6e4d7c883059ad4b097bd44f2cf14d8f7be43b253655fb9d2a9d183423f7ab0f24b9f82f38f70f8bbadadc2e4d91e86835bad27ad1e261a48b5189b048c911e67825d098d5ca30abfd186c6947da9caa4ec5edfae5b9abc57f0a107843ef4487161217d68eae6bc3cd78aabd3373fb5e6b5e08660a0654b408a2cef06dc55d87fb88363b12295950d4dbc4cd8dd24ad7ae6a1a1a11338a37b7dfafa37de48a7afc359ddd75d1e9de84403dc48c037e29d885e7ef9fb8950a44bcc70fe5476923ca783643853afd04612d3c8418f52d06a0da593e61bc791e43996a8402a727ac961719ff10458c72746cff72feaab896c4df9a2adfec5689df033ba6eea3fe8bae2ad63b72c641647aeb822b136a059d6d69b088f7d039d08061f0885a087d8cb50479eb66226a7494487cc3dbdc00284f76068095a5ba669542dd22cf28e86e32b3db25e59bcdd186a5c54b5c868429b8532b495af65c3364328d4696d1d617d2b7d2dbdda90db18696bd3bb979862c81b0850243e976ec93cfd4425490bb0170728a04c566700bd257cfcf26f070bff4d784b4af0fc4928f4dd20bc84c3d9a99ec4eb2b7a34f2e46880d8184e2a81fe139d11d7db1d20149857ef2785cfd073097448e8793c1e8715b217e5a13fccfa1e7ad1b7677c0f2ba80de8b7e804b1cb880f4774e07cdb73ed2e76d7b59e6baf64afdce0b9ee4acf95d779aedbe5d905187aa8e5e835f43ef1c3d5887dca769b656710f4a09b8f4b2e278d749d8ec77f38e3a84286591f247e9ac05ec0fbc04c64b85e95cfe16719ed11b6a13d685d22f1ef8904693d8d5e471fcf3c856607305026d5bde0f59e13e78bf5d3e81e610c29c59ba09763940d1d459f635ff10e12b7a4183b756ae3a79fdade3e79125bbbe3507e4c2c9f303238aa091d83e28da77005a06d0d2079064d89e721120605ce90f9e493cd9f7db605adbcece9a79e7eeab2b6b6dcba1236a59ed3a35f41d5cd9f7c2adc07d5a1b670ac0d7a81cfff28f4a799fe9c8f25441ac546f4ba0023f93e7abdad6d275a23dc7b533c0e12d0426d45efa117e40cc2e7ec3bc0dabc93c2a79a2dd4e700bf1e7bbb270cd86e933cd199f017f48d5a3b63aaacd1e7b7291a7c46adc36452d5eaf3dae40dbecf55352a93b629ac5355ab1aeb9ac2f5149afe8c7a836e420f621b7b8223276b27846abae58d9ba3bf2779cd2fd25d626e368c8198d1fc6eefbb4b7f79f845f477a1125d275c8c7569ea26fa3be811ac65ed30cc6ca879b3ae72a695567ba4f05c679ea88a10aba6847ebc356d6eb7d8c26eabd5ad333bed8dce7885a5d8ddd5144e5b3a6c96306bb736e98c4e87c991586429f2246eeae974b51b0d5c8033b8cc6647c4a36d8cda5116d0c238daddda860e1bf4ed35b0e8dcb2efe03929d973c0295661942c3a934255abce5b99dfd06aad542835b5f0d510b4635b4ed6d114a88e57379c390cc61c898c85f17b17d616071e3b5631f33c0f71275230ac4acf65dbd1d82fe53b561a5e6af78eeeeaeadeb5c66b1f6a2b3d267c1018e12c89b5fe96350933aca2ede5552b2fede8bb6a35cbaebeaaafe3d29555e5ed9da5bd177647d6779b2dc9c9b6ee0b7b4b3ba527cad17792a7f31490e83516a91af5b23a541d433553afa1dfff2d425f3a754d2442e38352226d0fce3ce966260a405f7e613ffdadbeb47098bea4bd7dea5afa92a96bb11e36fd3bf40079420635c421bc28ea110e8cb310fdf25ae1082a113e4111f72852a3cad188f07e44f85b04ee5b34fd12fd996c0da6670728092c32328a45d76f430f04058de592b647fa9e9599ce9cff6ac34c26830c7d849f1f32343f8e94c46bc5d291b02d8a2349ab86fd3abef204fdbc70b277318e4d4142d932a7b7ac0c6b6fccf4677419fd16acb9ae992c62d1a2568b5381cbd67b89192d0dc8dfb9e59c29be3650cf5b8a507d2ca8642aab9deaee757cef353dd698a726e2b374786a3a0b3ddfe86bbf78155fe1b6c7b6b629e49e0279f2b60d571d5997b0758d360f2e36778dfa067b2918070bec6c7fa39f95f20658fce4a87fe68933e81ce5b7a2bd69613d9a70246cb684c319b75a13ce2ab3a6ca5ca5b6683466612f2ee8723812566b9703a05566b5daaad158c8a36a2c3d6c73d2624936b33d9688da69303ad56a274c39356a9f57e452ab5db808efd6d097bc38f4a594ecd2b82f29584bcf191392ffffa0bfb21fcde990455365a9aa820e59a7d0ff901373b810ae72191a70571b0cae2af67fce2484750a995b7c0a420afaad40d84f60465b1c688b57787d50780da5d1a4b0cf8b8c534fd251813c71ca4c75d0bdf4067ccf0e06872da8e1a6753e74afb082ceaf4f76f9d0fea46eea0b7480c4debf0d36f6b3e213b0f4888749c8201bc6c489780dc8d9872abcc20fedc20f78542ee26f07fc93224d309d706e2e5a87ee4ad64f9d463f14d6d063c2043a30f5852e89f653397de0f10d30a78d662f320da246af709b034d72c2093a3af524327a857d392d44d4f841965821a54b7cc21af4c3a9d3f5497acc27ac4dea6885304a7c2a6fd37f16fb10d1038b38c0afa7ff3cf51432003e093b720a1ff268d88e567885f7c4367cd0c62a7cd704e62ace814574893091aca7f38515e8de10ba4b18a515baa4b096d49f7e5bf6249156e0146e416216b46846037ee15dfa67c2bb7e34203ce047caa921a4f4a308b4e6114e228d87b0cf83aa84773cd2ba2ed38bcf14d9c1e797e7338d6cbea2b1bc519d6fb4b9f0c3fc5c68dc81265cc21f91d125dce5f8d8f7347aef69dfc770152ae08ad7e6592fa636fb594f62440ec396ab79c6a850f3f3fc955be23b9d8fb91f73ee9c75998eedeec1d7c7117da9f3d021e7a5e7c4ceab48c4062832b9d81ffe65c4384d1d3a9c85fc6a727df5894711656cfbc5b971738c428de38be6e14e3ef6987397f0392ad8350ffb3d8f7a0e392f8feeccc51e91b01aa556140ab551a5e7cb7170470ef65ad7e143406144f2de5e3d96297cd5f18b3623c2c1a7e7c0ae2e07d2599e5194cfc36e96982e62efd93d8bfd714110b98ee873e25770c672b59e33f267e53b02be67f99e67193f4d187f6ece33309181faf9bc493a77619fcf2ee763c5b9ccb9c7b5337ab9f390e75cd879d06b39bda29ce5ceca792031527c56c64f03e3b3711bcf4a390ba28e05c77856faf7b3235f8cb0bb7691cb95f3a4e741f3b66de6839e83e2e59cade111e6a4e9a56272e574ecea31f77de6eddbcdf789977927137b77b1c39f0d636af08544e96da1f3e85ed1369960703e3b60adf8f0a30f3fda7bc71d5b3efaf0c37dfbf6eec5e307161f92d1fb41c352cf3d7b67b3be7b545a2dd89b75df2657ad966e213f2b24305cf17383e900354edf9b7b86efc115e04d07c805dea4ae917a997e036c4e2ac5f06ef5f3cf173f471b2f48ec3a4bd98205cf15d3c6e0ae04a1b61119e95fcc3d4bbc2dd1b5fc37ed5d8374e3bfc08b60d05163f4cbf86c6960ce514b7565d3b27c7933ad332b95aa54b5a9a2d94991fa26b4887e025b0e031caf563137dc70036d6a1f18684f9352164a8fe3d2140383a4ba0117b38391743a4249e51afa18892bc03a82f42c30ec1890cbbfed6cadf7589b9aacac1e86db18682869b4581a4b1a024691f7d48bb282f9bccff674aeb7b5b6daeca1901d5b9e6a83816ee19b9a78fcb6e96b6a75bada1abd48450b72d207b18580a9c88a1b927c3a2fd434e854656a995bc136d618eb55e5f01558d152a5ae547b58355cdccd04cf201aa66fc596f700b6a186e9c17098c0bdc0d3f7e69fd78d69d42253df1399ca2881a9507f7a11353afd02aebf64ce1868548ea5f9799e0fccdada92de0a53591047cc51c214f596e8411ee0664394545ec9ab3362d4eb8d6e9fa945afe38dc214575555a9be288654f67a9da38ab4c6514fc31ea89e7d224fe65c06f75f25977fb3ce6ba8646d9caac5a8d5d79418cbca98df2aad862a9b55a9b6d5963728d5d5050a9f5c81c745a64032d9c6af3727648ab3ce09811a97adfdd23921cc991327a99765f7cd9d13272f485c71963232274e86ae10e7c4c7c828bbf64be6c4c79939f1095a04b5e6c8f827b332fe0f28bd2647c6ff9125e3a79006cacf2de3a7e6c9f81720e3cf7e4d19ffe24b64fc53e4940d7f6d19ff3457c665b56818f064645c562bcaf8ff5752584507500d594f733867ccfafe7749fa1e8537163d3a70162954d21e6a077d47ae1476ce48a167460aa7a76756df3c393a4251e7588dcb6035667357e3efe5aec66534830c502b9f443582e49561d96244d123e526287f6256f6ee24cb6f46f6ca680bb240f95965efee6cd9b3e4c85e29eda0fe4c9ffe6ad9bb2857f61c6795bd32da8c5ae93d5f2e7b7f3abbec997364af8cee479b008fe4d92c4323743f08dfd7933eefff9df43557b634d48ad2673eabf4fd37bb61a06b>","length":56344},"bold":{"name":"DMSans-Bold","width":[235,235,235,235,235,235,235,235,235,235,235,235,235,600,235,235,235,235,235,235,235,235,235,235,235,235,235,235,235,235,235,235,235,309,367,857,604,902,781,197,405,405,513,579,246,576,252,427,704,364,577,603,650,622,634,537,633,635,254,278,579,579,579,538,1046,709,638,738,707,583,556,778,714,272,541,653,558,886,729,784,614,784,631,604,597,685,706,1018,670,635,577,377,427,377,677,725,235,586,655,607,655,602,371,596,618,274,274,578,267,941,617,610,655,655,409,532,433,616,565,820,571,604,490,470,272,470,579,235,790,235,255,335,454,687,603,604,318,1280,604,311,1098,235,577,235,235,255,255,453,453,387,696,918,377,837,532,311,976,235,490,635,235,309,607,627,560,650,272,617,339,785,506,514,579,235,510,401,363,579,361,356,235,624,652,252,266,237,486,514,838,873,925,538,709,709,709,709,709,709,945,738,583,583,583,583,272,272,272,272,719,729,784,784,784,784,784,579,777,685,685,685,685,635,614,711,586,586,586,586,586,586,944,607,602,602,602,602,267,267,267,267,640,617,610,610,610,610,610,579,594,616,616,616,616,604,655,604],"box":[-55,-280,1238,978],"ascent":992,"descent":-310,"caps":700,"data":"78daccbd094055d5f72fbef6b9702f932833a2cc9322f3e8aca0380fe590664ea8a828530c0e655aa6a2656a66a56565da3cda37bf996666a5391b9a1a2589420a2452a1540472ff9fbdcee172516878fff77bef79fdecb3cf3afbecb3a6bdf6dae79c7b2141441d5058100d1e983cc8d7d6fb2891328e48d0e0bb468f4dd9bfe52da2988771347ef0d8f14961937afe87a8536722db79a3c746442f7f3142b6bd895ea68f1d97386e42c7fed3b0bf19fb936666a4645f5cfee3474486005ca07a4e4a6eb6bc1a8e3b636b35277df1eceffe18fc1ed1031f13a538ce4d4d991550faec241c9f8ee3f17341b05a6e9180fdded80f989b91b7c84d37ec1922a715e873737ad6cc942746e5f721d28107dda98c9445d9e237fa0aedc11ff964a664a456fc189e466487eb1932b3b372f3a6d925041105ad06ad363b27357bae7eed4ab4b7437bc3c7c2b872a7c51352746134527b6c495ca55964a0e96429f7ccfee9642b6c2e351e231c341e6d5c6571feb636f26c49b1107af7c7af4d9cd6be772de97415f2c8a5c53ed9bc7d3f7a30ceadb038af3b83b67a529a4ec5c70a572172e6329494acecdc078415d1c23973f3843589b4bc9474e18133fcc81567ea50534427ed6cb507121d947ddabed4ba3d1fb55086816a093b3fa64cc4fe70752ba652b48830e71f668fe84f3ec39bf6078f1e3d98b651bb7a45955b7753c4fb103dc5bdffc157f221775c4da170d4e5d5ce420a05b40e922a3c8517b61624443f6d1b85a39d50b703ecc917650005a30ca15894f1d407653f1a8d720cdd87720acd479941f7a3cca535281fa78d2837d14b285fa6ffa0fc2fed43b99fbe4079904ea13c43dfa32ca69f5056d12f286be02382f951c472b11cf5156225cad56235cac7c5e328f78903a4135f8822b6b6b48c1f60879a8e8f118e1d214b71429c67fe75e2a83826be659b85534f1a049ea7d23c5a40cb691d3d479fd251214484e825068bb1621aaebb4e3c233e17df8a32f1b3a8570c8a93e2ad7453e295246594b2467941f9462951ae29bfeb1c74d1babeba61baf1bae9baf9ba05ba47746b75cfeab6ebded59dd495eb6e582816ed2c3a5a045a44590cb19865f1a04581c553162f59bc6d71ca922ced2cdd2d032c232d7b5b0eb11c67f984e516cb624ba3de5f3f45bf5abf49bf4dff8efe378362b0377818820cd30cd9862586d5864d868f0d070d8586624385e1a61559d959b95b0558455a0db04ab1cab05a6cb5d2ea49abb7ad0e589db02ab2fad1ea17ab066b476b2feb10eb78eb2ceb5dd607ac4f581759ff68fd8b75bd8dc1c6c9c6cb668dcdd336276d1a6d6d6c5d6dfd6cc36d67dbe6d87e60fb9b5db85d4fbb417663eca6dacdb35b60b7dcee09bb2d76afda5db4ab6f37bfddc2768fb65bdfeec37625edeaed0df68ef69ef65dec63ecfbda0fb51f673fc33ec37eb1fd36fbddf685f6c5f615f637db537bdbf66eedbbb54f6dbfa6fdd3ed5f6eff6efb3dedcb3b74ec10d821aa439f0e433b8cef90d221bdc3ab1d3e70b07718e4f090c3470ea71d8a1dca1d6a1c131c07388e729ce438db7197e3378e258ed71c7f77eae414ec14e3d4cf69b8d304a7994e994e0f38ad72dae8f4aad321a7d34e3f38553ad53ab7730e708e74eeed3cc4799cf374e77ce7879d1f777ed6f994f3f7ce579d6b9c1b5d6c5c5c5dfc5cc25d7ababce4f2b64bbdabc1d5c9d5dbb5bfeb08d789aeb35cb35d97b8ae767dcaf525d7b75d77bbfeea7acbcddacdc5cdd72dcc6d9adb7cb717dcbe76bbe2eee61eec3edefd79f78fdc7feed8b3e3888ecf75bcd2b1c123d463b0c7328f8f3c3ef338e271dae37b8f528f9f3c6a3cfeec64d5c9bd53974edd3b0ded94d3e9fd4e47b4cfc54ed73afdde59d7d9a97364e7919d1feb7ca4f3c5ce7f7a76f6eceb39c2f35ecffb3d1ff25ce9f9a4e70b9e6f7a1ef3fcc92bc22bd76b85d7d35edbbdfeeb75dcebb2d7cf5eb7bcddbc23bcfb798ff29ee19de55de0fd94f73eefa3de97bd7ff289f459e8b3cdd7cd37d377ad9fa5df54bff7fdbef133fadbf9fbf887f90ff24ff3dfee7f3120346049c0ee802b81ce813e81f7046e0cfc24f0cbc0f381a581f541c1413d83c607a506e5073d1eb43de893a0c3413f0735063b044f095e1efc45f077c13f77b1eae2d5654097d55daabb3edc754bd7f7bb1eee5ad2f5f710fb90e0907e2129218f84ec0cb9d8cdae5baf6ef3ba6de976b85b6d6868e8ccd045a12f847e18fa79e8d7a165a1f56136611e61096153c21e097b22ecd5b04fc37e08b708ef1ade2f7c64f87de159e14bc3d785bf1d7e3abc364244f8460c89c88c5811b136e2b988f722f6479c8ab816e910191799143923720d073e8523be1a8b056f2d2cbec7763942a48cd9ed28827ad0527a47184427e12f6244821822ee13a962a9582f368a5b4a272541b95739acfca0b3d059e9ec748eba2eba035e2bbd5ef4fad4eb86579d8fb38f878f978f9f4f1034dbd367a04f9ecf1b3eeff8ecf5f9d4d7c9d7cf37c837dc778b9fe2a7f76befe7e8e7e2e7e1e7e5d7cd6f88df74bfd4c063f50a662b020f3e1489a8b38dde1336c24b048978d1430c1353c55ce6a14171671ebe528a74a4d3eb6cc043107878183cecf3aaf1fac3c7c9c7dda7b38f0ff3d0c3c4c31e331e36683c38b4e0611678c08c29e2c1450db5faaff129e365de3ed438c8e86ea27ed4b8e3560ad1e5fdeafee501dad6eff282cbe1976a2f9db874e9d27798258f5d9a7f69e2a54597c612956c2fd952f224b60b4b56972c2dc929b9ab249ae8c2afface6c194c59b4550488dea25ae9a07828b188a6e39405ca0a36e33bca7bea1594f7948f9503ca416def0be09872423985ed29e58c72be25f7ca09b37ad339852d5a7ca54ddb8962a848137761367955e48b79e25e31498c164f8864315e0c14778b4188fd9bc493e229315ce481e37698f59cc88dfc31ef75c1ac178739af3bf5c59c974c7761fe184b1330e7a5503ae6bc1ccc788bc5143106367d5e4c1417e0718f61fedb80d96f1be6be57e975fa10b3df6ecc34fb31f37d4da731f39dc7bc7789ae61defb15d6f9035eb9444c165b44127c63b9784c3c8ad9ee21b1507c2716096f78ec736231e6a307c5b3a2afe8278ac50eb1408c143f8a3ec247ccc6dcd513ba1dc15e6f4136c822acc9961cc80b737c27ea4c51c854c2311a5c69000dc30c388446d150b19e46d26c9a815c2a95f2e86eba408fd2327a840a308256d16acc8ecfd3d3b499b6d07bf426bd4def20a7f8828ed2213a4c27e988d84027e80a5da632fa916e5021d522275b81b1f830b28b95c8d4d69223ad478ef10446e693e4828cc09bb652477a863c31effad00be441cf52206d476ef10a05d10eea4aaf21c3f880a2e97d0aa3b728867662f4bc41dd904124d04718cd1f532fda8bf1b4877ad327c843f6517ffa8c92e8734aa4033490bea411749c0623df1c4ec790a19ca271f40ddd43e7683cb29e89f42d4da2efe85e2aa269741179c00fc85c7ea2b9544e33a914594125cda1ab9446159445d5944f3791273c4075b484eae941fa1319c51a643cdf23f72c1197c4f7e2b2b8224ac50f62bff80c79c757e2b038283e451e72481c105f221ffa8532e93a65d3cfc8a25ea485f41b2da2dfc54c310b99468a9821a68b65e261314aac11abc4bbe275f1a6785bbc2f768af7c41be22df18e7899b391a7d98d4344a38c7416d6a8bf617144ab2343b3d8abd515b2b2f88f56d751a8c52aad6e41ee16995add927a5ac46a753db95a7869752bf2d135f56f4d7d7507b4ba2df5d73dacd5ed2849d757abb7137e4a67ad6e4ff1c8aad57a47b213dfab750cfd70f18e5617e421366a7505f5455a5d87fa54ad6e81fa40ad6e897a8856d753108ea97503fcb942ab5bc1bf0bb5bae4eea056b78134fbb4ba2dbcef0dad6e87b1f1a25697637c8356b7c7b92bb47a7b786c9e56efd0ac4fe1006f9ea1d51dd1cf44adee042d8ed1eaceb8ee30adee827a92567745bda75677433d5aabbba3de246347f0e9aad53d4872aad63ba146b84216624d0abc6928b89391270d1e9b0c6fca43044ac195d251ce8437c762c464831a839825b7d1a0c86d142298ba55f77b70d97c9e795f59a0ce42944bc535d34cfb23b13f0bfbf9a08e417d0e6af2ec1c8cb934eccdc5f9cdbd34d3c6a14c03e713704e136d345f5dca2065f1410c4dc3384b6539f3d156c624491f8c7231dace458b44d4f340cfc1f1143e7b01f67c10cb244733f848dbadee6ef3c8e2368fe4b779644e9b4752da3c72174b3613947c8d9e85fd81d0eb58b66c2e6b260fd2e6c25b22f0c945eb1cb493baca4504975a4ac7360bd439383e1ab17c84a6df5c5c6110f79887da58d466a3b690ed23afaeb650fd2695af26ade963d2760eea79e82995cf1e8a7e7dd84ab2ad79cf235af4100aca3d9ae655797ce061e10c1f33ce5a5eb7899b14682685654a81fdd2f9c842ec4b3ee45179dd4458ce87f5d513dbff350ddd7ed642fe84b3574a8f4e61d916b3b4b34d1e98034a38fa9723afad1e66f2d8c8620f95d287dd71becac980dbdaa91a6d6e27f5388c8f64624ffa8ae46d2e9f9df9b7679bfb509869bcde6e97587013894f2ce6d039ec1d59dc3217335a248ef50062509bc2fdf9987af431f568dec360e87634ca5e6d5cbd69dbb2af012cc562b6991a097c10a122392aa9fe227de0f6ebdf85f659989d5379f4f8c027f2d947b2583e1fe468b7db678ee645f9f0ab261b4aaa94780e7bda6ccda373419f85a3616694aec81d3d28593944aeff04ba0f54284b714e2985df812f4197f89af48cc1a8ff53d4e3fc504ad6d950b8399463a0595067cc51f25832b64ea283f11a500b5c97748d761cf815f84ef1244fe509f42911cee8a86d550c2637dd026cbf6b1dba0eb8f65fc19a3ce4d66218f89b8d7366abe7280b5137c7640abb033f803e9e3ab5c0bbd4ef1fe30b6aaffb13d7bf0dca8be4a53c48f6ad2291a2ccc1bc0ea3d87f02dd4e15ca7a4a52a651f41d580ffc0ebc0b3c0c4cfa570813b9e4ac8ca3d01698876bad2677e41ff1c86b92800ec2d65801d4003f99d18e02d5c019c5026d1d8d654218cb94249c9fc46dd476795afd28104cb6ba77713cad154c076680afbfc218ea2cb7ba42963d4943b4d882becda03853f01d384c03c407e46d0e652ef5fec788a30eba5872b81d4a2f72826f39b706f113f99a83edf50fa0bba94279f636cca23eff1819e0b935cc006f4bc1db9f148b7c3a5a29801e0e20874ec73611fb88d3ca63182b9994a83c80fd8e18cf8b71de83d453bc093f9f86e3eb29a2c9265879b88934f213b3d0e754acb66edb57c8d8a04bc3981f04bc80fcf3f6f6d79079027c3fba01abb0df90a1365237e4b3decafbd8c6d16009c44a1fa08b6c231ea5ee8aa041ba7bc947bc8dfe00ac76bbe15857a53f8d543ea691ba67b03d4723b1ae0907bcc5799a00f4138b11b31663a5672457f1157088bc24b0cf50140a01a24502ae93001d65e19a8700f42f1e00b22840022b3f86d2007d0262b4f1a8852b8dd0b5a32eca5af09a46613a07b46fa4505d327512f329508b970ce8391c3e12a1d4a0bd1ccb91882f88513a5772d1f5844fada34e16a96837076312b3056ce22ade223765006c33804603f7004380e11aa602d3b4ed142004f05461fc437995fc9532f8a1abf11b9d330529c731979482af9be0af23ae978d7133960274ab28c412eb405d26f9418e6e3a3b5c7b23b60f80cf8d88bf76184b72fb3175d145e09826ffdf22923ad1ff857f622cd6609bb1d6d1fc4cac265bd157c358ac3cff241bf883b57812fb721574497b6a6223ba20462a03078d1847bfa4a7e465a29f8fc92a7152b20fad1d9038ce87a60f188372edf0c44928478e1e81ec67cce89128c7c9a36bc78d198e92c8682427ee53c16acb122b3903565bb6e048ae0ee54a50aefa9c30325c5a6d6bfd2fda5afd455b47adad85d6b6f59616526766ad757fd9da3525253d4f84cc9465c0cc94dc54e135736646b670e5d26e56665686d0cfce499929283d6d4e0afd999e35339d6e7259cd6545667e460e9566e5cccaa4e2dcdcc8283a83329a8ea08ca1fd28636917ca387a0b653c6d439940cfa0ec4e6b73f3b3736915736a0b2e85f430acdd65cd03353dd73aa266c93577d42cb8e6869a8e6baea8295c839684e09a73d36333484bfc844a96062eadb8d473e9c0a53d97edf83eb1026d59f25d6385b742b390a37627595067c38f86a5fa9bfa8bfa2ff45bf5abf599fa50bd9d6595e559cbaf2c3fb65c62196be968f1937840f4862fd6d0f7f405bd45cf20e7eca93dd993cfd4bcc84edc2f72c407e23fe243b14bfc577c24768b8fc51eb1979f04a6881968fabad889bde6b33a90a5081561225c448848d02c85bf081441a28be8666a2525ebc6cf0fc7b4a005724f35f4bbe909a34a0f65fa25fae936fa1ca6bf4cafdc465fcaf4a5b4c68caec0065662ac1827e68b749121324596c8964744b2182ca689e97c0f6b26e68be6337ca89d38214e8a53e26b51284e8b33e21b71569c13e7c5b7a2a8c553bac390f398380effb068e243371d2da6620c2ae05f2fee87752ed1412aa64d6222df3bdd44fb513b83fa25dacff758778b1c58b2b9d5e3b41bf5f35c6fd10e71ae50795149577a2a56a218b65927e68a4122003e26db6ca587b15e1843bd2944bc0e5ecef0d955e8e5127d2dde054fcd94dd7c6fb718739b397583dc82bf37215133f50cbdce77818b61f376b7f5da7cce07f081db8fb594f29d162dcef3b1627a15f52a1c3f8ffedf6ab3c526d855b678af450b7937facc6d7dbcd1668ba63ede6fd1a24913e672ee86d55a6f612ecf7f5bb46ad2c3edad3e846d5bd3e5ededf62246b4a5dbdbdb7e8468f3d79abcfd8c5d6d9ed1a495dbcff8b8c519ad69faf633fed3e6196d5d634f8b335ab3c4ed2340ce1a4be934c69b9536ee3db4516b87d1e685ed6ee189f2758e33dbcc46b53d59086fe123a1be2340c9e8e920475b05d916dfade4b7031cb5f8c1ef16a015df93e5ebb43c22d48823fc10e3a8390270dc72457fb88ae88d6871b708e2ebeb454fde0b10bd34aa7c770171d22c8af9a15df39e33ae681ee13cf87afe38d3fc7a8edad602235f112359f2eead1effc4747cb736cb48ba8c5541dc4ac179bbb925692d77f3f5ad5bd0baab194c0bce04b79844d3e83bbad8e2887aec756d866aba9ebb7a3df54d09d8693797e6adac78f693e7ca99e60d44d9dbafa7f07329bdc9c2f2beed541ac24f5403b87f0bed7d15a1be2fc376d16bb987a251752ddae84cf15df05b1882e3bbc2b9caebec553b999f0ff1111ab7f2c84eecebccec66a089348a06c122d1f087209ee197c272013c2bca3954c15c94833203738405e6cd58d15df4472d8c9ff2f60317d1221e79a405e6d5281127fae06a0dc2dbcca39fa121eccd0fd17d349d6e615d638410422842272c84a5d00b83b012d6c2062be477d1ee7b2a1176a29db017ed4507e1201c859370162ec255b80977d15178884ea2b39cbf4df325e6cad6f280bf9c1ddd344d26e32367fa31a04dc24707df98061b2cc3fc6cc9b37707d6a833c6d741c4beeff07185ef5c440f72ce77e78cc01f194417ea2aba618c8560ce4ec69a67b0184ca172eea6309eb923381b8962abf5e259b93f5b6d909617c99c732becd05afe7e957de52866d0c334035a82e66826bd471b90d505c26eb7b06a9b855c2f58ea922ab1524b951aa523740c5a3ddea44fea4a21f487d42af87304774e744238d3493a8515c0d7aa8e290c6b457770ab699a4ae55d43390260d5d942de452c14be886d73e81bc4147f7a92de875fc5604d1b4b71aae750bc08a61fa91e5ae94a0922047a09c5783c2bc2e81ce6fef36afe057f89a61e5851c7c0abe2443cf5821f5ec37af313f8580fea83387455f4426c1a4869f0abf9944ef3e45359caa40cda062f4c86ee1a61c42c9188f5711232d79f30aeb2c5003150deaf8415eee727ce43c4501a4ac3a84e0c13c369b8184123e85bca439458400bc528ca17a3c55d887463b0521e4ba3c4381a2dc68b7bc404c4f532ba8beee6e7d8f7d12231197eb2584ca10769093d20a68a69f09087e8031a4bd5348ec6ab791add2366d2158c8259f0a1092255cc167330ce968ab9c87c1ea165224dcc53f33cba9726a9b91e46d77d3419f34b0eed15b9228fa6887c2a170bc442b1482c462efca058221e124bf929e62362b97854beb125568902b15aac118f89c7c55af10432adf5628378526c144f894de269f18c78960ed0e7f402bd48cf37ad57e0b9ee581178c827d662b3d8229e13cf8bade205f1a278496c132f8bed62877885f6d14daaa5dfc4abe23578ee1b18e96f22f371c07ac013d9f7db18233b300f6ca72fa900f9961e91ac9f789bb3a7ff20ca24f16a692a467c5fea8f91738876d17fe92344d03791cdefa7cf30ba6cc4bbe23d7e0aab8d5e7a8dfc11c557633df3383d8675e3a3188b15c86096d317c82656d0a764308dee4f68253d23f621fafe4cbf6055ea43ebc997bce969ccc04f61c4a660ec26d246da2a3e15fbe939da8239fe33ac82ade82b71407c8e11f8a538280ef1b3e423fceedaf1db2306ed698e19e23bf1bdb8807cf6077151c867d29745a928133f8a2be2aa281715a252fc24ae892a715d548b9fc52fb40e59c5007a824aa8882ed305fa0191e37bc48d4bfac41939a90b520d8919293373b2320d895973b23253e71b12935366e6e7a5da0c989595973273666a669e7ee0cc14b4c026272b254f9fcce7e9939968936c6a6648d67a4ad67acacf4c8b4a4e1a20b79151dd07a9dbe8689bc1a6532c86cc48c951860ed30f557919aaf53054ed413f342f2d7d56aa7a624cbc7e0473a61fc157d6a8491623d09d7e947a6894d9a1d8385d72e61cfd68eebadde8b9f999735272f233d253f2f30ca3d50be9c7a8a78d313b2d2e5e3f96a9bc1b1dd55d95a347b27e9c59abf868ed70a27ebc7a81f12d2e305e9364bc2a89e5f89c34f0329ee5d14fe0fe6d27cc4ccb99999f313b3d7591f5845969a939a9b969b9fa0973725216a4dadedb7c507f2f93543e0675d74f520d34a9d9407787cb15b93e45d5628a76ed14cd0e29a9ea09339b4f98a55a34553565aa6acad46653a66a5da4b630e54055e6b81e9a29636ce6349b722e4ca94fe30eadd3c2e51d857163861bd2b48ed2348ba6b10694b4796a5731099a1913f4e9aa29d2cd8d3bc0225d1a37533d94696edc785d2a149aa5ea3eab85eeb334e3e6a8a7e5981b37419f6b6edc1efa3c73a3c668e4247dbeda717e8b8ef33561f235a3e6b351f355a32e548dbad0cca80b4d465da81a75b19951179b1bb587fe01d5460f34db28451a35da36850f6875e68aeb1d529afb62827d4ad3d5b4b6dc3fd7ed348fd07654ee79c726458aa09dc072701d2ea3b54d6dbeba9edbc5d8ce31311163a7f901efb46f7606ded7e7cb4dac6dbea90bd44de7c676c86f2940ac7dbeb900686b1220d6b1851d986497df2c13769a658ab5c96f92097d98648ad52f969b38dbc52676e23a2c6ec9429cfd627316d0d6c4429c9d6628deb1c2c56425c1266f6e4eaa5ab59e9d959fc335abdcb4452a29334d6bc727c87b7056790bb3b8a29d29abea997c543693b7e1b899ac68cd64556d266beca591493db46db4b665ef8d8e4c8855f713239501636c66666564b02745d9e7a666a4cdcc4a577516e5747f7e561e44cd9c933e232597d98c7260daac19ad50d25367b3e2a31c9b28396973e6aa247b26995ab4e7dde6c377f4d1fdce3e38ca464745c558a7e6e62168e0a845727e4e962a5252a2b61da86e13bb6bfbac82e8e8a838f5f4e878753f325e53499c212527276b617eb67abc47820deff3653552776b26cdca5a98a9517aa814c9ad4689572933b2f2e65a6b1dcecab4d36accbe9dd63fefb46fbe88f9c1eebc636fba9cf9b11e66c74c6ad28ec59b1d932c98ed4a3e4cea8b8c316d13acd97361fc19d6ecefb2a61d4bb255b703c253d2f3345ab4b61da06de3b56da2350f20b3b355e78a89d2ce88d65a4627685b665a72122e6f426b3b09bc636fe249dd353166de34c97c27da7c6780f94ebcf94ea2da9f8955f363b1663bd109e63b2a874ddfd4b0c16ae52eed1983bdf68ca1e90ebcaee90efcfcd49c4cf2cb48c9994f9d33e667cc97f7a7b5f5aef65d0f75ed6c6785f5e501f4a9e7bb1f367cec19ac7ae4fd003be49ceebca6b7e36f2c2cd0ed97dfb2d0b9cabaf21bdf0f96ef171e9139a0bc3f6efb1ab00d784ec326609d86d5c0726009b000c80626026380111ab0b6b3edafa127100b84035ddaf8164513d7c4df01917c75664ee57da07e8d15521a7154ca6c53081c63347ff3c2742fc5a6c63a9374d60d64270cd69389acefb1be8bcbc977946dd1d57298f5406cfb72d9dd1a6b53eb502ebbdf51ca7b3d4da58f59e961ed6c6d6f6dc5a5c75f966db551ac1ad04f53f95b53ddea17e027adfcd1ac7e67d9d6d18b5645d85eb43a83f284d557280f7079422bf79aeabbacde43f986d576945bb97c432b9f31abcb728394daea312e37dc51de495f61565f6ab5c854cfb14a47399bcb1cad9c8e7292d53894a3b89cd4a21c22b56d957447d91b47e38148ab102ee3ef28dba29b9701565ed8ba73196056aa1447e6d98e4b47b3d29ca2e792cceafa66d90d7f02370dd55cfe7947d9165d2d2b0ca5d8167379de80916138c6e5f93bca8386fdb7951f1bfe6378c7f01a971fff65d9569b6d86e70c9b0ceb580ab55c6d565f6e407c302c3064ab7772ac7e32ccc3fe2cc3542ee7b551b67154eb61a201310625228c619001b1c5d093cb415a196baa871bbaa0f4eb060f3774e652adfb195c4df58f0d1d0c36904e961fdf51de49b7306cd337aa75fd1ffa1a227d95fe2aca4b5c5669e5f728cfea4fa13cc2e5d916e5175212fdbe3b4af96dc9f356e9fa9d86635c9ebfa36c8b6e56eadfd2bf82be5ee4f22db352a56cd66f44b996cbcd66a539a58ab9b9c4659559b9cab05fffb0fe012e57dd51b645574baca6d0c35c591afcf4339a4afd64b3fa3dfabbf4c3f403b9bce78eb22dba79d957fa9bbe3b977dcd4a338a3a16d4b8a18fd687ca18a8de6614afaaa5b20f657739238aeee20f94315c97cfe650e736314c1f2ce74e31c2184042b1906d14bed7ac58f0d144a68ce4f689e2779411dc4f045322b8cd734c798e29cf498a12cc750f39dbf1f73985b0e6ba0db7e4b951d8c896f428cf883779e65ec173df4deeb382db54707d8b7c2a22ba72fd65ae47f1d178ee7304f739827b7b8a7b784a2944b9927b5ea5fb5a964c5f25e9c287cff2e51e7cb9e52abefa51b50d5f653cd77770fbee5c5fc97537d65567bed60151857a88f853f2c6bd45697ab0959a31364a0af736828f8ee01e22b94d245322f9e8774cf98e29df31c597756eaf72a852649603bab4695faef7e5fa2daedfe296b798720f535ee52ce31ea674657943548b733d94dbc4322594db44313d9ae9d14c8f96746536d71bb8cd6a2ed7709b355c4fe7b3329892c12d33983e8e35f61ad77bb115d6719bde4c5fc7f4643e77109f354852887ba613dc46ed7f05b759c96d5632a59b6ca3f0fb0afc240c25d3c3b8f4e3f27ebed6fd7cf47e96a217537e61afeec56d66723fef719b99a0a8cf12ecf81bbfbed8ca6ff0faf0377803f81bbc11fc0dde04fe06ef10fe06ef18fe066f0a7f8377367f83f721fe06ef4afe06ef93fc0dde1dfc0ddeb7f91bbc3bf91bbc9ff037780ff23778bfe16ff016c9efee0a1ddf09b690dfda157a92dffd96dccab7117ed42047779106447cd693fcc616b24fda0bde7701efc9a757d8df2ebf41063ca341cece8f6990636c29802c85724ce708fa946db093cb5c2e5fe47213976bb95cc0657f2e9fe7f2025beb5e7e6ad99feb3d796c7ccae52e2e73b97c91cb4d5cae15f2fbcb0bb8de9fcbe751ca373e9ab2e92264f98a7cf2d4ee39f90ccffa399917db45da6ca240f2fd9f7ac3ca58ae6d799e30de30d6dd76fcf85f9c7b16f8866ba55c569a1f5369da5ee55ff27046dbfecce52595977fc843e95ff1777b4fcdfc188b8c55f25ce3efbcffaef1204ae4cdc68bc68f987eeab633f61b0f1adf546b6df459ad6d1bb4ed9fffda16d57f73dcc493b1f88e63754d54e38da67dd3b1aa367bac347e61ae43e356c859ca7a2835ae351eb85d0f520b2857ab3ae3f235e337b206bd9569942a6391d4257374ccf8167aaa327e605c61dca175e2771b0fe7806f5be1adc25c56e31160d73fd46369b3066ef7e7d6b5023e4b8d87646be39f527a934639bf806ceca1d2039a8efe2f8cb43fffcfbf3f69bcaa6d7f6db96db3fdcfcde7b4ad336911631bdf18863f54ca71623c6d3c65fc48f55ad6e401e361aebf66ac813e8f18b71b77fe13cbfcffd6801ccbc7542bb61c4377b4bcf8bf9303e31f7f73fca6a956d4468b1bf4ffdcbfb678fd1bfd57dd3eaa31ceeafef2ac0af31eccf7b0bf8d63c1118eefa7dae2cadcbb8ce78c27b42852671e498d0dccdd41739f6fd31a2de430ee50639c1c07adf9b1160977fe6fd5fd79e0fa5febea6f7a386e1ec9dbb6ae71cb3feaedaf7ac8fcd7d21dffc72d0f22c2c899a9dc58afcec89a754e6bb17abfb49371a7f1c97fa27fe3a7ffda100a75d5ee75daf37b687ef83821670e246764d05d400bc1c79d4291497744269d88e303f009a7641a81ac7a143e093496c653779a4093a81772ebfb916be7d2121a873c75234de5ac3a97dfd15b86acfa6364b07bf1594d9f22b75e835cfa38ada7935448cf7286fd3c32ec127a8533ec37a886eae95da1474ebd5bf80b7ffa580c1403698f182286d05e31568ca54fc4783181f6891962067d26668954acebe68839f48548c39ae64b7e87f7887c6f838ef1efeb9c10ebc43ae4f30a0d64c9d537d55da91d3ef22d3247e4c2f21d0df96eb6fc2d207f7c046b44078d04a3ec828f60bdc8f7f7a2f94d40f597827aa3ec0b1d09d691601de9a0a1d128efa2bbb5779c74ac2fc1fab283bea65307ac43e623634ec7c793d725eda0b145e0ee217c74fc9eb205b2ffc7c81a2b9597c0bb7c27ca111a7d1514f966943774f506e959bfd6ac5f6bd6af9ef5abf0db450a9dc6478196cf817e1ebab6675d3bf13b5406d6787b7e93ca96fe80de9da9011f85b52fdfbef3242fd6be1b6bdf8db5efc2da7710a9d0bbbb982d665347d6bebb982be6a29e26e6c96f9c8874b4cc803d3ac31e5928b361151fb68afcd5a31564c7567190efb9f09b8b3dd936966c0f2b70e8cabf31e5c76f5f06c213a525a43f2660add51deb3b6bd6b5c2fea8b07e3dccf4ebc8fab560fdfab7d0ef62f8a913f45b008dace6df72925ad641cbebf91bf34f42231b497e93bfe9d79d5e2117d6bb81dfa4f1a6ddd0787bd6787bd6b88135ae83c64fa23cc5bffdf4357f6f5feadd95f5de81f5eec61a7730d3b83beb5ab0963d59cb9eace54eac6567f6713ff8f82c9452e35eac6b2fd6b20f6bb9136bd997b5eccb5a0ed0f4bb12be6fc55a866f8b627e4e5119fa532b9fecd0d9a68f73b76af513f246c8829081f8d8347f9a8e357dbafed1adbacb635d3a04ffc99f0dda6755ab9f80a0fd4d9f400a78c6ecb341fb2c68e533199f90003bd3278429ad7cfcbdfc3b681fc56f915fa6df5c7fa5f983f35a7cfc66704fb236d1afa7faf16df03daf7d3afb3aaa1fef0aef53a68fb3d7d5e68f89ebc95e433affd67962a7ab9dc8a3a7db1f6e3d5d37b9fce662e734c369b2d33d4e439c929c9c1da31d9d1d7e727276f8d161bb436887beededec06d91cb479cb66abfc58bf68156018a62fd47f85cf2bfae58c25f8ccd0cf409bb7f477e1136e1969111d3adb22c0c24bf786cd569dabce4ea9568a95f36611bd9d16d1fd61f1388c11578c9151f0581989baf218e986d1b104b17c29bc7d14fbf974f8f9ab182df29dd55cf6f03cf6ea05f0ea12b4bd062fddcc5efaa6f0137ef4960810dde86d1126c2e843fe3ec72e1127e2e82391201210b37b881e88d97d441fc4ec81620462f668311a51f96e78f54178f5bd7458dc2726232a4f833f9f627f3ec791fb3cfbf005912bf2a998bdb744148802bac4bf8c76593c213650a97cc38eae8aed623bc93b4d41c671f2ad58e37511692c15938c45220fb3b84174452dcc7815d43a31d078500c0126198fe1e861f956b5b1162d6a105904722705d001168025a0070c8015600dd800b6c69fc80e98827c6b2a300d980ea4632ecfc0ca3713c802b281fb811ce4e3b9389e07e4030b8085c022a006799cbc537113a8057e037e079f92234f7074051c5d014757c0d1157074051c5d014757c0d1157074051c5d0127c7c0c93170720c9c1c0327a7c1c96970721a9c9c0627a7c1c96970b10b5cec0217bbc0c52e70b10b5cecc2d57e62eddc6dbcc077433d48076d9e81d6aa4504b8ef47f6c8e1db031d0007c0110800028160201918040c068600438161c0706004300a180d8c01a620439a0a4c03a603e9c8803390d56602594036703f908bbc2c0fc80716000b8145c043e8e31a50055c07aa819f815f801ae0067013a8057e037e37de8034d72165ade866ac82543720ed75311c7e31dab84f8c311e17338cdf8b59409a71bf980764a3feaab144bc662c81f40219ab02e8000bc012d00306c00ab0066c005b58d40e98025d4f05a601d38174d032b0f2ce04b2806ce07e20876df20ea47c0752be0329df8194ef40ca77205d1da4ab83747590ae0ed2d541ba2a485705e9aa205d15a4ab827455f0e13f4580f18a08443d88bde7ac0881b461d88f0406623c241bcfc1f34b217529a43e075b9f82e4a7c4441e0d0720f959487e563c056c429b57a19dd7307eac4400398940a00bb5836f848b10d4c380085c2112e3c682e28c3b71dd22f4b91ba36a2f66d338e35e503e17c1e8a92be6a808e8380f592cbc0bfe6485e36fe1f8111c3f034e8b707c37ce5e87365b453efcc14aeb732f5a14a3451d5a1c132370d6dd6821f5a540921b90e02df2827d90d9003ac002b004f48001b002ac011bc01623de0e98822c7b2a300d980e6400994016900ddc0fe462659507e4030b8085c022e86b20900c9e86603f1ee3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a218e3a2187e5d4c8fa3d7b5c013c03a603db0017812d8083c056c029e069e019e0536035b80e780e781adc00bc08bc04bc041e010f015701838021c058e01c78193c029e034d000e9f4d84e854e6ba0d31ae8b4063aad814e6ba0d31ae8b4063aad814e6ba0d31a68e0303470181a380c0d1c86060e430387a181c3d0c06168e0303470181a380c0d1c86060e430387a181c3d0c06168e0303470181a380c0d1ca6a51817cb8087814780e5c0a3c00a6025b00a280056036b80c781b5c013c03a603db0017812d8083c056c029e069e019e0536035b80e780e781adc00bc08bc04bc041e010f015701838021c058e01c78193c029e034701e63f05ba008f80ef81e28c658fd01b80894000df0723de067bc089fbe28ba60548460bf1bfc2802de1f899190077a3ec69b8cb5d5d06835345a0d8d5643a3d5d06835345a0d8d5643a3d5d06835345a0d8d5643a3d5d06835345a0d8d5643a3d5d06835345a7dc71c95822bcc006602b3805460363007980ba401f380f940ba713b46c65e8c8cbd18197b3132f66264ecc5c8d84b7294e7030b8085c022e0215cef430a82940711918e68e3fb38a4fd48ce6790f83824de8ba87416529f81d44f630c9f45347a1fe3388da5d7a1e5318cf1b3a09c451cb906edf8035d3113451a4f73f41a83596b3ab454072dd5414b75d0521db454072dd5414b75d0521db454072dd5414b75d0521db454072dd5414b75d0521db454072dd5414b75d0d22568e912b474095abaa4c5ebd6e6cfb624af831f96c10fcbe08765f0c332f86119fcb00c7e58063f2c831f96c10fcbe08765f0c332f86119fcb00c7e58063f2c831f96c10fcbe08765f0c332f86119fcb00c7e58063f2c831f96c10fcbe08765f0c332f86119fcb00c7e58063f2c838f95c1c7caa0fd0a68bc9867bb10f85437682c8267bcc3229922340d3e22c6637b0f30019888a83e8d02c57420c5f82966c3bd6226b6b3b04d336ec3bcb04dc01304bc0033e35eb10ef1f103fecd497bd4da031d0007c0117002dd197003dc818e8007d009e80c78025e8037e003f802fe4000ce0d043067608d1d8115760456d81114068463751d813c36126514104d43b1ea06053e138f6d02d09d7f0333827f15a71720cfe8cbcffe22a83f90080c0092d1ff2060308019119e510acf28856794c2334a6924300a180ddc85f6770363501f8bed38603c3005124e05a601d381744894018d6402594036a0ae333d90437b503eb00058082c021e427f4b31cf2d031e061e0196038f022b8095c02aa000580dac01fe27e686978de7683bb003780578c3789d3e05f6039f010780cf812f807f338f9c41fb6f80b3c039e03ce4fd162802be03be07b4b9061e5b85cc4546c6039c2f74810787205e74032d0c5e1cc1d9690566de35987965febe0699c07ec48dab8814abc558e39bf0e623f0e623f0e623c868b2c534e33b623a301fc7d2813cc418cce4620946c043c0138825eba0d31198e7b6619edb86796e1be6b96d98e7b6619edb86796e1be6b96d98e7b6619edb86dc6125728795f0b803b05c192c5706cb95c17265b05c192c5706cb95c17265b05c192c5706cb95c17265b05c092c5702cb95c07225b05c092c5702cb95c07225b05c092c5702cb95c07225b05c092c5702cb95c07225b05c092c5702cb95c07225b05c09ac51026b94c01a25b04609ac51026b94c01a25b04609ac51026b94c01a25d07e05b45f01ed5740fb15d07e05b45f02ed9740eb5ba1f5731c3342a0fd30582102da1d0aed8e30be060daf8146df87068f408367e43dbedb561bb9401e900f2c0016028b80c73113ae059e00d601eb810dc093c046e0296013f034f00cf02cb019d8023c073c0f6c055e005e045e020e028780af80c3c011e028700c380e9c044e01a7816bc65afa0363b30ef813e07b5af0353dd005bea5ae0790c362c6198e7de46088827e88827ec87ecb91fd96f31a6c2ffc632ffc632ffc632ffc03f92d6000ac006bc006b0c56c6907c461decae19c7b1bbc752fbc751bf4b8117adc054f3d035dbe867cfb137868113cb448cc26127381f938960ee4619ee9001d5f808e2f40c717a0e30b98918adbc8528ba1fb62e8be18ba2f86ee8ba1fb62e4d9a3e56a15fd9c453f67d1cf59f47316ed6fa0fd0db4bf81f637d0fe06dadf2003aed0766fdd11e7ab10e7ab10e7ab10e7ab10e7ab10afab10afab10afab1053ab1053ab1053ab1053ab1053ab1053ab1053ab1053ab104fab104fab1047abc0d34ef0b4133ced044f3b71e55d90ed08643b02d98e40b62390ed08b8791ddcbc0e6e5e0737af839bd7c1cdeb889d32c32a4586558a0cab141956296c7d96e453f0eb4035f033f00b50837e6e0037815ae037e077787224e2c818ac4f5e351e829d0f912d671a7e9c6d94707ed615907367245626aa771c14f721826c426e204482fc06b088362e90ef62895823f265d1c3b884cbad340f5eb3075eb3075eb3075eb3075eb3075eb3075eb3075eb3075eb3075eb3075eb3035eb383bd261d59440664cb04b2806ce07e20872d53035dd4401735d0450d7451035dd4d06258f901e0416009b01458063c0c3c022c071e0556002b81554001b01a58033c0eebae059e00d601eb810dc093c046e0296013f034f00cf02cb019d8023c073c0f6c055e005e045e025e46c4d90eec005ee148558c315b8c315b8c315b8c315b8c315b8c315b8c315b8c315b8c315b8c315b8c48d58048d58048d58048d58048d580315b8c315b8c15ee9fda0ab70211ab0ad14aaee5e5daf1078cb6f730da3ec7687b0fa3ed531e6d6310c1c6c26a138d5b30e28e9b46dc7cd090e109793fa6272c550b4bd5c252b5b0542d2c550b4bd5c252b5b0542d2c550b4bd5521fe432538c57e0b957e0b957e0b957b4fb2cc760b163b0d83158ec182c760c169323ed002c7600163b008b1d80c50ec06207e06717db58db17c1538be0a945f0d422786a113cb50852d7c017afc317ebe08b25dafa7d1724acd1d6efc590ee3af2b62ae46d1791b755216fbb88bced20f2b683a6757c3024bd08492f42d28b90f42224bd08492f4252acc8016bc006b0851dec00d51feb205d1da4ab83747590ae0ed215418a0a485101292a204505a4a880141590a20652d4408a1a485103296a20450da4f883efca61adcb9c4f445dae789e4266ba09f941d77fb1863f0beecec21ebeb0470dec51037bd4c01e351cc35abb9394c3d1a4f5f5bc3ff48a75033cab4ecb99ebf87e89bc57a2de23417e8ced24644711e0b2025c5680cb0a7059012e2bc06505b8ac009715e0b2025c5680cb0a7059d10a8797c06111382c028745e0b0081c16b14e7321551e900f2c0016028b38aedde12de0ba8ab956e7b00ae8b60cba2dd5bce222383e0e8ecfc023a4375441d7b5b401dc7f08ee3f04f71f82fb0fc1fd87e0fe4370ff21b8ff10dc7f08ee3f44b4af45b4af45b4af45b4af45b4af45b4af45b4af45b4afe5ac3b19db41c0606008301418060c074600238d3f23ead722ead722ead72243766e35437e08c7964233cb8087814780e5c0a3c00a6025b00a280056036b80c78d85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85885a85f2af8a20721d42e43a84c8750891eb10b2e15a64c3b5c8866b910dd7221bae45365c8b6cb81651ad1051ad1051ad1051ad1051ad1051ad1051ad1051ad1051ad1051ad90be06bfa7b13d8373be01ce02e780f3c6ef11e9be47a4fb1e91ee7b44baef11e90a11e90a310ffd29fcc90916ae855fd622e21d43c493eb3ad53fbbf1bdbddfe5bd59bea39d0cff1c6cbcc277b647184fc20b3e44e4fb1259710db2e21a64c572c49d46043c88087850a4627d3d0748232f310f988fb6e9409ef13fc8f12e88e5e8f7095c631dce5b8fed066c3721de45fd8b187201fe7fa115ffaf69c3ffcfb79947be0c9fdf0eec005ee1d15acbf1bff97eae8c2dbf401317a1818b5a8c9133f6cf90ba08e340c69a5a44c23a44c23aac1105aea8c8bb0d80056009e8e5b30279bf13b0066c005b706b074cc159538169c0744095a20652d4408a1a485103296ab4517c19525c86149721c565487119525c86143720c50d48710352dc68630e68fd69803ad2ebb4915ecb12de05ffb89b63d3598cf2ab18e55711f3eb10f3eb78b47706d745e0ba085c17816b793fe70ab8be0aaeaf82ebabe0fa2ab8be0a8e4bc17129382e05c7a5e0b8141ccbdce92ab8b90a6eae829babe0e62ab891cf51ae8283e3221f79f27678cfab987d5e430cff37334c5bd1f14a1bf1bbcde8c8f1bba56eaae4730c8e8279a035597d1ca25a03a25a03a25a03a25a03a25a03a25a03a25a03a25a03225a03225a03225a03225a03225a03225a03225a03225a03a25903a25903a2590338ff1d9cff0ece7f07e7bf6b1e510bce6bc1792d38af05e7b5e0ba1a5c5783eb6a705d0daeabc17535a25e03a2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581da2581d47b183d81e02be020e034780a3c031e0387012906fb29d06aea1fdaf4003b4a407fc8c0dda13843a2dd234f07d7ee96db9e4cb51017c2222d4b2bdffe938ba0c7b5f6e257fbad846343803cd15917c7e27ef0a2e0016028b381f6a00777f62d4cb79ba08b14fced5f2d9439136f3c9e719f0313a81f11fc4cf1f9cd0ba067254a1f57e44c863dc1ab106d1ee8694473e05c5985c063c0c3c022c071e0556002b81554001b01a58033c8ed1b01678025807ac0736004f021b81a7804dc0d3c033c0b3c066600bf01cf03cb01578017811780938081c02be020e034780a3c031e038701238059c061a300ae5d3493ddb4bda4a6a446a03b32f3ff91c06994a215329642a854ca590a914329542a652c8540a994a215329642a854ca590a912325542a64ac85409992a21532564aa844c9590a912325542a64ac85409992a21532564aa844c9590a912325542a64ac85409992ae191ce887d5711fbae22f65d45ec93725642ce4ac85909392b216725e4ac849c9590b31296fb1db25642d64ac85a89b9b21a736535e6ca6acc95d5982baba9185efb03701128610fae843e2a4500b58346aab4f9b14af39153ec23231017c61acf61be3b87f9ee1cb474161ef00b2938cb4b24932bfce071633d74500f1dd44307f5d0413d74500f1dd44307f5d0413d74500f1dd44307f5d0413d74500f1dd44307f5d0413d74500f1dd44307f5d0413de4ad87bcf590b71ef2d643de7ac85b0f79eb216f3d64ad87acf590b59e57b235182b37809b402df01bf03bd060ac878cf5f2191a629dbc737e506440b62ce4b2d638b3528b8617785e944ffe8623028e367ec72b8549f219ae6cd56664ffbbb30db0cc1f741e2bde00f21181d074a4d41b66a34138267febca478e4112b8caef28e57d27f9db5bc4353f7a1cb5b5c01380fc6ede7aeddb0d4f021b49fd3b6e9b80a7b56f3e3c0bc8bfe427dfe293df4f7a5efb66c40bc08bc04b80fc6b3887b46f531c068e00f2bb40f24d59f926de4940be23799a7fd757fe1aa7fcedae6b8822a3b19a1a23a317f8769691508cc1b15e183555183555183555183555183555183555183555183555183555183555183555183555ff23f7b95e065fdb01f976e62bc0bfb9ef751e1efd2d50047c077c0f34ddf70ad29e060fe19ce80aac760d51b22baf2daf6a6bcb127e228e35a5fcb55a78cbafec19f219cc016d155aa5b5fc1a71f417b4fe88d71a93e185f2894d15cef8817d74385aaafd1dc111f9fd956bc65f396f8b44dc954fa1c720d2cb37376ac9433e13c6aae11bb4f981efc4a8d9ef051c7d1df9de0564bff2a9f659edbeb07c22fc2efaa984ff7d2006c107071b8f8861d88e30be03bef66326d8cb776cf28c1b31caf762eeda85587f10ab0f7be34964022791099c4426701299c04964022791099c4426701299c04964022791099c4426701299c04964022791099c4426701299c04964022791099cc44c7ef2ff8dbb2eda3787e47713e4ef9dfebbbb2ed7e131d7e131d7e131d7e131d7e992b1842e03a54019f0237005b80a9403154025f013700d7347eb77df5a8d33a63b3a7ef01af58ece297e1340de95956f0374e33776e473ab6258f802fce82a67f0eb115b3af2ea7324bcec04d606d7386769f2956b5a4f35e8a948ebe9aaf60ce114fbad7c7e3018bd0ee3b5f241cd47e458d8c9cf07e47381f5985ddc7195835aef17b5deebd0fb1ef45e8bde6b905538e30a9770856b9a371ee6776892e16583d0e3305e857c8498e281ab6cc715b6e10a07b52b1cc09ca366ef45ecf93b20cd6b582b9ec5350f62fc5cc075aff05d9340cc6341384f7d2252a7cd6bf21d849d9ac7433fe06584f14df6fa31c87626f2bd4a29d59b9a54c7d8f32dcdee9dc99e1a84cc3de5fb136791c79d451e771679dc59e4716791c79d451e771679dc59e4716791c79d6de53da3b36de46f7bdbbaff85e8731ad1e734e768f7e1cabb71e5ddb8f26e5c7937aebc1b57de8d2befc69577e3cabb71e5ddc820d721835c074d7daadd0fad47eff5e8bd1ebdd7a3f77af45e4f8be1170f000f024b80a5f0ce65c0c3c023c072e0516005b01258051400ab8135c0e3c6728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728ccc728cccf256627939466639466639466639466639466639466639466639466639466639466639464a39464a39ec761a7693795e3dec76051e209f87ed8517ec8036f7b2a7a9f73a3fe5f56ef33dce0bf0808b6c670b9c5183d635687d863dcf9efcf8def961f6727f786c108eaa771aaef25b44dd705df5b9bbcc04b6c8f9527a30cf0ca5eca3eaf8bd8a337ee0e747721da6bed320ef55fe8aabd708f9c4d20eb62e85ad4b61eb52d8ba14b62e85ad4b61eb52d8ba14b62e85ad4bc1659590cf10eec619bb70c62e9cb10b67ecc219bb70c62e9cb10b67ecc219bb70c62e78c76a78c76a78c76958fc1c2c7e0e163f078b9f83c5cfc1e2e760f173b0f83958fc1c2c7e0e163f078b9ffb1fc9e3ef8cc5ff3caf6fed7d122dd7d746ad8c66a5da7d1ff56d46f5b95291d933a422e8bd4ac84cc41ae3e5a4760741be0556c4d61f835e261aabe12b87316f1723ff412bfecd79f95712e5b7cecab46fae5e01e4774ae4b72be5f7332ad56fb6fe6d8f0a3f05832f727ca9871deb61c77ad8b11e76ac871deb61c77ad8b11e76ac871deb61c72bb0e39556eeb75c6be3c9c8b5b6ee5ec00f7f473ebf4dae711125d5273ba59ab7fe0a1fbfa83de59177d42ab49ca282c755a4f1337ee2331a117b0caf266b104d4f43ab75f0e42b623d7fc746fede2f89f38afcdb6b06a25c075f87405f07df64f164e37f856563bdb2efd6c01eca30fe2559f9d71ef7f1afd753ae8871f2d745e982137cdd5c05bc68fda7fb3d03c42c7fd95ef1bb75f1a5b434a3513d47b75f1fc4bfa963105fd375fe351e95bed944ff46e6be26fa1613fd347d6d465f66a29f9039722bfd9f6ad17fba897e9e5e53e9c6306597b2cf442f1267cdda179ae867e5379f4df46c13fd1c726c5275a17b10ba682f7f913e57f8baf8bac4b8f8a3f4758812d0898bab5824ae37deacae16768d198d9febba8b61cabef97be61e9aaf8cbff576c1dcb95aefba07997b5b553be21067f5c9f22f87a37727ea4c816c936857571767bdde90e0a5c8ad7f704c747c5c6c90bf7f5c532559780f9d15133e3cac43e4f06ef1b3876d5f9bd0bb6fc263cbe31212e21f51f685df1d1737245867ab448c0aef7e4f54667444445c6a6468b728f96de970e34d68e508791225fb0505c5c5c6c7c744bbbaf90705f9fbe9f52eceaeaeb84a428c5e2f96a53d7bf7ddcfa62ddbeefc54bbb103fade1b19796fdf0163da6d72de6e77df8ef9f35f99bc34b77bbf5ef3870f4befd92b2e630964e4be59467bcd03ea59b32a7d8b897e06ab60a637fe267931d1bf15eec65ba6f60f9ae827f9d717d87b95a7a12b1bf91707721d62344db186a466a46a7e7ae0a591235f7c70e6e47b668684ccbc67b2b26fc20bf3e6bd3021af7bdad06169ddd13bf7c2dc3869dcac636eb0ca525e86bfe8a5ad48d7b48f9abdfc4b0863e37c5d44abd7d48b871a4f5e93d77de9815953d4eb4e1181b9b98d176ebb3a7fc3861407f46acbb67669fa248b138d9f88e0c6ef44b2b22f6377da17191aa70eac4f374d9f1f31a72a7db389fe8d26814adf62a29f912bd156e8a75bd09799e827e4cad6447fd0443f29fffa472bfc9c6ac14fba46d78bf3994cc5f873e3f1e7a68dbf04b3d6d926fa395a424d9e79129ed9457a66b802cfc4d8f2f55262a2fb2a71ac693fbdc1bfafd26402f1c0f00727862b42f16fcc101163e2bb0c8af38a1e9fd077a2d3f3ce931e1d93ba79fcb82d7611f72e1d65efdd6146c2e86e1eb123a213064e8be91e3330add7a41d19e93beed3ecd10ef6b036b38743b238d2f899108d46d8e293798de735ee4e83bb80bf1c37fe71be0efec151f68a58346bd398712f663eb8c3fdd9f677f71f383d3a7a4abfc9d3acdf11b10fd9b8f61a6577efcbf3d35f9dba202d3cae77faf011f312668e4e6d7ce85edf3037cdff4fb37d0334fb966be3a542f260a21f15c9a6f1759aed15a08d9764536c59a9457bf85b8a430c227e8c834e7a7263c1ad03054e6232c77040446464c85f11ef8c732a4ce7b457fd5e67766667e5c489825b9f15388afbc4f5f4f446a7963db046e904f720c7a84372813cc8fe705339a4ecb30822f9cb20068ad3e2b71c858dec5521ec3d5f3b816a947f6f269875a052bfb926a9b5a076664f56a9a76b25f5ba9cdbd98f55ea89eb9a9fd109d68a4a3d39a4b5ab9de2ab1d470fc9ecc12af5fc7149fdd51846a7d983556ad1af92fa1ddaf667ff55a9e724813c8d374511a476d4fc2346f588f838a8c0592f68e09cee054ec1de5e810e05f976b1a9437c223aba75f3123f373aa4656b5a531636c5851807a71821fc750697e4825baf351a85f5ab8712957d8dd7844be3b5c67b45df417fb084f08785cc5fbce60feaefbfcb591eae2bff8e8aec0bd1a540c4c00aefa6c9b3e45f7531b206baabfaeea8690be79cd4a806f1b9e86dfc43bd86eccb443f2aef4899da37d34792112b50f9ab2624473dac6f2d7d2750f51d173711750d4c089bec59d98d1b555e544e75513cb74a4e9da29c621cfc1da274c8361c925f3e7ff6e5823df3f742eee1e2bff0aff38d6b455e634893b69e36694b44e11afe282167524141e37e9ce229ca704a69a39729e24b89fb6971f47753245267827e5abcfc8e9af4fa34cbd64fd36b9859fb6c13fd1c7daaeadb18c0dcb8347323a70875c28e6be2abdba8b83e5d7d3a99b873ea3bdc2fb7a357b46452ce6e72149722c2b427ef163186835d70d36ca3051bb17af6d68913b7ce9eb375c284ad73fa4f898d9dd2bfdfd4d8d8a976933137ef98ac968b7ba50f1b3ebf674f3949f76a8a14a5ac89642d0b71a266fa6613fd1b2de2abf42d26fa69aa35a32f33d14f6863f9f6fe4fb5e87f87895ea879914a4f37d1cff3fd4f1d7980fe8b7284bfd9eacf19a870fb1b8d78281396dd7aebbaa69617264c78614effa9313153a116943206b5ad1a1327d9264ece495f50ad62e1ccf95258d3bcc453905b5cf3e4ed1b67afdc61a0e543974c898e9ebc6468e2c220f1dfc633a243e32f22bc7178c7c1637d7b4febde7d5aefded3bb779f6e17377de55d77ad9c1e17133981e7fdf1dea1ae2deda6653ef2378bec541f6bca11fdfd1d1c9a9342fdf8ecf8d8ec09cb1626f6e89188b8d07346bf9e33fa34fe21f27b45c5f630ebc55e8e5278aa8b299bf177694e2e0b1e1e877eb2263cbca87f8f1efd1729fb56759fd1afc78cdeab6ef48c8ce92ead136edcc89eaa592759172302ffc63a4a98f1792c31f6b6e1b599588264cd68db75d5b96c186ba0838c602d7410a38b7112cd7ab01c9f29f97fe8c70d1b37372e5fd0a7678fbe0ba08d945edd537a35568bd8c61322af7754540f6d440f637f1dab45867da6913e8cfd7eac16195e344586611c19c66ad1b086234018bc271c1a8956476e708c4c5ba406c295e066c5b8f9872bfe4152215e8a9b9add8bf8110b93c57ae11517e813e1e119332070ec843ee9c983e7f7131b44c7502f8f6e1d3b86f6f68f9d18db33c32e76d660ef684f97200faf2e9dddda759a34acdfa4c8a8c97dddba76148efe1e1dfd3abad83a468dea9f30b5a7e4957962d926b4c81e55fa1613bd294b0c43361eced9854aff962e70361e0699cde947e98616f5fe54de874582596639e1b1c832238e4b80dd5d10caa5e0be2e0653ca76765ece8aae917ec10ea27f9f794f9ff5ed5410323a4e14bcd63e695264ec0c7d6e66745fcf189ffebd276df6f0baf5b3e2d06f98dfecd7e3a7f61d3c3b5efd1b654a4f5e95c2fe48b55cfc1d2a4e2ade2794d11919b73e9032700b966d0af35a426be984a443b69e6c3795fe239d66d93a413673fa51edef71f5838e32d588ce91584674f3f95c2fc68d5c3aacc02f312c3cd1af60c423767d974c17ef35de1d3bd8cf6f70ac78bf71ccf4257dd13ff7c33648d16c709975add2379be8dfd01e33fa1613fd347d69465f66a29fa04fcce8cdfd9f6ad1ff0e13bd503e5b32d1d34df4f3f23915d3c3a5bc26fa15b417a6f68526fa59798fc544cf36d1cff11333feab6fca87aa8552743c9feb84bd71c3175fae47ae70eb94127d6ba0fa17e67497b5595f6dc52de53d86331f6f7860c3d36b1f7cf2d397573d8e537e50fc19034563a322afcce7b2c419da0cb69a9ae95b4cf4d3629e197d99897e42fe85b756fa3925fb016f722a5e06deda8137275d8c5b54428cce0929bdc1f7874b5b9f7b62f385cb5b9f5f27668a7b7ffeb9f1e5c61d376ea87fc74ec9d0d6107110c81fc2b8fc59b5e5d54eaf6caefa4d7cd5f89a98d4d8f3375c955bf25573357f38c2dca8f42d26fa697acb8cbecc443f21efd1b5d2cfa916fd649be8e7f899a5a0286dd5c91c0a5fb900f075891203b0ca296edc2706cd153f66cf6dec9c2dfb8832adf2166b3cbe4dcdf42d26fa19f94cd4447fd0443fc9f7e3e42cb15029339b258213dcfe7696483cb2bca2f1d53626893507bd4a1f6a7b8e5028165e69af58902f45124d68ba56cc6d4b475ea0e912b0aa4c886bba7055bf31c111d3863ce41ce21f14a77fd4b24f6adfc173bbe7b4b7f5ea12ad7874f572d0cdf10e7674f4b3eb9a1c123ea84b6094bbaf5ffce8d0c849498d47463afbb8b79bebe4dbada368dfd9d1d9c31e3a5139a9834e96b24e3ea37758572abdc4443f488f9ad1cf9be85f682b7a95bec744df277f57b295fef7b7e8ff038dae178767a9d430c549b130b53e2edf006f6aadf334d10fd17b66bd7c62eae5ab0c694f50752ba0dd381a40c3dbd4af9bc9ba065ebbc727c4d82bfe7e41c16a8ad4acf2c018d5eebff59fd02d6cdae0479d437cfda5ea7bcfecd3eb3e4f9f49b1c3b2fa09a571a3ce27cebb6b74bb827649297d12e7f939f71aeee113e36b39df0bf6f015be57747dc33ca361984121e143ba0444b8fbfac48d0a0df0f5094cca1e6ae3de2e28ce33c833eaee88b870afd08e737de27cf5d2489d3a144677770f576585545293ab554b89999cf7254107539442726e5af1230420d370f88b943c3db84f4487f68b0adc47f71a94d1af5ffaec2e7dfcfcfa7409eee3efdfc7ced9df3551296c2cf58f485e3872f8a2810b0213bb751b10189884320023341ad70b8376bddbb8bfa026147c632e7ec482a4a40523525638aeb7ee11ec9fe0ede813e6e1d1cd4bbfde71a5ddc00523462d4c9e7daf7f17ff01e1fe09c1ce8ebeee13e648abaa5790923eaef9e45e6aa69799e85fcaf715241d7366187b8d4a3f46dff29ca9b6df6ba27fcabf1ca9307da4b9c69a64908b33794fe40e85f92567f4ed97951c3fa663c1a2f6edc3fadaa80a0bea2b153670d1f0910b93bb048a8eb722935d825c17485525416121a149814d7c5f572e5b04f1fb1858b12a8b901dea98feb4227fbfc45dde4b4a94c1ee9f70d35bdcdbf8c45f70a4c4dd7df7adcffe9a2df5eaa39443c851bbaa2b86e62b87eb9017ea5a731d1dd6c9a2cfa8c50307e48d081ad0b95d40688ce7b2986111ae431e1c1ed03ba0e9bfa708b41b983f6c785e92b3ab4f629f848ea17332e6474f2e1892ebdf3f2cb4bfbf7fffd0b0fefe62e75d53ef32f3a8c0db5793ce064c00dac54d377ced15113b223f31316fe4f0ecbe4ae31ce1a4eb17e1d7d3d7bb7b606094dd63f649d3ed12f3478e5e9c9c943dd8a663bb3151ddbdfb477976ede3ebd3316244684bffdaa4f9d73e33ff2a31d10fca6d0bbfdba4f9dd8b66f4f326fa172de87b4cf47df27d9b16feb849f3c75fa9357ef6b7e0e7038d8e1899a752bb6bdeaeb63e4e9f91ada9f52726fa571c13d58cbf8baaddc4a69588aa6579d752cb15cdee5a8a20a9dddc51c3eeef2b84d8d2781deaf5efa1aab7dd9af689d3158ba4bc51a3162727de3fd8d6bdddd8c81e3efd233d437afb7a7b440e0f93e34bfe6d5d39bee40a08f92f875e17ceb3e56db97b9148f70df1e97442f450029136e776f4be754114dc7f3f5950a8d19d790da33e34944636fb43829be9d6a5f4c76078685c829b21c14ba72d4f74774ed87291e527cf4a088e71119d86a4f70a488e8d09efea1de7eb13d129a847cce8de5ddbcd4f591a64ebe213db25697c97a8d9a3fadd1715755fbffef74546ded73f38323238282aea01d7af2bfc07c7faf78d714c6a1fe6e1e6d3be83b74b273f0b8bf62e1eeddc72bd9724e96dadad74faa07ee161a3a3c44351636362c64647cb326a4e97e0e0ae5d8383bb6c9d7e97b49d2a9ff4b097350f5b4a26bacede443fa265c76afbbd26faa7daafca2641cd61d0b0ab7adf2c4a935bae63d4d1e29054d0716c42bf7b425745c7fbc67b239effd025226ed6b0c612e1d23bd1a74f48632df1df7f24653847200fd37383d67a7347c4f9b9c07d9c598f32c61c6fab5f7997ef07e51cfa55ef9739c03cb00eba856d920b0604444404044644883f1aad943edd7c7dbb49a872d151f147d31dd9a402d9027a801f513d8f903778247cd641dedfac907753599b2af56085a4629d2b3af2a854a95fd448aa7caaeacb6352a5eefb49ea97afc7fa55a99f0ea256aeb69faf76143d0ce0d1a8520f1f95d46a63189d32f510247bc0b1e3d5f2d8199cd18347a47ac6576764eff1c60051a89cc36cf03adf5dfe9057e68ab1cc184017a1333b6995c17c9743bb3de764a63ccfae3e9de40dbaf981e1e1814071ae87a71272ebdbbec3fd741d9b35c9bd9d8226ed6eebabe97cb3f3640e010662e1077af9eb46293aac24907be30cb1f6dbcf5faa13ee8df605c2f9c7c6b2f98d7b95c25b915273588fe20cc8f65f6d3d7ab9c933a1d1c2660b6aed59a7ba3368bf5b8bb91da848b58098c773a34aff9c6e929ddabfec476baf174793357b89b7954253eb91f43dcfe8b6f26e3b5fd5d07c2fd756389c2810def74fb9bf7185e442e54e978df8d285b973d33cddad158f371b490b6ddd47c704f58e68df79525cd2c4b05511513ed19d0a22a3bda33a893f060474730ef2ec1a1e376b68e345e1dabbbf4fef90c69ba68a365643714dd716d76c79051bb7f1bdfadd13b62a26ce2fce4bfc3126243616fdfdc0ddf40a69bca1c98e7ea457eed734789e9ae96526fa97f4b14a878542799ed8af59e837b3f69f98e85ff15ba0e0d318c07c7adfc667f30de2960cf7ee33212c64545c9f2ebe9d5ab2fd8ebc5dece129863431af665c91e8fb9fdd318e1c923b6040de90a1b21cea17e72d03763c4abb010b478e5e3860c0c251a3160ec8f7498a8a4af4f54d8c8a4af2699a2d23593f07ef98d523394a1cbc63568fe43871f08ed93b9223c5c13b666ff3fef7b7d1ff017a95ac4cf40f343acfdef0cfcea0c64313ffe27e7167f19fb98da3770cc94b6a52ca105f4d293e3e713242b6ad18131f9f98f853f302ceff743bc0493025c8a704e6f95f5b2ba33b796b5a1b892895b15e53bd7d67f4e5d4a171adce37ceaf6bac1d164433faf699f9ff35f725e06d54d7c27347b6e5ddb12559b2ad6db48d655b92a5d168b45892f725deed784b9cd859ed247662c7c4ce421242124c28a4a484ad0ffaa0650b24403e485b20a534054a28ef75a14da10408500a29b45096bc34c4a3ffde3b6359b60329effbbffffb9d68249d7be7dc73cf3df7de73ce3d6744e997faa999c104d4dfa062a1650ca902d9b602ab5dd0d8cc9c6008d9f2f36db33af3bcd3abb4638bc7042d9e38417fef42b23a73d68ac8cc94cda1b27c4bc682a2a0b566285c3a54e56dcddd1363ef9c21ff509d6d56564f34344c545a4dfc7ba0da541e63f044dbfbad3062b0bdcc2b3537f9f5ad498ef0efc2e6aab67c4d7368ae98a07522f6ae2a33aaad894b150757e5b913e64555b3bf7a43b87443155ca6a061c77f19630d9c010693bd6a4b7dc34495cca82a9f2a02d5b32c01bc42816b618b0bc4990fbb07d5b57452a128df9296c5d514dab58c450e2e2ca5ecb9df4dd779ace7a6d7e26bf17cf8bdb027ef9c864ee2d54880feb25f5c8b500b51e8a90ab4e2d0912fc05f60bb8eb9be680b52f0661b96a89fd39ee805556bfc71d7c5abf2d579864c959d325579f4c5bd654bd625ef4ab01a4c961c3be5ef76b9fb528b9a9c325d56466eba42992e952af42eb3ada6a0ad569997ab48cfce90a6ea7c9ee2fa02489f4009eacb6971ed10d60801fe9e0887bd19c750fe3ca23b5afb65e218b63769d8cb58f8291c270f888ac879f221f20c9c67a89f3483d558a4c5a2710d49443d55744263c14a97e0fe8abee8377aaf4ade19e7a04db4996dadcd319b73fc4c30b02fb8b9b57e9d5705bf2e2828a82f73f5262fefa11d944663ced204ec7966758e5e61b196fbf94c70b1628dcfd1e2d4156a95aaf454b92223af21e06a421a175c8fc16e7237d2d997233963e152cf31386e489e0dd57660669b8b3a3b33b6ecdba73595538d15a747f7ef1f7dcd903b863881ee7e94bc087b7c463c8bf5126604871c7a85dc1d85bf4c9cc41cd2410eed8e819f12f5d912b84659a0b6922d7a6bb0177bda890d8de084043ed8659f84fb8c5b77dd784a76672ab3b20e98f973c1902e5008d2f8c4b64206e2c778f0389e9de53910e06f47e1cfa38c8828fc74147e52f42808f0a7a2f013286be232f89ffd1afccf11f7e13d40801f13e1700f18136adbc82270215afbd7e85750a66b632fd759d1cbf5b318eccf44e12f8a712870be9266c83569d43b2d39f5d4811d3b6efa29dc1426c1563e11d5ca848bbd11d6127dd8b48c9149b10f9b91dc7f68df8a9c91db467257ee3b74e3847a02de3600c01dfc20b2fb12c17d7c2f6c1ddf8ffbfcb1e8773261aa04f8e928fc243ad38fc29f8ac24f109118f80c9e67111e489f0cf6221fd287fcd8d052432b9c5489fcd8b2e3c7bfb775ebc1e3c70f6edd7ae9d2d1a3972e3dfa28fa5577b83ed6c2fa4950566446a1dfe0da6dda976fb9f9daeff2a7ce0039788e7f06544d615b1fd7c6ad7e264a84707e21c04f47e12751fe4b14fe54147e02e5cd5c06cfb3b3f03c1385bf486cc7bda2e0e5e7029563accc28f8b129fe2b705b8400f143403d32ccbf8fbdd8b826c67c21661d15a0ef45a1c23a2a409f16a1c81e7c32c6a31527faaf6376724e9c3e97f1680d85c31baab8b69ca49d3b9295cddaf91e2dabb99c4facd23b2febcf6a2491fc5e1279fa6b68ed4cc3df8ac29f277e1403ff63147e92381a03ff69147e82b83f063e83ffd959f81f8fc27f45ec11e136b20dafbb97c4f9b429aa99354ad451f80bc47fc7e0793a0a7f91b809ff1623d2887e85f7a3305133978f8a18a7d42ca5487159275d5431caafdd8818cdb6a992d7eb5aec75c325247f9344ef31e4bb53af4f2beb2f7134698792144e2e6e660442c087952397110e055414aa6863c8a9d5cd568fd4395657b63a353a3ae8fa4ba421093d843d813285e36cd09c3d20ca898aec10753e1c2310dd7359dc99d97a863c9d94cc959b06c7e27a67c27509268e329798d21d616bcd4869e968b539e45a90beb5a0ae2f5c80ba51901f3218421f663b1bdc3966b926545ca2b464576cae5b7855a5c2a8ace0e9f215e514586a09e7e7979a4c612b5d6a11460cd107d75190284ad0a344148efc2322fc25903503472329c27f0652f1ec0b229f179c7d32e1c477eea12860b66fbf4ee9a26967f6e4f6d49d9b809c3f5f5c4e51e5c52099ff78d34e881963c01c4c15655c588b05f8db51f8f3e2ce20c04f47e12751fe5c14fe54147e02e5dd5d06ffb35f83ff39e201bc9308f063221cee249b85da1cea67b4f6af895789e4e9da682711e12fa0df428a6279260a7f91d825eebf2ab210f28b9e2b154e51fd9cb521e3688082f62a5bfcbe78ad4d6d76e566b706423d8e49d66371ab27cb463eccb6d7ba5426b9becce5a40a98358d40c67f192e37048ba05940758cf9845d0db68939a014397c9298819f8ec24fa228ff28fca928fc4474af9e8de7d959789e89c25fc4bfef84bd93a49dfc03d4350cc2e93cc3ce7828151454c38c99b11e979eaaaa82669633ead42038f9e38bd3aeabc9511b765e6aed70a79ce4b79225451455504051456857806d94603fc53dd8c7f3133086db76835ef02cf922944b3d41b47ffd3a2d28bc678a1b8a8aeaed8e5066625f5fe2825046ae3597b398390ef4dada38aeb588caf5f0f7b03954abcaa62b6698e262379ae3602978723a3aabfd0ab6e567be4ea7b3cbe7eb723abb7daa7c958ace51d14a250d96dadb3c9e369b0d5dedad4a9bde60532a6d06bd4d49085a233908e5256526be01fd1bac23eb164e3e046e1e1ce447c0cdfcc874b4d8f7feed68b1febe1beaeaf6f7f7ef475757436161830b5fbf215a4cd46269f2048a841ecb94b2909bff71f58fdb488a1a6ac1e7f82e48481ea401f93658ac710b2d468374d325524ae12adddaef95171a8dc5aa3d92d2a18a856b582ab0b0c5026c2b9935abfb6d6a8746cf528d830cb72c68ef6e6fa8d26e80b88b61ffb410b773be153313093f3b20582a1a3245959b2ac9bd40ed311b5db9c620ed763b2b9c45c51ec95e4970b0aa6eb55be7d6d1018a1b4e75ad6982b6b3daae353a541bed768bdd6b2def73319d2e6b694152a2addaee5bee87bc46eef7011c779e0ef579966201938954793393e904fbf88740f59d4b96f0c77eb76b3df83defddbceb0bc0c01e94c11ea06815f3740fa27e76817019d45ca468cc10d9e92408376c0cc5ef9596bb4c1ead8e351406d3f6f8c17efe0d4df642bb6f91576dae5892ea5956427b4c413adfafb76ac0c1f1bb941abaa2c3c1f5569a457da514f2cc4830d1186a31f0481819a95cae98e1d73c2969681e2ed3945fddbd708d377e67a2df5e586a942c70575afcab42c10dad264eaff79a8c5e8af2a5fa576c0d8d1fe9f3f5b2450ef76033880379052aef9aeaf070d9555ad660726be1d5c86a71642cbc5c14a508871e4836c2f5ea28783342d68df54dfd08794d902e1ec4517656828d399f9825d6e2f8c69e41c8623e83929acd951ab7c9c679d63537aff3703613aba9baaa36142a0bf82b4a830cc7312eaf37d5bd2c5458ed495734399d9d6e77a7b3b85991c156178696b9474bec4c20c0d84b40c06d2d723a6df968e6fb216db5335c9d1949ceed9eb5bf8b472673b9eaaa5bc325ec4cf2d90bc32632dd5361f1ad098536d4b60c9569caae5e04777c0a7155a7f3a6627632030d920432b710b1b374a80c717af3d13eb01931d4a3d1ba8d88ad248a5301dfc15c4d8ece4e1a4ad42d9b1f6dfb1758c37f9fa4f2d6364e55ae5b47e0d9749134c3daba593d10b24a38251a14292daccb09c05e3d5211bf2faec4ef095795ac7ca1887f103c7e26543db2bb6424c1b5aad1551ae2b8d2c53fd58fad79851e5953b106653538e00ce9c79185e2fc000ccb617317ece48f01fdcdfcd997762e59b26f08fc9a0fddad797af33e22eabf44515633fa351c24093df7c0699a99c0d538566ab6de77fbef13d48cba7c8dbf7cacce5fa9f3d2169fae2ab574a4d6b3bee473fe557b629a77a0ae6e2478557580f6ebf5befc40356e0f5e8ae148e2f6c664cad94e2024615249ec4e91fde0ef13f2dc623bb06593f5fe74d852a5df5fa1f5011b6a66b076e1c6206a785df073d0a6f7d3816adc26dcadd0fef802e84f90822041f0f7408801459983410809891079e412a8c190b008c985756a412f84948a1025e8275e209f832313c43bb001f4832af225f83d24d84a70f7abc1dfc34264132caf45792c00ff3e22fa453c324988c75f0907260eecdfcb8f8b31f990464935f95c9c05e12668e023f6e35d3d448a6de3f8ecf9e5a5e043817e583e49be04cbc362b9604b979261fe1ef48b3402ed68eeb7b3584697568f05407f6441a913568035c4de0819369c27baacc78c09a3308f6bf48a053285648da4b9d61ed4b2deaa63a0bfa14d6ecd912b540a77a5cea5a67dfa82568451e4075188f76971e398954015dd36107a056ee5584363dc5a325591aa50a995b45195a752c89471cb494305136e31ea284b2be80db11959890ab922dba550c8e4b22cad5b1b28d2d1896472bebe8883f225725ed827da5938b504970fcdb0ce9fdffffd8d66f38f6a407fb0f28dd7ab837bd6235a0bd11334a0ee9a823d3451e56897056e4626bb3dde465136f44275b323fb60dd3d681cbba0319fedbb76e5769e47238eb190f170142a31f7e1156c407e2178c73908a72144053640fdb62a51ac4fee256ec7f0d7f1b8558227b0fe5b89f5a91a88ef1f586232086242c248a431b42dcf3898e183aa1a3a26fb0b788dcf3f172512dd5901ef8c13ee6c479170f81e23be7ff958c6c13a7cc00615bd3c3e9ffc855d4fd9ed941e799ff591afc067e20e404cd038e927aa4f586616840c328696efc6175bca9dea1cbb8eb2e7ee02deb575956b0381b555928048e0bbf726ab6c265d912aa7505bb28c732eaba85a5c046a3f98e12b49e44738f015a419b75ca6c42eda69bb86c98e5923382ea633e0c638dc762e6a3be71ae05d5757b1b6a4645d85d0361c3ca0be374965376a6d2a5591b6a4cf831aefb1d57e18ed341a7fe202f13b70088dffc465c6ff42ecf87b895f8206f01a1e9339fade2f2c21b33964a1c36673f897e6b0f081b684cde8be6a3008b5e37790a7a89d93d21ccd296946ca29a54a29ad7c5536ccecbec631aa58913d6adf7dad73a3020cded8d3e3722eeabae9a6ae76c6d5d57d231187f46ab80e9c9ec90a5a2e6324147cd1c805835e3fbf63e7ed7cc3edbb6e3f47be31b518fdb0cb54017a3db26d1b48deba15ad059103e0902405cb2fbc537971cfc54d921d97f610b3cbaa8c12061cda73710f2cc433e44ee2287103f26375b1289d02ce62dc6957aeca379a94181ae0347ad93a8d4719c6f93d5658ff3782cc47782cf3ede89c996824fe013e077d7109e0008f5a84dfc9f5a00fb53801e96f24b5ff181d15e092ba58f825111ee926af8fbc8ea9c7f0c043bb77e3bcb08d60b3a410d9c45d82c20527bd20414ac527de6e680178af2be92a2eee0e1cf4ddf2f88a958f1df2a6856fbbbfabebfe5b4bd3b0960d310c88188cac20f634cb08dac4039325dd0e4777c9a4b7cbe5ea3a98567a2bbaf3b6709af7d0632b573c7e0bfa55ae4833b81dde2f68ca880201838009c9946084c9b363d6bb04d10fddd9b43c39455664b114c95292973795e51b8dc9496e9fcf9d946c34e61feb6ca7bc3e03345fe286e254b4cae0f352ed1d237a538e3b606617a692a9f5ac39c0e41a0d2342d47433b846a0a46b7ab1c57b3a6b99a60b2fc2d304400e099c82df7797e79b0c49496eafd79d946430e59737f543c26c168b0d12d67f6cc460cc65609bf5b0cd85b04d778e493fd22152a782d4e588d475e2c8f476500ee990e273256845318aaaa95dbb8e4a5e1b9e926c409472b0865ba851052942e62a70c32a5347379053c3c26a7b90f8337120bada7a0e0c6e9c9ac2f9c09183e087b8442a943162f9b0e7a6015847a8a50527c083d399d6ede26cf9cbe0120f7f74a0d7030b8908815ef3eb4aa065005fefa06aedf0429e106a02213e195ae8ef08bb39c2aa8d229b532662106e866d14105bc06fc169221ead35ab69e40da6f015b42e5ebc6be952fe899e9e5dbdbd5b1e13ff047d690b786dfa9e092372232bf1f518acb9ab6733be4edf8157b32d4082ebc3151ce1deb778f14e1127817f756e0b4815cb319e27a218d03a4ce6c07dfb73910b7089a2e0ebedd4ab52f98b6957a592397f867f080bac47dc8debe15a6cdae63454f8efad155a5dcc5a01eb8356e206b856acc7cf3c4880efa8df26f00fb090444fe8ca836d289003034a913097667dfbcf9c1c8cf71df49e981824dfc60d68596569cdcc27d8928811b7f403b203eed1eb23ff22d16feac112e201dcd69c96a671c7e2c498fe0eebbf1527605804b920875af48770e79441fd12ad0178e7b493c23ea62565b3b0cee98007ecacdfb3caeb5db5a75e7ce73479e1ab9392b425efa20fc989da92d49852fc0e3e0d50c6ecab287faea3dc18f3713e2d65220d8c489364d6a82418677fbd3c2d888477b579a53b92123525e44b7389e117600af4812831c24714fb732aa2005d9244220b9d80d570c8bb2c831c9042fd4f020d37194749b914955229a94edeb229d5e1905427306d1e260558523edaa4ca236f5eb57893a1606a2454a725ef1f198192d1102990fc9abc99a824164d5b2c515f07b204394e302aa693c4a4d09a49c89e5166a2aa05aa876c0dce130583131b1ee8adffcecf46af3abc4c17e8f255952549e4aa81f0c24554a893f19749158a0d7669965e6d55a755ed5edc7d707da0726797bdc79c5dbc36dde03391a48cd668ec5496f574e73deb379eb8b1a9fbae81e0488fbba55ceff1572e69e25635d97d6cc666febcd901d75773ebe670e9a6dbba3ab785b332bbe572e0a2cb0bb48ebc5c9b4f676504cde84bf24b389a4a94e3b91ccce81c52e3b489a404f1d3b63ad4286612a1d177067e87ffc945fc5ebba5786959598f03ec2ed019ac5a1d788277348e860a168598803d18d0fa694f677e96294bb1df90e356fb26c1367b7d417193adb8c9693299b52ab79e6f4a61fbcb5c5d15f2058b32e495361da32d665525e6c22a772755530a67923e721789b4ef05e87c3faab4099e47a0cb6a5feb74ad6d03814dd5abc00e7f9fd7d7e7bf7496fce9542deaa92da22203b0a7c1e971c56643b690c025e4a2cf4be39ac9e2920af22b8b267cd138625ba2445137d54321f220802aa095cd290aa04c2e755e5a7a70a8b216e778a98a74f91e31c54bad4e4f0baea79293954525a6acbc94e4e40c753ea3c9507f286679e5d339fa6c596aa6bbb984ae51cb1c9a9904305c244fc9629a8242517089138c25ab17e49af254690929f1c97999726d8e5c9e129f823c2e85918be45fc917a02e87a242e77b10bff1d910d2b93e8efd8377f7f4dc3d38787777f7dd83c1d53edfea60d368e678b2d3a075a8d50eadd996329e39dad47b5d6dddbe5e78adbd2ea1f787836bef5db2e4deb5833fecbd961ba8ae59c32daad719b525365b89d6a8abed6a6bfe4eefb21b1a1b6f58d67b6313dc338a8011fc0e7b3cd1799c1d9db5ccf3c3c23d652e6db4a87018911d261a829160bfc7d31f0c2df3789669bc65a141670d4dd7388b6b69bad63268b45a8d05c098949a9a6404466e5930d4e7f1f48582cbb875fdfd7eeb4287b3ce6aad733a165afd7f34e974e6a6ed49c92989508af2c0524936ce7e920b719fd8e99dc9603f342b35d28a3c90deb1eaeffbba976fef5d5ed9470eb5b4f0ff0419f0d5f7c107fcbd7ffdebb973481acde0416c1367e0fde71b42708f5bcaf3ade516ba8cce2fa3e526a31cbec083c6b2425bb9d1586e2b2c337668b55a0dfca71532f6ee225e11a208bb7066fe2a89fbd22b38bf345a82f65e14598acb2727c1774015ff0c9f89aedf8001eac1fcbfc8224926d214da6552169b180a5af6b7b453a7d226d34f9d4a87e5af260fa67cf659ca60f2940df98c20c406ef9061bb84556646efca842fe5dfe04df0b6c9f497e11fbcfb33783338308d81df042f9fe135ea5fe429f29744eeec335a382f159442f4d3c1b51650ace07605d7aebc6b49f36d43ad3b3a8bf8785397cfd9d16866c287f82f40aba693f174eaa42d770c0f3ebcd2b374733874d46854bbcdbe8a7af0bd87753aa35188f0ba83b491fd985734d234188504bdbe396be3c2d5575f1dfa86c48dc1234748f591237ce9d72470241061a2095ac8522cff4ad87221f2baad9e231dd0be532a91853777168870a0828604d3cd79bbe1f5cf5c6ff99b4b02ddafcb2d2a95395b6156292deb7bb8fea73dfddef1a2568e6b292c6c412722f9be5efbc0124f7795cc4a19ac3299d5405965877b7cfd7edf729fb07e1e26ed1215e48907adbe4c26fdedb26053cb55ff7e1e6c9764e3a583f5df221956422844bd048d9959b0ecccc813fd8dab9c023cceb780c7b3d6deded6869f837328adad22dce370f48485e7e07cdcd4746b53133f76b9c7e1204991e12cf61358ffc815a294206bb2057d8081fd36b366057a81edcea1c07e854556ddebcebea1fe3e5e0e8ef18de0c9d4f414f2b1a99fc5491c9d5b6aeefcd58af7ba16772dec58da89d61ac87694a1aa42d10b132c83d4a8cc987c6ee47732b2b2e9152f6fc99225fca28d1cbba16be2273f999cdc14f27a439b560d36ae057eae2f0037c3c6c155ab80d6ef70f8856775c479f0b33a709e33719a6cc3d18d45b04715b0d53c4227ce3796c58f6761b002a4c0a7992c4a5212390c4ceb46966e603377a9c3eb1af35dc5f95793ebf81f92caa973a4327574e3f529ba72eea61bca9687754147c0eb5c390c9eefec7c70e952fcabb028db173d71251f9f2f610d72ee890612221c5189bd100db926d982ec0cff6065c36a56b203781875b17a81224367012ba73e01df6bcaf59416a83dbe90a1bccf1d5811b407550e530ee70beaacadc621605db284c011c5e4e6e8135014a2b440f6a2700510cdeff4934afee577dedc1cf70bfe9898ea797b6fef43bdf08fffc54cd227b23344ef465c02b436f06c2182a4828c1756db09281288531f8ef1bf071f06c14bbcf708f6383413ff005fce78229ac1038227a293e8021f432b20055b59704e0bae9c075aaededabc6d7bf37678ed6a869fb75e0daf2ddbe0fdb5840e7c45e663af5c9e802dd6a3179b45500b9e784d743e99c4f773a3a32fa3834a744c0986633d67f5c404b800fe6b3a3e9c52c4c3573d38cab783a3a06b7cfcecf8382cab27187081cc987e0acd04649e44acdb7f71ed573b84fa0c38c39b8051b809f67219e101ef830bc8733c81e397a4cbde7cf39133673c67df7df72c2cef9b295f6da451741378ffe133671e7e135580b42d8348fe4a52c2f98888410a9b5cf6c61b0fbff5d661b0f5f009f877786000d65d0aebbe3f5d57c426a3580a627cebad87df7883bf0e6c43d5f9ff1880bd28805dcf21e5d3fd1943d2218e6101f884ffcd18ff1bf0c9c0c061b09ebf75c7e8281c7f0dd1469ac1f9041aa06ceb4dd0cebc93588c4fc6ce42f85dc8f7bdda802c36d12f1d0d84015bf5ce023a3b571fbf3ad95153a877a12f54dceac4e29ab38a3cb9515fd64e2b7215f0bd2d9f00910bc48b6403f831b2af57b338c9f7059e2117bd78fde0a7f877e15f22af1572b3e118e027ba193fd9fdc9f50f3ef412f8824f05bdfc7d38c26a2779129c44da95e091449b69dc8ce39c0e914a9718a46b8f13d4106ccfa493cf572f2d6ab0dbabdc45d6620d65316b2d1559e5299e56b666a9adc161aff6da0b6d796a3384576622f8ce45f56c9d856203acc142198c1ebbb6b0ce0116d5bb170a40b381327136adb5de0efbf62ab4e56a243f42f351b4e420a718a951b4e56c2932855cd22375b5ba652959f26cf8d1d9ea46569ca43a54a31d53e45d7a1a9a7148b22c70fc3e81eb8a0d8d1d239d7ea287b01349694641b1b11634f252394e2a4a5b2cdc8add0beb77afe02c2d658a93fc3f0bca4c7a7f6bb1b3c5af3797150c52793d9bc22dbb7a9dcede5d2de14d3d79d4e07a45d5b280b73b4451a11e2eb0ac4ab15e7c9e1c791c3f9d27116763334061a624d940b511a8a63e06fb9f1f408f8d1b18002708f19907bf9a7ed2cd744c0095b97a217964e1247f9e5c34383875845c347504d62d8afc37f8337e4606d44a38e49aa5e215f194a2e8fc9770923d0fe22204e05c779ffde35d03afaff8cb208a128c9c96344bb6204a26a072c000232d953db7133cd4c983f2fdf56747df96245c5af645e17426831d7c8ace84bae64792e298adf249176760b593e329cace924c4dda19f215fe7ca89c0a1502825fd05ee8964adf42fe95c805d241fe05ff9aa298472c58d14a6112b0b1da2e369dc5a1e0032b4bac752b7db976735a9ca1d49d69946b5955db465fd3fe46a8e029d8423d6b917389ec707be57897334d9fe76eb2c5c7d524495b0e0dee7e66d598c1df545816d4f91a8a2ac3041c8182c81792de688e3a435408b903f1578aa7b842f93360ff1e7e028c3a9bedf666a7b3c96e6f72c9b559993ab94c9795a5e383c5cd0e072c687438702c75964e86aff8293585ad9c17295e5eaeb570a9dca2d6d07239ad515be46041510be76b2e2a6af6712d45a8486b118bd01e0dfb12775a8c0811fad24eacbc726c48fcff85fec6599d42879a507fe5a82b72993e2b4b7fe981ff25276671a1574ec3ae2a1416ad9a96b7fcef9904d009aca441780e423becb7d40c2753bc010cb780e18e08710d9c1f8bc10afe071d5ff1504cbf124e687ce42af22a74c7048dc21794f096bd3d6088bf1df0decdbec560fdb88f0700cd266be41cf93ef95fc293af289a030a40735610b9d881915e04ba2def74f03f6ee68f77bc23e0f642dc6302357022a1bc5cb017acdfece549b0963f448ef1b782411ef8c6013e2d847a90a44da49e8b477b8e1218f33b00710d203af85b5ac08a8eaf488227beeae07f806d32887f40c05fa64481b248fd24d37bf843103be91d27c716f3b78efb4084bf03e70d9c23df13a82fa39452c002a59422dfe3c145880ea2be082240f74e07a86f060b05faed840de21f4477ac06902d28f31590e9fc6de35ec043fe0cd9e01e780788f8c6f95b31fd91cf253793cf094f9543d84516c1d6f281a5e30f64ee1f3a8085ff73c79fa6cefea903b85a40a8f6ecd95afe640bff8bdaf7dfaf4538a0562849209fc5a7601cb4196933132f8516a332de68adf9e8a31a50dd0aaaab3ffaa89a7fbaf5b58eef83dbef5cf4faeb8beee087eee8780dc7a9453d949ad8e73909313834c32a39da285572f37c91133d43be9fb03ff10dcdb84357ee6940efc73e5de77fe249fffa2b63e714384603aa2a73b13f72a4c9ccffcf7d8fc420df8bdf7f77f87e906c6e3e7c65dc2c2d551ae7e35eb9b7faf871dfc8f9f323f3fcb8dfff317bdc3bdcb1612eee3211a7516c438a10535c260ae69843b722f0c87d20c9dc24fa65f7ae8c16fe2e70b8d90c92ef27ae845da98084331c2d65e761d7892c17b037ec99c17eecd3f5fe279ff0affbf48ad8a5ac315349b146eeb23c0749f73d12e3539e613a7f1e31fdca5c8712036d7429e24c4ce7e17b0be6b9eff87cae7b37740c7b8fb357c2cd21dc943493612fcb75fe7fcc4da997653a7ffefe59b88d97a71b0a39161991fad92d1c2eedf9bca7f4c001fcf6dd7952798f6b68c8f538fb68f1f070f1a3ec155bc3a32b4e2c38daf32474157bd4313cec38ca3e8610cee3d88e03e19ecf7ac2076e2a856fa5d8f65d01eda75ec1ee584da38c75885535c55f9a1adf3cbe82bf74696202591124b22001473e05b52725f6a445ed1c26e67338d76cce857ae95d7966731e7c917e531efe689a7ec7476801e21af269ecdfbaccbd64c09c8beae69a715d23f111f92f684b12ed34e754bef556c619d2b87160c765ca5253df58401a7b760c606a756003f927d19e824608055f8fb66d18e2f99a0dfda4eea7f00fad81049822c6c93fa233a3d65947282aa563ad34a1044c719932d93a8d4de50be2faa405d0243e776b653938e10edd720b69e96f69e96fc3a50c2c7d0f95b6d3709814870e1dba85645afa3b3bfb09b1bc847c1bc70fe05c2646b4f29126f003678da5c6e22ca66be81a9231571767c22a86ace22ab3c07de20389663ef7637d98638eca4a4771656571b6569badd06a497f09cb06832c5b52a251e5a8d5392a8d40851f0c90cf20fd1f51111323247a6b3ed1580d8a05cab89a94b05d936f54642a2535c961d29fadcc56568494e81ac478dac036f218b2aa5b9185b48d6cebebc3700f312e499f7f0e37ae5439d626484b24e95c962c0b31d51b42f5f90fa1bef0075c7ff63156aeca3b9a280df21f7a74fa8cc13c97b2b416d7bf009205cf702b3b1390a4f0881e9bb19cdcdc9cd0222a6036078cfc85c6ccacac053b3890edb0989d2a747fc4469c25c258fb9e7be28238a04848b8de1c32e786a1c5c498b479aa0cb34c667b35bbd894e72a56cac33959501fcb4e94364ba57864228093ecfa96f32262ce133f8a2fccb74bc43592ed5f3b2f2ecd9a171f101f499e9d3d2f3e1819d87999323c2f3ee8d929cc8b8fc00668fb7dcdbcf8283a2fc8738096dc395bcecf2d6f6e5ede3ebb3446cecfc5c8f9c7a04472c7bf21e71f5baa443977540b72fe7728e7bffd9672fe772ce350d64bb4829c6b052a3e010392916f2de79f0812ae846fe5583e2569609b646846ce2569829cff7f2587e9706da9229f10385716c33963cc67102faec4af4e0b15334f102165a964317123f9d85c496c9896dee269498c44a657e1b804f02c415c61554e81abf2d6b9abf253f357e51452035c507f8ec7918c50fa5290f86904f19b538ee5ef3f91fc69a2f29742ea410df9cae5e5efb0b39a8eca9f7e8efc259314f14f49dc37cbdf8ed9f2a723a9cbca5f12690423e47d5f2f7f1766cb9f3c5305e5af9434ce91bf14b20c5c47de83a334a0fca580ed641914c0ffd71268d6081268bfbc0412ff07fcdfd26a>","length":56268},"logo":[["#938470","47.99 84.573 m\n46.605 85.68 47.475 89.24 50.007 90.506 c\n52.565 88.449 53.237 86.472 52.024 84.573 c\n53.172 83.149 54.24 74.684 53.488 72.943 c\n53.488 71.361 l\n51.167 70.253 48.847 70.253 46.526 71.361 c\n46.526 72.943 l\n45.774 74.684 46.842 83.149 47.99 84.573 c\nh\n44.271 79.509 m\n44.271 79.005 44.075 78.547 43.754 78.207 c\n44.406 75.954 44.855 73.698 45.102 71.44 c\n43.066 72.02 41.246 72.02 39.643 71.44 c\n39.643 73.285 40.091 75.542 40.986 78.212 c\n40.668 78.551 40.474 79.008 40.474 79.509 c\n40.474 80.558 41.324 81.408 42.372 81.408 c\n43.421 81.408 44.271 80.558 44.271 79.509 c\nh\n55.743 79.509 m\n55.743 79.005 55.939 78.547 56.26 78.207 c\n55.608 75.954 55.159 73.698 54.912 71.44 c\n56.948 72.02 58.768 72.02 60.371 71.44 c\n60.371 73.285 59.923 75.542 59.028 78.212 c\n59.346 78.551 59.54 79.008 59.54 79.509 c\n59.54 80.558 58.69 81.408 57.642 81.408 c\n56.593 81.408 55.743 80.558 55.743 79.509 c\nh\n37.63 73.323 m\n38.004 73.625 38.243 74.087 38.243 74.604 c\n38.243 75.513 37.506 76.25 36.597 76.25 c\n35.688 76.25 34.952 75.513 34.952 74.604 c\n34.952 74.09 35.187 73.631 35.557 73.33 c\n34.121 66.258 l\n33.952 65.071 34.263 64.293 35.054 63.924 c\n34.944 62.353 35.255 61.168 35.987 60.367 c\n36.656 59.636 37.677 59.226 39.05 59.138 c\n39.482 57.239 40.827 56.263 43.085 56.21 c\n43.085 57.405 l\n41.898 58.006 41.173 59.343 40.909 61.416 c\n37.744 62.286 37.467 65.862 38.314 69.185 c\n37.63 73.323 l\nh\n62.384 73.323 m\n62.01 73.625 61.771 74.087 61.771 74.604 c\n61.771 75.513 62.508 76.25 63.417 76.25 c\n64.326 76.25 65.062 75.513 65.062 74.604 c\n65.062 74.09 64.827 73.631 64.457 73.33 c\n65.893 66.258 l\n66.062 65.071 65.751 64.293 64.96 63.924 c\n65.07 62.353 64.759 61.168 64.027 60.367 c\n63.358 59.636 62.337 59.226 60.964 59.138 c\n60.532 57.239 59.187 56.263 56.929 56.21 c\n56.929 57.405 l\n58.116 58.006 58.841 59.343 59.105 61.416 c\n62.27 62.286 62.547 65.862 61.7 69.185 c\n62.384 73.323 l\nh\n44.073 58.37 m\n44.073 31.171 l\n42.412 31.171 41.581 30.285 41.581 28.513 c\n41.581 25.87 l\n39.814 25.87 38.931 25.171 38.931 23.774 c\n38.931 21.44 l\n46.842 21.44 54.226 22.046 61.083 23.259 c\n61.083 23.774 l\n61.083 25.171 60.2 25.87 58.433 25.87 c\n58.433 28.513 l\n58.433 30.253 57.879 31.171 55.941 31.171 c\n55.941 58.37 l\n57.006 58.803 57.692 60.163 57.998 62.452 c\n60.213 62.959 61.109 64.926 60.687 68.354 c\n60.651 68.919 60.487 69.379 60.196 69.735 c\n59.217 70.933 56.796 70.953 52.934 69.794 c\n50.983 69.135 49.031 69.135 47.08 69.794 c\n43.218 70.953 40.797 70.933 39.818 69.735 c\n39.527 69.379 39.363 68.919 39.327 68.354 c\n38.905 64.926 39.801 62.959 42.016 62.452 c\n42.322 60.163 43.008 58.803 44.073 58.37 c\nh\n"],["#033F56","51.328 98.679 m\n51.328 98.218 51.092 97.812 50.735 97.576 c\n50.735 89.873 l\n49.279 89.873 l\n49.279 92.927 l\n34.975 91.155 l\n40.751 93.521 l\n33.789 94.422 l\n40.672 94.731 l\n34.896 97.587 l\n49.279 96.336 l\n49.279 97.576 l\n48.922 97.812 48.686 98.218 48.686 98.679 c\n48.686 99.408 49.277 100.0 50.007 100.0 c\n50.737 100.0 51.328 99.408 51.328 98.679 c\nh\n"],["#67713C","28.804 14.952 m\n31.494 19.699 l\n62.903 19.699 71.605 25.712 68.717 29.589 c\n73.187 28.679 75.64 26.899 75.64 23.671 c\n75.64 17.089 57.642 14.952 28.804 14.952 c\nh\n19.548 7.516 m\n22.238 12.5 l\n58.71 12.5 79.121 15.269 78.211 23.497 c\n81.719 21.914 83.472 19.752 83.472 17.009 c\n83.472 9.77 61.083 7.516 19.548 7.516 c\nh\n10.45 -0.0 m\n13.179 5.032 l\n62.665 5.032 85.988 7.397 85.988 16.377 c\n88.372 15.026 89.564 12.819 89.564 9.755 c\n89.564 1.464 74.651 -0.0 10.45 -0.0 c\nh\n"]]};

/* Exportação A4 vetorial local. Texto selecionável e DM Sans incorporada. */
function bDocument(b){
 const W=595.28,H=841.89,L=39,R=W-L,M=R-L;
 const ink='#053e54',olive='#596631',warm='#a44b32',cool='#2e729b',grey='#506971',line='#d6dfdb',white='#ffffff',sand='#f4f3ed',light='#e8eddc',pale='#f1f5f4';
 const F=[bTypeface.regular,bTypeface.bold],pages=[],q=x=>String(+x.toFixed(3)),rgb=h=>[1,3,5].map(i=>q(parseInt(h.slice(i,i+2),16)/255)).join(' ');
 // WinAnsi, incluindo os sinais e diacríticos usados nos dois idiomas.
 const winMap={128:8364,130:8218,131:402,132:8222,133:8230,134:8224,135:8225,136:710,137:8240,138:352,139:8249,140:338,142:381,145:8216,146:8217,147:8220,148:8221,149:8226,150:8211,151:8212,152:732,153:8482,154:353,155:8250,156:339,158:382,159:376};
 const win=new Map(Object.entries(winMap).map(([v,c])=>[c,+v]));
 const bytes=s=>Array.from(String(s).replace(/[\u00A0\u202F]/g,' ').replace(/−/g,'-').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/↗/g,'').replace(/→/g,'-'),x=>{
  const c=x.codePointAt(0);return win.get(c)??(c>=32&&c<=255?c:63)
 });
 const hex=s=>bytes(s).map(c=>c.toString(16).padStart(2,'0')).join('');
 const measure=(s,size,bold)=>bytes(s).reduce((a,c)=>a+F[+bold].width[c],0)*size/1000;
 let str='';
 const out=s=>{str+=s+'\n'};
 const rawText=(x,y,s,size=10,bold=false,col=ink,align='left',max=M)=>{
  const w=measure(s,size,bold);if(w>max)size=size*max/w;
  const u=x-(align==='right'?measure(s,size,bold):align==='center'?measure(s,size,bold)/2:0);
  out(`BT /F${bold?2:1} ${q(size)} Tf ${rgb(col)} rg ${q(u)} ${q(H-y)} Td <${hex(s)}> Tj ET`);
 };
 const para=(x,y,txt,width,size=10,leading=13,bold=false,col=ink,limit=99)=>{
  const split=z=>{
   let rows=[],buf='';for(const word of String(txt).split(/\s+/)){
    if(buf&&measure(buf+' '+word,z,bold)>width){rows.push(buf);buf=''}buf+=(buf?' ':'')+word;
   }if(buf)rows.push(buf);return rows;
  };
  let lines=split(size);while(lines.length>limit&&size>7){size-=.2;lines=split(size)}
  lines.forEach((s,j)=>rawText(x,y+j*leading,s,size,bold,col,'left',width));return lines.length*leading;
 };
 const rect=(x,y,w,h,c)=>out(`${rgb(c)} rg ${q(x)} ${q(H-y-h)} ${q(w)} ${q(h)} re f`);
 const ln=(x,y,x2,y2,c=line,w=.66,dashed=false)=>out(`${rgb(c)} RG ${q(w)} w ${dashed?'[3 2] 0':'[] 0'} d ${q(x)} ${q(H-y)} m ${q(x2)} ${q(H-y2)} l S`);
 const spot=(x,y,r,c)=>{
  const k=.552285*r,a=H-y;
  out(`${rgb(c)} rg ${q(x+r)} ${q(a)} m ${q(x+r)} ${q(a+k)} ${q(x+k)} ${q(a+r)} ${q(x)} ${q(a+r)} c ${q(x-k)} ${q(a+r)} ${q(x-r)} ${q(a+k)} ${q(x-r)} ${q(a)} c ${q(x-r)} ${q(a-k)} ${q(x-k)} ${q(a-r)} ${q(x)} ${q(a-r)} c ${q(x+k)} ${q(a-r)} ${q(x+r)} ${q(a-k)} ${q(x+r)} ${q(a)} c f`);
 };
 const tx=rawText;
 const tag=(x,y,t,c=olive,max=M)=>tx(x,y,t.toLocaleUpperCase(locale()),8.3,true,c,'left',max);
 const deg=t('Temperatura','Temperature');
 const header=(n,section)=>{
  str='';out('1 J 1 j');
  out(`q .44 0 0 .44 34 ${q(H-65)} cm`);for(const [fill,path] of bTypeface.logo)out(rgb(fill)+' rg\n'+path+'f*');out('Q');
  tx(82,40,'Meteo',15.8);tx(132,40,'Beira Douro',15.8,true);
  tx(82,53,'Estação Meteorológica de Ranhados',8.4,false,ink);
  tx(R,36,demo?t('DEMONSTRAÇÃO  /  DADOS SIMULADOS','DEMO  /  SIMULATED DATA'):t('BOLETIM CLIMATOLÓGICO','CLIMATE REPORT'),8.3,true,demo?warm:olive,'right');
  tx(R,52,bLabel(b.r),10.4,true,ink,'right');ln(L,72,R,72,ink,.9);
  tag(L,95,section);
  ln(L,789,R,789,ink,.8);tx(L,808,'Meteo Beira Douro   /   Ranhados, Mêda   /   755 m',8.1,false,grey);
  tx(R,808,(demo?t('Dados simulados','Simulated data'):t('Estação independente','Independent station'))+'     ·     0'+n+' / 03',8.1,true,ink,'right');
 };
 function tableRow(y,cells,widths,options={}){
  const {h=18,head=false,fill='',sz=8.8,bold=-1,ind=7,border=true,compact=false}=options;
  if(head||fill)rect(L,y,M,h,head?ink:fill);
  let x=L;cells.forEach((c,j)=>{
   const w=widths[j],a=j?'right':'left',v=j?x+w-ind:x+ind;
   tx(v,y+h*.5+sz*.34,c,sz,head||j===bold||compact&&j===0,head?white:j===bold?ink:j===0?ink:grey,a,w-2*ind);x+=w;
  });if(border&&!head)ln(L,y+h,R,y+h,line,.36);
 }
 function graph(){
  const rows=b.steps,n=rows.length,base=L+29,last=R-5,dx=(last-base)/n;
  const X=j=>base+dx*(j+.5);
  const defs=[['tmax',warm,b.isYear?t('Média das máximas','Mean high'):TMAX()],['tmean',ink,t('Média','Mean')],['tmin',cool,b.isYear?t('Média das mínimas','Mean low'):TMIN()],['normal',olive,t('Normal da média','Normal mean')]];
  let left=L;defs.forEach(([k,c,name])=>{ln(left,352,left+14,352,c,1.8,k==='normal');tx(left+20,355,name,8.5,true,c);left+=measure(name,8.5,true)+40});
  const tv=defs.flatMap(z=>bNum(rows,z[0])),pv=bNum(rows,'rain_mm');
  function lane(top,bot,values,isP){
   const lo=isP?0:Math.min(...values),hi=Math.max(...values);
   if(!values.length){rect(base,top,last-base,bot-top,pale);tx((base+last)/2,(top+bot)/2,t('Sem medições','No readings'),10,true,grey,'center');return}
   const ticks=isP?2:4;let unit=1;
   for(const z of [.5,1,2,2.5,3,4,5,6,8,10,12,15,20,25,30,40,50,75,100,150,200,300,500,1000,2000,5000]){unit=z;if(Math.floor(lo/z)*z+ticks*z>=hi)break}
   const min=Math.floor(lo/unit)*unit,max=min+ticks*unit;
   const Y=v=>bot-(v-min)/(max-min)*(bot-top);
   for(let j=0;j<=ticks;j++){
    const v=min+j*unit,y=Y(v);ln(base,y,last,y,v===0?'#99aaa8':line,.52);
    tx(base-6,y+2.7,f(v,Number.isInteger(v)?0:1),8.2,false,grey,'right',24);
   }
   if(isP){
    rows.forEach((r,j)=>{
     if(!valid(r.rain_mm)){ln(X(j)-1.4,bot+1,X(j)+1.4,bot-2,warm,1);return}
     if(b.isYear)tx(X(j),Y(r.rain_mm)-4,f(r.rain_mm)+(r.rainPartial?'*':''),7.8,true,r.rainPartial?olive:ink,'center',dx-4);
     if(r.rain_mm<=0)return;
     const bw=Math.min(21,dx*.68);rect(X(j)-bw/2,Math.min(bot-.45,Y(r.rain_mm)),bw,Math.max(.45,bot-Y(r.rain_mm)),r.rainPartial?olive:ink);
    });
   }else defs.forEach(([k,c])=>{
    let prev=null;rows.forEach((r,j)=>{
     if(!valid(r[k])){prev=null;return}
     const x=X(j),y=Y(+r[k]);
     if(prev!==null)ln(prev.x,prev.y,x,y,c,k==='tmean'?1.9:1.15,k==='normal');
     if(k!=='normal'&&n<40)spot(x,y,k==='tmean'?1.65:1.22,c);
     prev={x,y};
    });
   });
  }
  lane(372,476,tv,false);
  tx(L,498,t('Precipitação','Precipitation')+'  /  mm',9,true,ink);
  lane(b.isYear?514:509,562,pv,true);
  for(let j=0;j<n;j++){
   if(!b.isYear&&j!==0&&j!==n-1&&((j+1)%(n>40?10:5)!==0||j>n-(n>40?8:3)))continue;
   tx(X(j),577,b.isYear?bCap(rows[j].name)+(rows[j].rainPartial?'*':''):b.isMonth?String(j+1):bDate(rows[j].date),7.8,false,grey,'center',33)
  }
  tx(L,594,b.isYear&&b.rain.partial?t('* Valores parciais. A verde, os meses com dias sem medição de chuva.','* Partial values. Months with missing rainfall data are shown in green.'):b.isYear?t('Médias mensais das temperaturas e totais mensais de chuva.','Monthly mean temperatures and rainfall totals.'):t('Extremos e média de cada dia. A linha tracejada é a normal da média mensal.','Daily extremes and mean. The dashed line is the monthly normal mean.'),8.3,false,grey,'left',M);
 }
 const edition=t('Boletim climatológico','Climate report')+'   /   '+editionName(b.r.kind);
 header(1,edition);
 tx(L,133,b.title,32,true,ink,'left',359);tx(R,130,b.coverage,10.5,true,grey,'right');
 rect(L,149,M,70,ink);
 out(`q ${q(L)} ${q(H-219)} ${q(M)} 70 re W n ${rgb('#92a56a')} RG 1.15 w [] 0 d`);
 for(let i=0;i<5;i++){
  const y=H-215-i*8;
  out(`${q(R-129+i*8)} ${q(y-14)} m ${q(R-121+i*8)} ${q(y)} l ${q(R-49+i*9)} ${q(y)} ${q(R-20+i*7)} ${q(H-183)} ${q(R-61)} ${q(H-139)} c S`)
 }
 out('Q');
 const headingsTop=b.headline.split(' · ');
 if(headingsTop.length===2){
  tx(L+15,179,headingsTop[0],19.5,true,white,'left',390);
  tx(L+15,202,headingsTop[1],16.1,true,'#dfe8bb','left',360);
 }else para(L+15,measure(b.headline,18.3,true)>368?179:190,b.headline,368,18.3,21,true,white,2);
 b.stats.forEach((z,i)=>{
  const g=M/4,x=L+g*i+(i?10:0);
  if(i)ln(x-10,237,x-10,286);
  tx(x,244,z.name,9,true,grey,'left',g-13);
  tx(x,267,z.v,17.4,true,ink,'left',g-13);
  tx(x,282,z.note,8.5,false,olive,'left',g-13);
 });
 ln(L,301,R,301);
 tx(L,328,(b.isYear?t('Evolução mensal','Month by month'):t('Evolução diária','Day by day'))+'   /   °C',15.4,true);
 tx(R,327,cSpan(b.r.start,b.r.end),9,true,grey,'right');graph();
 ln(L,607,R,607);
 b.items.forEach((item,i)=>{
  const y=626+i*43;tx(L,y,'0'+(i+1),9,true,olive);tx(L+23,y,item.name,10.3,true);
  para(L+23,y+13,item.body,M-23,9.3,11.3,false,grey,2);
 });
 if(b.quality)para(L,756,b.quality,M,8.6,10.4,true,warm,3);
 else tx(L,766,b.isMonth?t('Dias secos com precipitação inferior a 1 mm. Todos os dias do mês têm registo.','Dry days receive less than 1 mm. All days of this month are present.'):t('Período com todos os dias registados. As quantidades de chuva são acumuladas.','All days have data. Rainfall values are totals.'),8.6,false,olive,'left',M);
 pages.push(str);

 header(2,t('Referência   /   1991–2020','Baseline   /   1991–2020'));
 tx(L,127,t('Lugar na série local','In the local record'),24,true);
 tx(R,126,b.title,10,true,olive,'right',189);
 const points=bDiagram(b).sort((a,b)=>a.sel-b.sel);
 const mapOk=points.length>=3&&points.some(z=>z.sel);
 rect(L,144,M,139,pale);
 if(mapOk){
  const x=L+37,y=166,w=171,h=91;
  rect(x,y,w,h,white);rect(x,y,w/2,h/2,'#f8f3ec');rect(x+w/2,y+h/2,w/2,h/2,'#e5eff2');
  ln(x,y+h/2,x+w,y+h/2,'#94aaa6');ln(x+w/2,y,x+w/2,y+h,'#94aaa6');
  tx(x+w/2,159,t('Mais quente','Warmer'),8.1,true,grey,'center');tx(x+w/2,271,t('Mais frio','Cooler'),8.1,true,grey,'center');
  tx(x-5,y+h/2+3,t('Seco','Drier'),7.6,true,grey,'right');tx(x+w+5,y+h/2+3,t('Chuva','Wetter'),7.6,true,grey);
  points.forEach(z=>{spot(x+w*z.u,y+h*z.v,z.sel?5.8:3.9,white);spot(x+w*z.u,y+h*z.v,z.sel?4.4:2.8,z.sel?olive:ink)});
 }else{
  tag(L+15,171,t('Cobertura da série','Record coverage'));para(L+15,197,b.quality||t('O diagrama exige três períodos com temperatura e chuva válidas, incluindo a edição em análise.','The chart requires three valid periods for temperature and rain, including this issue.'),211,10,14,false,grey,5);
 }
 const ux=L+257;
 for(const i of [0,1]){
  const y=163+47*i;
  tx(ux,y,i?RAIN():deg,9.3,true,grey);
  tx(ux,y+16,b.positions[i],12.2,true,ink,'left',244);
  if(b.contrasts[i])tx(ux,y+28,b.contrasts[i],8.3,false,olive,'left',244);
 }
 para(ux,257,b.rain.partial?t('A chuva medida é um mínimo. Só entram na classificação os períodos completos.','Measured rain is a lower bound. Only complete periods are ranked.'):mapOk?t('A verde, esta edição. O centro assinala 0 °C de desvio e 100% da chuva normal.','Green marks this edition. The centre is zero thermal departure and 100% of normal rain.'):t('A classificação só é atribuída a partir de três períodos válidos.','Rankings require at least three valid periods.'),238,8.5,10.8,false,grey,2);
 tx(L,303,b.scope,8.7,false,grey,'left',M);
 tx(L,331,t('Indicadores climáticos','Climate indicators'),15,true);
 const col=[196,74,76,61,75,M-482];
 tableRow(345,[t('Indicador','Measure'),t('Observado','Observed'),'1991–2020',t('Desvio','Departure'),t('Média local','Local mean'),t('Anos','Years')],col,{head:true,h:20,sz:8.4,ind:5});
 b.metrics.forEach((v,i)=>tableRow(365+i*16.1,[v.name+'  /  '+v.unit,v.obs,v.normal,v.delta,v.prior,String(v.n)],col,{sz:8.55,h:16.1,bold:1,ind:5,fill:i%2===0?pale:''}));
 const after=365+b.metrics.length*16.1;
 tag(L,after+19,t('Como ler a tabela','Reading the table'));
 para(L,after+35,b.method+' '+t('«Anos» indica a amostra da média local. Um traço assinala dados em falta ou sem validação.','“Years” gives the local sample size. A dash indicates missing or unvalidated data.'),M,8.7,11.9,false,grey,4);
 pages.push(str);
 header(3,t('Arquivo   /   Observações','Archive   /   Observations'));
 tx(L,126,t('Extremos e sequências','Extremes and runs'),23,true);
 tx(R,125,b.title,10,true,olive,'right',181);
 for(const [i,z] of b.extremes.entries()){
  const x=L+(i%2)*(M/2+6),y=144+Math.floor(i/2)*28;
  if(i<2)ln(x,y,x+M/2-6,y,ink,.88);
  tx(x,y+12,z.name,9.2,true,ink,'left',143);
  tx(x+M/2-9,y+13,z.v,11.3,true,olive,'right',85);
  tx(x,y+23,z.when,8.2,false,grey);ln(x,y+28,x+M/2-6,y+28);
 }
 tx(L,300,t('Dia seco < 1 mm. Intervalos limitados à edição. Indica-se a primeira ocorrência em caso de empate.','Dry day < 1 mm. Runs are confined to this edition. Only the first occurrence of a tie is shown.'),8.35,false,grey,'left',M);
 tx(L,325,b.isMonth?t('Diário da estação','Daily observations'):t('O período mês a mês','Monthly observations'),15.2,true);
 const tbl=b.isMonth?b.rows:b.months,hi=b.isMonth?t('Máx.','High'):t('Méd. máx.','Mean high'),lo=b.isMonth?t('Mín.','Low'):t('Méd. mín.','Mean low');
 const headings=[b.isMonth?t('Dia','Day'):t('Mês','Month'),lo+' °C',t('Média °C','Mean °C'),hi+' °C',t('Chuva mm','Rain mm'),t('Rajada km/h','Gust km/h'),t('Sol h','Sun h'),b.isMonth?'UV':t('Dias ≥ 1 mm','Wet days')];
 const cw=[59,68,66,68,65,75,52,M-453];
 tableRow(337,headings,cw,{head:true,h:18,sz:8.1,ind:4});
 const step=b.isMonth?12.4:17.3;
 tbl.forEach((v,i)=>{
  const d=b.isMonth?v.date.slice(-2):bCap(v.name)+(v.partial?'*':'');
  tableRow(355+i*step,[d,f(v.tmin),f(v.tmean),f(v.tmax),bStar(v.rain_mm,v.rainPartial),f(v.wind_gust_max),bStar(v.sunshine_hours,v.partial),b.isMonth?f(v.uv_max_day):bStar(v.rainDays,v.rainPartial,0)],cw,{sz:b.isMonth?8.2:8.8,bold:2,h:step,fill:b.isMonth&&!v.logged?'#fcece5':i%2===0?pale:'',ind:5,border:!b.isMonth});
 });
 let top=355+tbl.length*step;
 if(!b.isMonth){
  para(L,top+15,b.partial?t('* Mês com falhas. Os valores com asterisco são parciais. Máximas e mínimas são médias dos dias observados.','* Incomplete month. Starred values are partial. Highs and lows are means of the days observed.'):t('Máximas e mínimas são médias mensais. A rajada é o maior valor registado no mês.','Highs and lows are monthly means. Gust is the highest logged value for the month.'),M,8.3,11,false,grey,2);
  top+=43;
  tx(L,top,t('Episódios de calor e frio','Heat and cold episodes'),14.5,true);
  top+=11;
  const nW=Math.min(b.waves.length,Math.floor((729-top)/17)-1);
  if(nW>0){
   const cw2=[126,172,78,M-376];
   tableRow(top,[t('Episódio','Episode'),t('Período completo','Full dates'),t('Dias','Days'),t('Desvio médio','Mean departure')],cw2,{head:true,h:17});top+=17;
   b.waves.slice(0,nW).forEach((z,i)=>{
    tableRow(top,[z.k==='heatwaves'?t('Onda de calor','Heatwave'):t('Onda de frio','Cold spell'),cSpan(z.start,z.end),String(z.days),diff(z.mean_departure_c,'°C',2)],cw2,{h:17,fill:i%2?'':pale});top+=17;
   });
   tx(L,top+14,t('Episódios apresentados','Episodes shown')+'  '+nW+' / '+b.waves.length+'   ·   '+t('Por duração dentro do período, com as datas integrais.','Ordered by duration within this issue, full dates shown.'),8.1,false,grey);
  }else tx(L,top+15,t('Sem episódios confirmados no arquivo consultado.','No confirmed episodes in the available archive.'),9.2,false,grey);
 }else{
  tx(L,top+13,b.segs.map(s=>s.name+'   '+val(s.t,'°C')+'  /  '+val(s.r,'mm')+(s.rainPartial?'*':'')).join('       ·       '),8.1,true,olive,'left',M);
 }
 if(b.matches.length){
  const events=b.matches.slice(0,3).map(e=>e.name).join(' · ')+(b.matches.length>3?' +'+(b.matches.length-3):'');
  tx(L,765,t('Coincidência de datas, sem atribuição de causa','Date overlap only, no causal attribution')+'   /   '+events,8.3,true,olive,'left',M);
 }
 tx(L,b.matches.length?778:771,demo?t('Exemplo fictício para testar o site. Não representa o clima observado em Ranhados.','Fictitious test example. It does not represent actual observations at Ranhados.'):t('Fonte  /  Estação Meteorológica de Ranhados, Cumulus MX e normal de referência configurada.','Source  /  Ranhados Weather Station, Cumulus MX and configured baseline.'),8.4,true,demo?warm:grey,'left',M);
 pages.push(str);
 // Todos os objetos são ASCII. Os offsets são os mesmos em bytes e em JavaScript.
 const objs=[null,'<< /Type /Catalog /Pages 2 0 R /Lang ('+(lang==='pt'?'pt-PT':'en-GB')+') >>',''];
 const put=s=>objs.push(s)-1,stream=(s,extra='')=>'<< /Length '+s.length+' '+extra+' >>\nstream\n'+s+'\nendstream';
 const cmap=['/CIDInit /ProcSet findresource begin','12 dict begin','begincmap','/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def','/CMapName /Local-UCS def','/CMapType 2 def','1 begincodespacerange','<00> <ff>','endcodespacerange'];
 for(let a=32;a<256;a+=90){
  const len=Math.min(90,256-a);cmap.push(len+' beginbfchar');
  for(let i=a;i<a+len;i++)cmap.push('<'+i.toString(16).padStart(2,'0')+'> <'+(winMap[i]||i).toString(16).padStart(4,'0')+'>');
  cmap.push('endbfchar');
 }
 cmap.push('endcmap CMapName currentdict /CMap defineresource pop end end');
 const map=put(stream(cmap.join('\n')));
 const fontIds=F.map((font,i)=>{
  const source=put(stream(font.data,'/Filter [/ASCIIHexDecode /FlateDecode] /Length1 '+font.length));
  const desc=put(`<< /Type /FontDescriptor /FontName /${font.name} /Flags 32 /FontBBox [${font.box.join(' ')}] /ItalicAngle 0 /Ascent ${font.ascent} /Descent ${font.descent} /CapHeight ${font.caps} /StemV ${i?126:82} /FontFile2 ${source} 0 R >>`);
  return put(`<< /Type /Font /Subtype /TrueType /BaseFont /${font.name} /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 255 /Widths [${font.width.slice(32).join(' ')}] /FontDescriptor ${desc} 0 R /ToUnicode ${map} 0 R >>`);
 });
 const kids=pages.map(s=>{const data=put(stream(s));return put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${fontIds[0]} 0 R /F2 ${fontIds[1]} 0 R >> >> /Contents ${data} 0 R >>`)+' 0 R'});
 objs[2]='<< /Type /Pages /Count '+pages.length+' /Kids ['+kids.join(' ')+'] >>';
 const info=put('<< /Title <'+hex((demo?'Demo - ':'')+edition+' - '+b.title)+'> /Author (Meteo Beira Douro) /Creator (Meteo Beira Douro 4.3.1) >>');
 let pdf='%PDF-1.4\n%MBD\n',entries=['0000000000 65535 f '];
 for(let i=1;i<objs.length;i++){entries.push(String(pdf.length).padStart(10,'0')+' 00000 n ');pdf+=i+' 0 obj\n'+objs[i]+'\nendobj\n'}
 const start=pdf.length;pdf+='xref\n0 '+entries.length+'\n'+entries.join('\n')+'\ntrailer\n<< /Size '+objs.length+' /Root 1 0 R /Info '+info+' 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
 if(/[^\x00-\x7F]/.test(pdf))throw new Error('PDF encoding');
 return pdf;
}


/* Os filtros de ano e mês referem-se ao início do episódio. As lacunas interrompem as sequências. */
function recordOptions(){
 const daily=(id,key,pt,en,unit='°C',asc=false,dec=1)=>({id,key,label:t(pt,en),unit,asc,dec});
 const streak=(id,key,op,v,pt,en)=>({id,key,op,v,label:t(pt,en),dec:0,unit:t('dias','days')});
 const period=(id,key,pt,en,u='°C',asc=false)=>daily(id,key,pt,en,u,asc,u===t('dias','days')?0:u==='°C'?2:1);
 const days=t('dias','days');
 return {
 temp:[TEMP(),[
 daily('highest','tmax','Máxima mais alta','Highest high'),daily('lowest','tmin','Mínima mais baixa','Lowest low','°C',true),
 daily('lowmax','tmax','Máxima mais baixa','Lowest high','°C',true),daily('highmin','tmin','Mínima mais alta','Highest low'),
 daily('hotmean','tmean','Média diária mais alta','Highest daily mean','°C',false,2),daily('coldmean','tmean','Média diária mais baixa','Lowest daily mean','°C',true,2),
 daily('wide','range','Maior amplitude térmica','Widest daily range'),daily('narrow','range','Menor amplitude térmica','Smallest daily range','°C',true)]],
 rain:[RAIN(),[1,2,3,5,7,10,15,30].map(n=>({...daily('rain'+n,'rain_mm',n===1?'Maior chuva num dia':'Mais chuva em '+n+' dias',n===1?'Wettest day':'Wettest '+n+'-day period','mm'),window:n}))],
 runs:[t('Sequências','Streaks'),[
 streak('dry','rain_mm','<',1,'Dias secos · chuva < 1 mm','Dry days · rain < 1 mm'),streak('zero','rain_mm','=',0,'Sem chuva · 0 mm','Rainless days · 0 mm'),streak('wet','rain_mm','≥',1,'Dias de chuva ≥ 1 mm','Wet days ≥ 1 mm'),streak('heavy','rain_mm','>',10,'Chuva > 10 mm','Rain > 10 mm'),
 streak('frost','tmin','<',0,'Geada · mínima < 0 °C','Frost · low < 0 °C'),streak('ice','tmax','<',0,'Máxima < 0 °C','High < 0 °C'),streak('cold','tmax','<',10,'Máxima < 10 °C','High < 10 °C'),streak('tropical','tmin','≥',20,'Noites tropicais ≥ 20 °C','Tropical nights ≥ 20 °C'),
 ...[25,30,35,40].map(n=>streak('heat'+n,'tmax',n===35?'>':'≥',n,'Máxima '+(n===35?'> ':'≥ ')+n+' °C','High '+(n===35?'> ':'≥ ')+n+' °C')),
 streak('gust','wind_gust_max','≥',50,'Rajada ≥ 50 km/h','Gust ≥ 50 km/h'),streak('sun','sunshine_hours','≥',10,'Pelo menos 10 h de sol','At least 10 h of sunshine')]],
 waves:[t('Ondas','Waves'),cWaveTypes().map(([id,label])=>({id,label,dec:0,unit:days}))],
 other:[t('Vento, sol e outros','Wind, sun & more'),[
 daily('gust','wind_gust_max','Rajada mais forte','Peak gust','km/h'),daily('avg','wind_avg_max','Maior velocidade média registada','Highest logged mean speed','km/h'),daily('distance','wind_run','Maior percurso do vento','Longest wind run','km'),
 daily('maxpress','press_max','Pressão mais alta','Highest pressure','hPa'),daily('minpress','press_min','Pressão mais baixa','Lowest pressure','hPa',true),daily('humid','hum_max','Humidade mais alta','Highest humidity','%',false,0),daily('arid','hum_min','Humidade mais baixa','Lowest humidity','%',true,0),
 daily('solar','solar_max_day','Maior radiação solar','Peak solar radiation','W/m²',false,0),daily('uv','uv_max_day','Índice UV mais alto','Highest UV index',''),daily('sunhours','sunshine_hours','Maior duração de sol','Most sunshine','h'),
 daily('et','et_mm','Maior evapotranspiração','Highest evapotranspiration','mm',false,2),daily('heatdd','heating_degree_days','Mais graus-dia de aquecimento','Most heating degree days','°C·d'),daily('cooldd','cooling_degree_days','Mais graus-dia de arrefecimento','Most cooling degree days','°C·d'),daily('chill','chill_hours_daily','Mais horas de frio','Most chill hours','h')]],
 periods:[t('Meses, estações e anos','Months, seasons & years'),[
 period('warm','tmean_c','Mais quente','Warmest'),period('cool','tmean_c','Mais frio','Coldest','°C',true),period('wet','precip_mm','Mais chuvoso','Wettest','mm'),period('dry','precip_mm','Mais seco','Driest','mm',true),period('lowmax','tmax_mean_c','Menor média das máximas','Lowest mean high','°C',true),period('highmin','tmin_mean_c','Maior média das mínimas','Highest mean low'),
 period('highmax','tmax_mean_c','Maior média das máximas','Highest mean high'),period('lowmin','tmin_mean_c','Menor média das mínimas','Lowest mean low','°C',true),
 period('rainy','rain_days','Mais dias de chuva','Most wet days',days),period('icy','frost_days','Mais dias com geada','Most frost days',days),period('tropical','tropical_nights','Mais noites tropicais','Most tropical nights',days),period('hot','tmax_gt_35','Mais dias acima de 35 °C','Most days above 35 °C',days),period('sun','sunshine_hours','Mais horas de sol','Most sunshine','h')]]
 };
}
function recordList(all,g,m,b={}){
 const read=r=>m.key==='range'?(valid(r.tmax)&&valid(r.tmin)?+r.tmax-r.tmin:null):num(r[m.key]);
 const row=(start,end,value,r)=>({start,end,v:+value.toFixed(m.dec),r});
 if(g==='waves')return (b.waves?.[m.id]||[]).filter(r=>r.days>0&&isISO(r.start)&&isISO(r.end)).map(r=>row(r.start,r.end,+r.days,r));
 if(g==='periods')return (b.periods||[]).filter(r=>r.calendar_period_complete&&cEligible(r,m.key)&&isISO(r.start)&&isISO(r.end)).map(r=>row(r.start,r.end,+r.observed[m.key],r));
 const result=[];
 if(g==='runs'){
   let start=null,last=null;
   const flush=()=>{if(start)result.push(row(start.date,last.date,days(start.date,last.date),start));start=last=null};
   for(const r of all){
     if(last&&days(last.date,r.date)!==2)flush();
     const v=read(r);
     if(!valid(v)||!(m.op==='<'?v<m.v:m.op==='>'?v>m.v:m.op==='≥'?v>=m.v:v===m.v)){flush();continue}
     if(!start)start=r;last=r;
   }
   flush();return result;
 }
 if(g==='rain'&&m.window>1){
   let total=0,q=[];
   for(const r of all){
    const v=read(r);
    if(v===null||q.length&&days(q.at(-1).date,r.date)!==2){q=[];total=0}
    if(v===null)continue;
    q.push(r);total+=v;
    if(q.length>m.window)total-=read(q.shift());
    if(q.length===m.window&&total>.00001)result.push(row(q[0].date,r.date,total,r));
   }return result;
 }
 for(const r of all){
   const v=read(r);if(v!==null&&(g!=='rain'||v>0))result.push(row(r.date,r.date,v,r));
 }
 return result;
}
const recordSort=(rows,m)=>rows.sort((a,b)=>(a.v-b.v)*(m.asc?1:-1)||a.start.localeCompare(b.start));
function recordFacts(rows){
 let prev=null,rank=0;
 return rows.map((r,j)=>{if(prev!==r.v)rank=j+1;prev=r.v;return {...r,rank}});
}
const recordValue=(r,m)=>r?m.unit===t('dias','days')?cDuration(r.v):val(r.v,m.unit,m.dec):'—';
async function recordsView(){
 const groups=recordOptions(),g=choice(params.group,Object.keys(groups));
 const [title,list]=groups[g],m=list.find(x=>x.id===params.metric)||list[0],roll=g==='rain'&&m.window>1;
 const period=g==='periods',bucket=choice(params.bucket,['month','season','year']),season=choice(params.season,['all',...cSeasons().map(r=>r[0])]);
 const all=await daily(),yrs=yearsOf(all),last=all.at(-1)?.date;
 const b={};
 if(g==='waves')b.waves=await get(api('waves'));
 if(period)b.periods=bucket==='year'?(await get(api('annual')))?.years:bucket==='month'?(await get(api('monthly')))?.months:((await cData('seasonal'))?.seasons||[]).filter(r=>season==='all'||r.season_key===season);
 const top=head(label('records'),all.length?t('Série da estação · ','Station archive · ')+cSpan(all[0].date,last):'Ranhados',share())+
 contextMenu('records',Object.entries(groups).map(([k,[n]])=>[k,n]),g,label('records'),Object.entries(groups).map(([k,[n]])=>go('records',n,{group:k},k===g?'picked':'')).join(''));
 const ys=[['all',t('Todos os anos','All years')],...yrs.map(y=>[y,y])],ms=[['all',t('Todos os meses','All months')],...cMonths()];
 const canMonth=!period||bucket==='month';
 const y=period?'all':choice(params.year,ys.map(r=>r[0])),mo=canMonth?choice(params.month,ms.map(r=>r[0])):'all';
 const window=period?seg('bucket',[['month',t('Meses','Months')],['season',t('Estações','Seasons')],['year',t('Anos','Years')]],bucket,t('Período','Period')):select('year',t('Ano','Year'),ys,y);
 const seasonPick=period&&bucket==='season'?select('season',t('Estação','Season'),[['all',t('Todas','All')],...cSeasons()],season):'';
 const scope=r=>(y==='all'||r.start.startsWith(y+'-'))&&(mo==='all'||+r.start.slice(5,7)===+mo);
 const rowsOf=k=>recordSort(recordList(all,g,k,b).filter(scope),k);
 const ranked=recordFacts(rowsOf(m)),winner=ranked[0];
 const count=choice(params.count,['10','25','50']),ranks=ranked.slice(0,+count);
 const tools=`<div class="toolbar"><div class="tools">${window}${canMonth?select('month',t('Mês','Month'),ms,mo):seasonPick}</div>${select('metric',t('Recorde','Record'),list.map(x=>[x.id,x.label]),m.id)}</div>`;
 const when=r=>period?(bucket==='month'?labelPeriod(r.r.year,r.r.month):bucket==='year'?String(r.r.year):cSeason(r.r.season_key)+' '+r.r.season_year):cSpan(r.start,r.end);
 const pick=(k,compact=false)=>{
  const best=k===m?winner:rowsOf(k)[0];
  return `<button class="r-pick" data-choose="metric" value="${k.id}" aria-pressed="${m===k}"><span>${k.label}</span><strong>${recordValue(best,k)}</strong><small>${best?when(best):t('Sem registos','No records')}</small></button>`;
 };
 const fast={runs:['dry','wet','frost','heat30'],other:['gust','maxpress','uv','sunhours'],rain:['rain1','rain3','rain7','rain30']}[g];
 const first=fast?fast.map(id=>list.find(d=>d.id===id)):list.slice(0,4);
 const shortcuts=`<div class="clues r-keys">${first.map(k=>pick(k)).join('')}</div>`;
 const more=list.filter(k=>!first.includes(k));
 const appendix=more.length?details(t('Todos os recordes de ','All records · ')+title.toLowerCase(),`<div class="clues r-keys">${more.map(k=>pick(k)).join('')}</div>`):'';
 const intro=top+tools+shortcuts;
 const note=g==='waves'||g==='runs'||roll?t('Os filtros usam a data de início. Um dia em falta interrompe a sequência.','Filters use the start date. Missing days break a run.')+(roll?t(' Os intervalos podem sobrepor-se.',' Windows may overlap.'):''):period?t('Só períodos fechados com cobertura válida.','Only closed periods with valid coverage.'):t('Valores iguais partilham a posição.','Equal values share the same rank.');
 if(!winner)return [intro+empty(t('Sem registos para esta escolha.','No records for this selection.'))+appendix+cFoot()];
 function target(r){
   if(g==='waves')return ['climate',{section:'waves',kind:m.id,event:r.start}];
   if(period||roll||g==='runs')return ['explore',{period:'custom',from:r.start,to:r.end,metric:period?({precip_mm:'rain_mm',tmax_mean_c:'tmax',tmin_mean_c:'tmin',rain_days:'rain_mm',frost_days:'tmin',tropical_nights:'tmin',tmax_gt_35:'tmax',sunshine_hours:'sunshine_hours'})[m.key]||'tmean':m.key}];
   if(['tmax','tmin','rain_mm','sunshine_hours','wind_gust_max'].includes(m.key))return ['year',{day:r.start,field:m.key,year:r.start.slice(0,4)}];
   return ['explore',{period:'custom',from:shift(r.start,-5),to:shift(r.start,5),metric:m.key==='range'?'tmax':m.key,compare:m.key==='range'?'tmin':'',i:Date.parse(r.start+'T12:00Z')}];
 }
 const tied=ranked.filter(r=>r.rank===1).length;
 const age=last?days(winner.end,last)-1:0;
 const globalScope=y==='all'&&mo==='all'&&!(period&&bucket==='season'&&season!=='all');
 const standing=globalScope&&age>0?t('Há ','For ')+cDuration(age)+t(' sem ser ultrapassado',' unbeaten'):['runs','waves'].includes(g)&&winner.end===last?t('Até ao último dia fechado','Through the last closed day'):'';
 const live=g==='runs'&&globalScope?ranked.find(r=>r.end===last):null;
 const ongoing=live&&live!==winner?`<div class="toolbar"><span>${t('Até ','Through ')+date(last,true)} · <b>${cDuration(live.v)}</b> · ${live.v===winner.v?t('Recorde igualado','Record equalled'):cDuration(winner.v-live.v)+t(' para igualar o recorde',' to equal the record')}</span>${anchor(target(live)[0],t('Ver sequência','View run'),target(live)[1])}</div>`:'';
 const [page0,p0]=target(winner);
 const lead=`<div class="r-feature"><div><div class="over">${t('1.º lugar','First place')}${tied>1?' · '+tied+t(' ocorrências',' matches'):''}</div><h2>${m.label}</h2><p>${when(winner)}${standing?' · '+standing:''}</p></div><div><strong>${recordValue(winner,m)}</strong>${anchor(page0,winner.start===winner.end?t('Ver o dia','View day'):t('Ver período','View period'),p0)}</div></div>`;
 const min=Math.min(...ranks.map(r=>r.v),0),max=Math.max(...ranks.map(r=>r.v),0);
 const ranking=`<section class="panel padded"><div class="phead"><h2>${t('Classificação','Ranking')}</h2>${seg('count',['10','25','50'].map(v=>[v,'Top '+v]),count,t('Mostrar','Show'))}</div><p class="fine">${note}</p><div class="record-list">${ranks.map(r=>{
   const [key,p]=target(r);
   const detail=period&&r.r.missing_day_count>0?t('Cobertura ','Coverage ')+val(r.r.coverage_pct,'%'):g==='waves'?diff(r.r.mean_departure_c,'°C')+t(' em média',' on average'):g==='temp'?TMIN()+' '+val(r.r.tmin,'°C')+' · '+TMAX()+' '+val(r.r.tmax,'°C'):'';
   const z=max===min?0:100*(0-min)/(max-min),x=max===min?0:100*(r.v-min)/(max-min);
   return go(key,`<span>${String(r.rank).padStart(2,'0')}</span><div>${when(r)}<small>${detail}</small></div><div class="track"><i style="left:${Math.min(x,z)}%;width:${Math.abs(x-z)}%;background:${r.v<0?'#3775a5':'#687740'}"></i></div><b>${recordValue(r,m)}</b>${lines('next')}`,p,'r-line');
 }).join('')}</div></section>`;
 return [intro+lead+ongoing+appendix+ranking+cFoot()];
}


/* A direção dominante diária refere-se à origem do vento. A rajada é o extremo de todo o dia. */
const windNames=()=>t('N NNE NE ENE E ESE SE SSE S SSO SO OSO O ONO NO NNO','N NNE NE ENE E ESE SE SSE S SSW SW WSW W WNW NW NNW').split(' ');
async function windView(){
 const all=await daily(),yrs=yearsOf(all),year=choice(params.year,['all',...yrs]);
 const months=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')),mo=choice(params.month,['all',...months]);
 const filtered=all.filter(r=>(year==='all'||r.date.startsWith(year))&&(mo==='all'||r.date.slice(5,7)===mo));
 const rows=filtered.filter(r=>valid(r.dom_wind_bearing)&&+r.dom_wind_bearing>=0&&+r.dom_wind_bearing<=360);
 const names=windNames();
 const groups=names.map(()=>[]);
 rows.forEach(r=>groups[Math.round(+r.dom_wind_bearing/22.5)%16].push(r));
 const top=head(t('O vento em Ranhados','Wind in Ranhados'),t('Direção dominante de cada dia','Daily prevailing direction'),share())+
 `<div class="toolbar"><div class="tools">${select('year',t('Ano','Year'),[['all',t('Todos os anos','All years')],...yrs.map(y=>[y,y])],year)}${select('month',t('Mês','Month'),[['all',t('Todos os meses','All months')],...months.map(n=>[n,month(n)])],mo)}</div>${anchor('explore',t('Vento nas últimas 24 h','Wind over 24 h'),{metric:'wind_avg'})}</div>`;
 if(!rows.length)return [top+empty(t('Sem direção registada neste período.','No wind direction recorded in this period.'))];
 const max=Math.max(...groups.map(a=>a.length)),defaultSector=groups.findIndex(g=>g.length===max);
 const selected=Number(choice(params.sector,groups.map((g,i)=>g.length?String(i):null).filter(Boolean),String(defaultSector)));
 const shareOf=i=>val(100*groups[i].length/rows.length,'%',1);
 const polar=(theta,r)=>[200+r*Math.sin(theta*Math.PI/180),200-r*Math.cos(theta*Math.PI/180)];
 const point=(theta,r)=>polar(theta,r).map(z=>z.toFixed(2)).join(' ');
 const rose=groups.map((a,i)=>{
   const angle=i*22.5,r=24+120*a.length/max;
   const wedge=`M200 200 L${point(angle-11.25,163)} A163 163 0 0 1 ${point(angle+11.25,163)} Z`;
   return `<g>${a.length?`<path d="M${point(angle,24)} L${point(angle,r)}" stroke="${i===selected?'#67713C':'#08475d'}" stroke-linecap="round" stroke-width="9"/><path d="${wedge}" fill="transparent" style="cursor:pointer" data-rose="${i}"><title>${names[i]} · ${shareOf(i)}</title></path>`:''}</g>`;
 }).join('');
 const compass=`<div class="compass"><svg aria-hidden="true" viewBox="0 0 400 400">${[24,54,84,114,144].map(r=>`<circle cx="200" cy="200" r="${r}" fill="none" stroke="#dbe1da"/>`).join('')}${rose}<circle cx="200" cy="200" r="6" fill="#67713C"/></svg>${groups.map((a,i)=>{
   const [x,y]=polar(i*22.5,179);
   return `<button data-choose="sector" value="${i}" style="left:${x/4}%;top:${y/4}%" aria-pressed="${i===selected}" aria-label="${names[i]} · ${shareOf(i)}" ${a.length?'':'disabled'}>${names[i]}</button>`;
 }).join('')}</div>`;
 const list=groups[selected],known=list.filter(r=>valid(r.rain_mm)),wet=known.filter(r=>+r.rain_mm>=.1),temp=avg(list.filter(r=>valid(r.tmean)).map(r=>+r.tmean));
 const gusts=list.filter(r=>valid(r.wind_gust_max)).sort((a,b)=>b.wind_gust_max-a.wind_gust_max),peak=gusts[0];
 const rank=choice(params.rank,['gust','rain']),ranked=rank==='rain'?[...wet].sort((a,b)=>b.rain_mm-a.rain_mm):gusts;
 const picks=ranked.slice(0,5).map(r=>[go('year',date(r.date,true)+' ↗',{day:r.date,field:rank==='rain'?'rain_mm':'wind_gust_max'}),val(r.wind_gust_max,'km/h'),val(r.rain_mm,'mm'),val(r.tmean,'°C')]);
 const figure=`<div class="rosepanel panel padded"><div>${compass}<div class="fine">${t('Escolhe uma direção','Choose a direction')} · ${rows.length} / ${filtered.length} ${t('dias com direção','days with direction')}</div></div><div class="roseinfo">
 <div class="over">${t('Vento de ','Wind from ')}${names[selected]}</div><h2>${shareOf(selected)} <small>${t('dos dias','of days')} · ${list.length} / ${rows.length}</small></h2>
 <div class="statwind">${card(t('Chuva ≥ 0,1 mm','Rain ≥ 0.1 mm'),known.length?wet.length+' / '+known.length:'—',t('dias','days'))}${card(t('Maior rajada','Peak gust'),val(peak?.wind_gust_max,'km/h'),peak?date(peak.date,true):'')}${card(t('Temperatura média','Mean temperature'),val(temp,'°C'))}</div>
 ${seg('rank',[['gust',t('Maiores rajadas','Highest gusts')],['rain',t('Mais chuva','Most rain')]],rank,t('Ordenar dias','Sort days'))}
 ${picks.length?table([t('Dia','Date'),t('Rajada','Gust'),RAIN(),t('Média','Mean')],picks):`<p class="fine">${t('Sem registos para esta escolha.','No matching records.')}</p>`}
 </div></div>`;
 const foot=details(t('Como ler a rosa dos ventos','Reading the wind rose'),`<p>${t('O traço mais longo indica a direção mais frequente. Cada dia com direção registada conta uma vez. A chuva e a rajada referem-se ao dia inteiro. A rajada pode ter vindo de outra direção.','The longest spoke marks the most frequent direction. Each day with a recorded direction counts once. Rain and gusts refer to the full day. The gust may have come from a different direction.')}</p>`+table([t('Direção','Direction'),t('Dias','Days'),t('Frequência','Frequency')],groups.map((g,i)=>[names[i],g.length,shareOf(i)])));
 return [top+figure+foot,()=>on($('.compass'),'click',e=>{const b=e.target.closest('[data-rose]');if(b)patch('sector',b.dataset.rose)})];
}


function cameraURL(){
 const base=window.RANHADOS_PUBLIC_CONFIG?.camera_tracking_url;
 let u=new URL('/camera/latest.jpg',location.href);
 if(base){try{const b=new URL(base);if(b.protocol==='https:'){u=b;u.searchParams.set('event','view');u.searchParams.set('source',page==='now'?'agora':'camera')}}catch{}}
 u.searchParams.set('t',Math.floor(Date.now()/300000));return esc(u.href);
}
function externalLinks(ext){
 return (ext?.platforms||[]).filter(r=>r.enabled!==false&&safeUrl(r.url)!=='#').map(r=>`<a class="pill" href="${safeUrl(r.url)}" rel="noopener noreferrer" target="_blank">${esc(r.name)} ↗</a>`).join('');
}
const statusText=code=>({ok:t('Estação operacional','Station online'),attention:t('Atenção','Attention'),critical:t('Problema','Issue')})[code]||t('Estado indisponível','Status unavailable');
async function stationView(){
 const [ext,credits]=await Promise.all([get('/external-platforms.json'),get('/identity/credits.json')]);
 const photos=[['ranhados','Ranhados'],['pelourinho',t('Pelourinho','Pillory')],['castelo',t('Castelo','Castle')],['igreja',t('Igreja','Church')],['barragem',t('Barragem','Reservoir')]];
 const gallery=demo?'':`<div class="gallery">${photos.map(([id,n])=>`<figure><img src="/identity/${id}.jpg" alt="${n}" loading="lazy"><figcaption>${n}</figcaption></figure>`).join('')}</div>`+
 details(t('Créditos das fotografias','Photograph credits'),(credits?.photos||[]).map(r=>`<p>${esc(r.label)} · ${esc(r.author)} · <a href="${safeUrl(r.license_url)}">${esc(r.license)}</a> · <a href="${safeUrl(r.source_page)}">Wikimedia Commons ↗</a></p>`).join(''));
 return [head(label('station'),'Ranhados · Mêda',anchor('status',label('status')))+`<section class="panel padded location"><img alt="" src="${asset('marca/simbolo.svg')}"><div><h2>${t('Estação Meteorológica de Ranhados','Ranhados Weather Station')}</h2><p>${t('Estação independente na Beira Interior, a sul do Douro.','An independent station in Beira Interior, south of the Douro.')}</p><p class="fine">755 m · 40.99643° N · 7.32928° W</p></div></section>${gallery}
 <div class="toolbar">${anchor('camera',label('camera'))}${anchor('contact',label('contact'))}</div><div class="tools">${externalLinks(ext)}</div>`,()=>$$('.gallery img').forEach(img=>{const hide=()=>img.parentElement.hidden=true;on(img,'error',hide);if(img.complete&&!img.naturalWidth)hide()})];
}
async function statusView(){
 const d=await get(api('status'),30000);if(!d)return [head(label('status'))+empty(t('Sem resposta da estação.','The station did not respond.'))];
 const st=d.station||{},a=st.alarms||{},q=d.data||{},alerts={data_stopped:t('Receção interrompida','Reception stopped'),data_spike:t('Leitura anómala','Data spike'),battery_low:t('Bateria fraca','Low battery'),sensor_contact_lost:t('Sem contacto com um sensor','Sensor contact lost'),error:t('Erro da estação','Station error')};
 const active=Object.entries(alerts).filter(([k])=>a[k]).map(x=>x[1]);
 if(st.thermal_reason==='zero_pair')active.push(t('Temperatura e humidade exteriores em simultâneo a zero. Leituras excluídas.','Outdoor temperature and humidity are both zero. Readings excluded.'));
 else if(st.thermal_reason==='maintenance')active.push(t('Termómetro em manutenção','Thermometer under maintenance'));
 else if(st.thermal_unavailable)active.push(t('Temperatura indisponível','Temperature unavailable'));
 const state=obj=>!obj?t('Sem informação','No information'):obj.stale?t('Em cache','Cached'):obj.available?t('Disponível','Available'):t('Indisponível','Unavailable');
 return [head(t('Estado da estação','Station status'),esc(d.generated_utc?timestamp(d.generated_utc):'Ranhados'))+
 `<div class="panel padded"><h2>${statusText(d.overall)}</h2><p>${active.join(' · ')}</p>${table([t('Serviço','Service'),label('status')],[['Cumulus MX',state(st)],[label('forecast'),state(d.forecast)],['IPMA',state(d.ipma)],[label('explore'),state(d.graphs)]])}</div><div class="stats panel">${card(t('Último dia fechado','Latest closed day'),q.last_closed_day?date(q.last_closed_day,true):'—')}${card(t('Dias válidos','Valid days'),f(q.valid_days,0))}${card(t('Dias em falta','Missing days'),f(q.missing_days,0))}</div>${anchor('contact',t('Reportar um problema','Report a problem'))}`];
}
async function contactView(){
 const cfg=await get('/contact-public.json'),url=cfg?.api_url;
 const types=['Erro no site','Dados que parecem incorretos','Problema com a câmara','Sugestão','Outro'],names=t(types,['Site error','Data issue','Webcam issue','Suggestion','Other']);
 const canSend=!demo&&url&&safeUrl(url)!=='#';
 const origin=lastPage||location.href,started=Date.now();
 return [head(label('contact'),'Meteo Beira Douro')+
 `<form id="v-form" class="panel padded form">
 <label>${t('Motivo','Reason')}<select name="type">${option(types.map((v,i)=>[v,names[i]]),types[0])}</select></label>
 <label>${t('Assunto','Subject')}<input name="subject" maxlength="120"></label>
 <label>${t('Mensagem','Message')}<textarea name="message" rows="6" minlength="10" maxlength="4000" required></textarea></label>
 <label>${t('Email para resposta · opcional','Reply email · optional')}<input type="email" name="reply_email" maxlength="254"></label>
 <input type="text" name="website" hidden tabindex="-1" autocomplete="off">
 <small>${t('Inclui a página de origem, a versão e a hora.','Includes referring page, version and time.')} ${go('privacy',label('privacy'))}</small>
 <button class="primary" type="submit" ${canSend?'':'disabled'}>${t('Enviar','Send')}</button>
 <div role="status">${canSend?'':demo?t('Envio desativado nesta demonstração.','Sending is disabled in this demo.'):t('Serviço indisponível.','Service unavailable.')}</div></form>`,()=>{
 const form=$('#v-form');on(form,'submit',async e=>{
  e.preventDefault();if(!canSend)return;
  const data=Object.fromEntries(new FormData(form)),btn=$('button',form),msg=$('[role=status]',form);
  if(data.message.trim().length<10){msg.textContent=t('Escreve pelo menos 10 caracteres.','Please enter at least 10 characters.');return}
  btn.disabled=true;msg.textContent=t('A enviar…','Sending…');
  try{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...data,page:origin,version:'4.3.1',started_at:started})});if(!r.ok)throw Error();form.reset();msg.textContent=t('Mensagem enviada.','Message sent.')}
  catch{msg.textContent=t('Não foi possível enviar. Tenta novamente mais tarde.','Message not sent. Please try again later.')}finally{btn.disabled=false}
 });
 }];
}
async function serviceView(){
 const top=head(label(page),'Meteo Beira Douro');
 switch(page){
 case 'radar':return [top+(demo?empty(t('O radar liga-se ao RainViewer no site.','The live site connects to RainViewer.'),anchor('explore',t('Ver a chuva na estação','See station rainfall'),{metric:'rain_mm'})):`<iframe class="radar" title="Radar" src="/radar/mbd-detalhe.html?embed=1&amp;lang=${lang}"></iframe>`)+`<div class="toolbar">${anchor('explore',t('Chuva observada','Observed rain'),{metric:'rain_mm'})}${anchor('forecast',t('Chuva prevista','Forecast rain'),{metric:'precipitation'})}</div>`];
 case 'camera':{
  const c=await get('/camera/status.json',45000);
  const films=(c?.videos||[]).filter(x=>['timelapse.mp4','monthly.mp4'].includes(x.file));
  return [top+`<div class="camerafull">${lightCamera()}</div><div class="toolbar"><span class="fine">${c?.latest_mtime_utc?timestamp(c.latest_mtime_utc):''}</span>${go('camera',t('Atualizar','Refresh'),{},'pill')}</div>`+films.map(r=>details(r.file==='monthly.mp4'?t('Vídeo do mês','Monthly video'):t('Sequência completa','Full time-lapse'),`<video controls preload="metadata" src="/camera/${r.file}"></video>`)).join(''),()=>{adjustCamera();if(!demo)clock=setInterval(()=>{const img=$('[data-webcam]');if(img&&!document.hidden)img.src=cameraURL().replaceAll('&amp;','&')},300000)}];
 }
 case 'data':{
   const items=[['current',label('now')],['forecast',label('forecast')],['warnings',t('Avisos','Warnings')],['history24h','24 h'],['daily',t('Dias','Days')],['monthly',t('Meses','Months')],['annual',t('Anos','Years')],['wind',t('Vento','Wind')],['records',label('records')],['events',label('events')],['local-model-verification',t('Previsões guardadas','Saved forecasts')],['forecast-skill',t('Modelos anteriores','Past model runs')],['local-model',modelName('local')],['quality',t('Qualidade','Quality')]];
   return [top+`<section class="panel padded"><div class="phead"><h2>API v1</h2>${anchor('explore',t('Exportar em CSV','Export CSV'))}</div>${table([t('Série','Series'),t('Dados','Data')],items.map(([id,l])=>[l,demo?esc(api(id)):`<a class="quiet" href="${api(id)}" download>${id}.json ↓</a>`]))}</section>`];}
 default:return [top+`<section class="panel padded prose"><h2>${t('Preferências e estatísticas','Preferences and analytics')}</h2><p>${t('O idioma e a aparência ficam guardados neste navegador. Se escolheres Sistema, o tema acompanha o dispositivo. O rodapé pode mostrar totais diários de visitas da Cloudflare Web Analytics.','This browser stores your language and appearance settings. System follows your device. The footer may show daily visit totals from Cloudflare Web Analytics.')}</p><h2>${t('Câmara e radar','Webcam and radar')}</h2><p>${t('Quando a contagem da câmara está ativa, cada pedido pode registar a hora, o país, o tipo de dispositivo, a origem e o tipo de atualização. O radar carrega mapas externos de RainViewer e OpenStreetMap.','When camera statistics are enabled, each request may log time, country, device category, referrer and refresh type. The radar loads external maps from RainViewer and OpenStreetMap.')}</p><h2>${label('contact')}</h2><p>${t('A mensagem inclui os campos preenchidos, a página de origem, a versão e a hora. O email para resposta é opcional.','Messages include the fields you enter, referring page, version and time. Providing a reply email is optional.')}</p>${anchor('contact',label('contact'))}</section>`];
 }
}


let lastPage='',activeHref='',rendered=false;
const views={now:homeView,forecast:forecastView,explore:exploreView,skill:skillView,year:yearView,climate:climateView,records:recordsView,events:eventsView,reports:reportsView,station:stationView,status:statusView,contact:contactView,observatory:windView};
function legacyRoute(k){
 if(k==='observatory')return '/observatorio/mbd-detalhe.html?view=wind';
 if(k==='skill')return '/observatorio/mbd-detalhe.html?view=forecast';
 if(!routes[k])return '';
 return '/'+routes[k]+'/mbd-detalhe.html';
}
/* Uma navegação principal. O diretório contém só o que falta na barra visível. */
const firstNav=['now','forecast','radar','explore','climate','records','reports'];
const navName=k=>k==='year'?t('Ano em socalcos','Year in terraces'):k==='skill'?t('Acerto da previsão','Forecast accuracy'):k==='observatory'?t('Rosa dos ventos','Wind rose'):label(k);
const groupedNav=()=>[
 [t('Tempo local','Local weather'),['camera','skill','observatory']],
 [t('Arquivo','Archive'),['year','events','data']],
 [t('A estação','Station'),['station','status','contact']]
];
function contextMenu(scope,items,current,text,html){
 return `<nav class="c-nav scoped" aria-label="${text}">${html}</nav><label class="picker scope-switch"><span>${text}</span><select data-context="${scope}">${option(items,current)}</select></label>`;
}
/* Preferência local. A escolha Sistema continua a reagir sem recarregar a página. */
const systemTheme=window.matchMedia?.('(prefers-color-scheme: dark)');
const themeOptions=()=>[['system',t('Sistema','System'),'M3 4H21V16H3ZM12 16V20M8 20H16'],['light',t('Claro','Light'),'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5'],['dark',t('Escuro','Dark'),'M20.5 14A9 9 0 0 1 10 3.5A9 9 0 1 0 20.5 14Z']];
const themeValue=v=>choice(v,['system','light','dark']);
let scheme=themeValue(kv.read('theme')),repaint=null;
const night=()=>scheme==='dark'||(scheme==='system'&&!!systemTheme?.matches);
const themeIcon=path=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
function themeButton(){
 const [,name,icon]=themeOptions().find(([k])=>k===scheme);
 const text=t('Aparência','Appearance')+' · '+name;
 return `<span title="${text}">${themeIcon(icon)}<span class="v-sr">${text}</span></span>`;
}
function appearance(){
 return `<details id="v-theme"><summary>${themeButton()}</summary><div role="group" aria-label="${t('Aparência','Appearance')}"><b class="over">${t('Aparência','Appearance')}</b>${themeOptions().map(([k,name,path])=>`<button data-theme-choice="${k}" aria-pressed="${k===scheme}">${themeIcon(path)}${name}${themeIcon('M5 12l5 5L20 7')}</button>`).join('')}</div></details>`;
}
function setAppearance(update=true){
 const dark=night();
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('meta[name="theme-color"]')?.setAttribute('content',dark?'#0c202a':'#67713C');
 if(!update)return;
 try{const radar=$('iframe.radar')?.contentDocument?.documentElement;if(radar)radar.dataset.theme=dark?'dark':'light'}catch{}
 const s=$('#v-theme summary');if(s)s.innerHTML=themeButton();
 for(const b of $$('[data-theme-choice]'))b.setAttribute('aria-pressed',String(b.dataset.themeChoice===scheme));
 repaint?.();
}
function dismissTheme(focus=false){
 const menu=$('#v-theme');if(!menu?.open)return;
 menu.open=false;if(focus)$('summary',menu)?.focus({preventScroll:true});
}
const inkMap={'#05445b':'#70d6ed','#728044':'#c3d987','#bf6441':'#ffa375','#775283':'#e0adf6','#2b819a':'#7da9ff','#aa6747':'#ffb285','#a85b3f':'#ffb285','#b45432':'#ff9475','#657634':'#bbda7e','#73518b':'#d9b2ff','#168789':'#74e3be','#7d7061':'#edcd96','#306fa2':'#82bfff','#a54d35':'#ffa384','#033f56':'#71d4e5','#67713c':'#b8d07d','#a64e37':'#ff987a'};
const plotColor=c=>night()?(inkMap[String(c).toLowerCase()]||c):c;
function visitorCounter(data){
 const panel=$('#v-visits');if(!panel)return;
 const days=data?.days,age=+now()-Date.parse(data?.generated_utc),stamp=today();
 if(!Array.isArray(days)||days.length!==7||!Number.isFinite(age)||age < -300000||age>3*3600000||
    days.some((d,i)=>d?.date!==shift(stamp,i-6)||!Number.isSafeInteger(d?.visits)||d.visits<0)){
    panel.hidden=true;panel.innerHTML='';return;
 }
 const n=v=>v.toLocaleString(locale()),max=Math.max(1,...days.map(d=>d.visits)),total=days.reduce((a,b)=>a+b.visits,0);
 const legend=demo?t('Exemplo simulado','Simulated example'):'Cloudflare Web Analytics';
 panel.hidden=false;
 panel.innerHTML=`<summary><span class="vis-bars" aria-hidden="true">${days.map(d=>`<i style="height:${d.visits?Math.max(3,Math.round(30*d.visits/max)):1}px"></i>`).join('')}</span><span>${t('Visitas','Visits')}<b>${n(days[6].visits)} ${t('hoje','today')}</b><em>${n(total)} ${t('em 7 dias','in 7 days')}</em></span></summary>
 <div class="vis-list">${days.map(d=>`<span>${date(d.date)} <b>${n(d.visits)}</b></span>`).join('')}<small>${legend} · ${hhmm(data.generated_utc)}</small></div>`;
}
function chrome(){
 const extra=(meta.extra||[]).filter(r=>Array.isArray(r)&&/^\/[\w-]+\/$/.test(r[1])&&!Object.values(routes).some(x=>'/'+x+'/'===r[1])).map(r=>`<a href="${esc(r[1])}">${esc(r[0])}</a>`).join('');
 const primary=firstNav.map(k=>go(k)).join('');
 const mobile=[['now','agora'],['forecast','previsao'],['explore','climatologia'],['climate','boletim']].map(([k,ic])=>go(k,icon(ic)+'<span>'+label(k)+'</span>')).join('');
 const logo=`<img class="brand light-logo" src="${asset('marca/marca-horizontal.svg')}" alt="Meteo Beira Douro — Estação Meteorológica de Ranhados"><img class="brand dark-logo" alt="Meteo Beira Douro — Estação Meteorológica de Ranhados" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1NzkiIGhlaWdodD0iMTE2IiB2aWV3Qm94PSIwIDAgNTc5IDExNiI+PHRpdGxlPk1ldGVvIEJlaXJhIERvdXJvIOKAlCBFc3Rhw6fDo28gTWV0ZW9yb2zDs2dpY2EgZGUgUmFuaGFkb3M8L3RpdGxlPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDIgMikgc2NhbGUoMSkiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgMCkgc2NhbGUoMS4xMikiPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEwLjQ1IDApIHNjYWxlKDAuNzkxMTQpIj48cGF0aCBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGZpbGw9IiNDQ0JDQTUiIGQ9Ik00Ny40NSAxOS41QzQ1LjcgMTguMSA0Ni44IDEzLjYgNTAgMTJRNTQuODUgMTUuOSA1Mi41NSAxOS41QzU0IDIxLjMgNTUuMzUgMzIgNTQuNCAzNC4yTDU0LjQgMzYuMlE1MCAzOC4zIDQ1LjYgMzYuMkw0NS42IDM0LjJDNDQuNjUgMzIgNDYgMjEuMyA0Ny40NSAxOS41Wk00Mi43NSAyNS45QzQyLjc1IDI2LjUzNzMgNDIuNTAxNiAyNy4xMTY2IDQyLjA5NjMgMjcuNTQ2M1E0My4zMzI2IDMxLjgxODggNDMuOCAzNi4xUTM5Ljk0IDM1IDM2LjkgMzYuMVEzNi45IDMyLjYwMjIgMzguNTk4IDI3LjU0MDNDMzguMTk2MSAyNy4xMTEyIDM3Ljk1IDI2LjUzNDMgMzcuOTUgMjUuOUMzNy45NSAyNC41NzQ1IDM5LjAyNDUgMjMuNSA0MC4zNSAyMy41QzQxLjY3NTUgMjMuNSA0Mi43NSAyNC41NzQ1IDQyLjc1IDI1LjlaTTU3LjI1IDI1LjlDNTcuMjUgMjYuNTM3MyA1Ny40OTg0IDI3LjExNjYgNTcuOTAzNyAyNy41NDYzUTU2LjY2NzQgMzEuODE4OCA1Ni4yIDM2LjFRNjAuMDYgMzUgNjMuMSAzNi4xUTYzLjEgMzIuNjAyMiA2MS40MDIgMjcuNTQwM0M2MS44MDM5IDI3LjExMTIgNjIuMDUgMjYuNTM0MyA2Mi4wNSAyNS45QzYyLjA1IDI0LjU3NDUgNjAuOTc1NSAyMy41IDU5LjY1IDIzLjVDNTguMzI0NSAyMy41IDU3LjI1IDI0LjU3NDUgNTcuMjUgMjUuOVpNMzQuMzU1OCAzMy43MTkyQzM0LjgyOCAzMy4zMzc5IDM1LjEzIDMyLjc1NDIgMzUuMTMgMzIuMUMzNS4xMyAzMC45NTEyIDM0LjE5ODggMzAuMDIgMzMuMDUgMzAuMDJDMzEuOTAxMiAzMC4wMiAzMC45NyAzMC45NTEyIDMwLjk3IDMyLjFDMzAuOTcgMzIuNzQ5OCAzMS4yNjggMzMuMzMgMzEuNzM0NyAzMy43MTE0TDI5LjkyIDQyLjY1UTI5LjYgNDQuOSAzMS4xIDQ1LjZRMzAuODkxIDQ4LjU3ODEgMzIuMjc5IDUwLjA5NThRMzMuNTQ3NSA1MS40ODI5IDM2LjE1IDUxLjY1UTM2Ljk3IDU1LjI1IDQxLjI1IDU1LjM1TDQxLjI1IDUzLjg0UTM5IDUyLjcgMzguNSA0OC43N0MzNC41IDQ3LjY3IDM0LjE1IDQzLjE1IDM1LjIyIDM4Ljk1TDM0LjM1NTggMzMuNzE5MlpNNjUuNjQ0MiAzMy43MTkyQzY1LjE3MiAzMy4zMzc5IDY0Ljg3IDMyLjc1NDIgNjQuODcgMzIuMUM2NC44NyAzMC45NTEyIDY1LjgwMTIgMzAuMDIgNjYuOTUgMzAuMDJDNjguMDk4OCAzMC4wMiA2OS4wMyAzMC45NTEyIDY5LjAzIDMyLjFDNjkuMDMgMzIuNzQ5OCA2OC43MzIgMzMuMzMgNjguMjY1MyAzMy43MTE0TDcwLjA4IDQyLjY1UTcwLjQgNDQuOSA2OC45IDQ1LjZRNjkuMTA5IDQ4LjU3ODEgNjcuNzIxIDUwLjA5NThRNjYuNDUyNSA1MS40ODI5IDYzLjg1IDUxLjY1UTYzLjAzIDU1LjI1IDU4Ljc1IDU1LjM1TDU4Ljc1IDUzLjg0UTYxIDUyLjcgNjEuNSA0OC43N0M2NS41IDQ3LjY3IDY1Ljg1IDQzLjE1IDY0Ljc4IDM4Ljk1TDY1LjY0NDIgMzMuNzE5MlpNNDIuNSA1Mi42Mkw0Mi41IDg3UTM5LjM1IDg3IDM5LjM1IDkwLjM2TDM5LjM1IDkzLjdRMzYgOTMuNyAzNiA5Ni4zNUwzNiA5OS4zUTUxIDk5LjMgNjQgOTdMNjQgOTYuMzVRNjQgOTMuNyA2MC42NSA5My43TDYwLjY1IDkwLjM2QzYwLjY1IDg4LjE2IDU5Ljk1IDg3IDU3LjUgODdMNTcuNSA1Mi42MlE1OS41MiA1MS44IDYwLjEgNDcuNDZRNjQuMyA0Ni41IDYzLjUgNDBRNjMuNDMxMiAzOC45Mjk3IDYyLjg3OTMgMzguMjU0NFE2MS4wMjI4IDM1Ljk4MzIgNTMuNyAzOC4xOFE1MCAzOS40MyA0Ni4zIDM4LjE4UTM4Ljk3NzIgMzUuOTgzMiAzNy4xMjA3IDM4LjI1NDRRMzYuNTY4OCAzOC45Mjk3IDM2LjUgNDBRMzUuNyA0Ni41IDM5LjkgNDcuNDZRNDAuNDggNTEuOCA0Mi41IDUyLjYyWiIvPjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbD0iI0UyRjBGMiIgZD0iTTUxLjY3IDEuNjdDNTEuNjcgMi4yNTI0IDUxLjM3MTkgMi43NjUxIDUwLjkyIDMuMDY0TDUwLjkyIDEyLjhMNDkuMDggMTIuOEw0OS4wOCA4LjkzOTdMMzEgMTEuMThMMzguMyA4LjE5TDI5LjUgNy4wNUwzOC4yIDYuNjZMMzAuOSAzLjA1TDQ5LjA4IDQuNjMwOUw0OS4wOCAzLjA2NEM0OC42MjgxIDIuNzY1MSA0OC4zMyAyLjI1MjQgNDguMzMgMS42N0M0OC4zMyAwLjc0NzcgNDkuMDc3NyAwIDUwIDBDNTAuOTIyMyAwIDUxLjY3IDAuNzQ3NyA1MS42NyAxLjY3WiIvPjxwYXRoIGZpbGwtcnVsZT0iZXZlbm9kZCIgZmlsbD0iI0I3Q0E3RSIgZD0iTTIzLjIgMTA3LjUgTDI2LjYgMTAxLjUgQzY2LjMgMTAxLjUgNzcuMyA5My45IDczLjY1IDg5IEM3OS4zIDkwLjE1IDgyLjQgOTIuNCA4Mi40IDk2LjQ4IEM4Mi40IDEwNC44IDU5LjY1IDEwNy41IDIzLjIgMTA3LjUgWiBNMTEuNSAxMTYuOSBMMTQuOSAxMTAuNiBDNjEgMTEwLjYgODYuOCAxMDcuMSA4NS42NSA5Ni43IFE5Mi4zIDk5LjcgOTIuMyAxMDQuOSBDOTIuMyAxMTQuMDUgNjQgMTE2LjkgMTEuNSAxMTYuOSBaIE0wIDEyNi40IEwzLjQ1IDEyMC4wNCBDNjYgMTIwLjA0IDk1LjQ4IDExNy4wNSA5NS40OCAxMDUuNyBRMTAwIDEwOC4yNiAxMDAgMTE0LjA3IEMxMDAgMTI0LjU1IDgxLjE1IDEyNi40IDAgMTI2LjQgWiIvPjwvZz48L2c+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTI5LjQgMTkuNzQ5NSkgc2NhbGUoMSkiPjxnIGZpbGw9IiNFMkYwRjIiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgMzgpIHNjYWxlKDAuMDUyIC0wLjA1MikiPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKC03NSAwKSIgZD0iTTc1IDBWNzAwSDE3M0w0MjAgMjExTDY2OCA3MDBINzY3VjBINjgzVjU1MEw0NTIgOThIMzg5TDE1OSA1NDhWMFoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg3MzcgMCkiIGQ9Ik0yOTEgLTEyUTIyMCAtMTIgMTY1LjUgMjEuMFExMTEgNTQgODAuMCAxMTMuNVE0OSAxNzMgNDkgMjUyUTQ5IDMzMiA3OS41IDM5MS4wUTExMCA0NTAgMTY1LjUgNDgzLjBRMjIxIDUxNiAyOTMgNTE2UTM2NyA1MTYgNDE4LjUgNDgzLjBRNDcwIDQ1MCA0OTcuNSAzOTYuNVE1MjUgMzQzIDUyNSAyNzlRNTI1IDI2OSA1MjUuMCAyNTguMFE1MjUgMjQ3IDUyNCAyMzNIMTEyVjI5OEg0NDNRNDQwIDM2NyAzOTcuNSA0MDYuMFEzNTUgNDQ1IDI5MSA0NDVRMjQ4IDQ0NSAyMTEuNSA0MjUuNVExNzUgNDA2IDE1My4wIDM2OC41UTEzMSAzMzEgMTMxIDI3NVYyNDdRMTMxIDE4NSAxNTMuNSAxNDMuMFExNzYgMTAxIDIxMi41IDgwLjBRMjQ5IDU5IDI5MSA1OVEzNDQgNTkgMzc4LjUgODIuNVE0MTMgMTA2IDQyOCAxNDZINTExUTQ5OSAxMDEgNDY5LjAgNjUuMFE0MzkgMjkgMzk0LjUgOC41UTM1MCAtMTIgMjkxIC0xMloiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMjYzIDApIiBkPSJNMjY4IDBRMjIzIDAgMTkwLjAgMTQuMFExNTcgMjggMTM5LjUgNjEuNVExMjIgOTUgMTIyIDE1MlY0MzNIMzRWNTA0SDEyMkwxMzMgNjI2SDIwNlY1MDRIMzUyVjQzM0gyMDZWMTUyUTIwNiAxMDUgMjI1LjAgODguNVEyNDQgNzIgMjkyIDcySDM0NlYwWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE2MTIgMCkiIGQ9Ik0yOTEgLTEyUTIyMCAtMTIgMTY1LjUgMjEuMFExMTEgNTQgODAuMCAxMTMuNVE0OSAxNzMgNDkgMjUyUTQ5IDMzMiA3OS41IDM5MS4wUTExMCA0NTAgMTY1LjUgNDgzLjBRMjIxIDUxNiAyOTMgNTE2UTM2NyA1MTYgNDE4LjUgNDgzLjBRNDcwIDQ1MCA0OTcuNSAzOTYuNVE1MjUgMzQzIDUyNSAyNzlRNTI1IDI2OSA1MjUuMCAyNTguMFE1MjUgMjQ3IDUyNCAyMzNIMTEyVjI5OEg0NDNRNDQwIDM2NyAzOTcuNSA0MDYuMFEzNTUgNDQ1IDI5MSA0NDVRMjQ4IDQ0NSAyMTEuNSA0MjUuNVExNzUgNDA2IDE1My4wIDM2OC41UTEzMSAzMzEgMTMxIDI3NVYyNDdRMTMxIDE4NSAxNTMuNSAxNDMuMFExNzYgMTAxIDIxMi41IDgwLjBRMjQ5IDU5IDI5MSA1OVEzNDQgNTkgMzc4LjUgODIuNVE0MTMgMTA2IDQyOCAxNDZINTExUTQ5OSAxMDEgNDY5LjAgNjUuMFE0MzkgMjkgMzk0LjUgOC41UTM1MCAtMTIgMjkxIC0xMloiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyMTUwIDApIiBkPSJNMjk1IC0xMlEyMjUgLTEyIDE2OS4wIDIwLjVRMTEzIDUzIDgxLjAgMTEyLjVRNDkgMTcyIDQ5IDI1MVE0OSAzMzIgODEuNSAzOTEuNVExMTQgNDUxIDE3MC41IDQ4My41UTIyNyA1MTYgMjk3IDUxNlEzNjkgNTE2IDQyNC41IDQ4My41UTQ4MCA0NTEgNTEyLjUgMzkxLjVRNTQ1IDMzMiA1NDUgMjUyUTU0NSAxNzIgNTEyLjAgMTEyLjVRNDc5IDUzIDQyMy4wIDIwLjVRMzY3IC0xMiAyOTUgLTEyWk0yOTYgNjBRMzM5IDYwIDM3Ni4wIDgxLjVRNDEzIDEwMyA0MzYuMCAxNDYuMFE0NTkgMTg5IDQ1OSAyNTJRNDU5IDMxNiA0MzYuNSAzNTguNVE0MTQgNDAxIDM3Ny41IDQyMi41UTM0MSA0NDQgMjk3IDQ0NFEyNTUgNDQ0IDIxNy41IDQyMi41UTE4MCA0MDEgMTU3LjUgMzU4LjVRMTM1IDMxNiAxMzUgMjUyUTEzNSAxODkgMTU3LjUgMTQ2LjBRMTgwIDEwMyAyMTYuNSA4MS41UTI1MyA2MCAyOTYgNjBaIi8+PC9nPjxnIGZpbGw9IiNFMkYwRjIiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE2OS4xNCAzOCkgc2NhbGUoMC4wNTIgLTAuMDUyKSI+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTY5IDApIiBkPSJNNjkgMFY3MDBIMzU2UTQyOSA3MDAgNDc5LjAgNjc3LjBRNTI5IDY1NCA1NTQuNSA2MTMuNVE1ODAgNTczIDU4MCA1MjBRNTgwIDQ2NyA1NTcuMCA0MzEuMFE1MzQgMzk1IDQ5Ni41IDM3NS41UTQ1OSAzNTYgNDE0IDM1M0w0MzAgMzY0UTQ3OCAzNjIgNTE1LjUgMzM4LjVRNTUzIDMxNSA1NzQuNSAyNzYuMFE1OTYgMjM3IDU5NiAxOTFRNTk2IDEzNSA1NjkuMCA5Mi4wUTU0MiA0OSA0OTEuMCAyNC41UTQ0MCAwIDM2NiAwWk0yMDQgMTEwSDM0NFEzOTkgMTEwIDQyOS4wIDEzNS4wUTQ1OSAxNjAgNDU5IDIwN1E0NTkgMjU0IDQyOC4wIDI4MC41UTM5NyAzMDcgMzQyIDMwN0gyMDRaTTIwNCA0MDhIMzM0UTM4NyA0MDggNDE0LjUgNDMyLjBRNDQyIDQ1NiA0NDIgNTAwUTQ0MiA1NDMgNDE0LjUgNTY3LjVRMzg3IDU5MiAzMzMgNTkySDIwNFoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1MzcgMCkiIGQ9Ik0zMDggLTEyUTIzMiAtMTIgMTczLjUgMjAuNVExMTUgNTMgODIuNSAxMTEuNVE1MCAxNzAgNTAgMjQ3UTUwIDMyNiA4Mi41IDM4Ni41UTExNSA0NDcgMTczLjAgNDgxLjVRMjMxIDUxNiAzMDggNTE2UTM4MyA1MTYgNDM5LjAgNDgzLjBRNDk1IDQ1MCA1MjYuMCAzOTQuMFE1NTcgMzM4IDU1NyAyNjdRNTU3IDI1NyA1NTcuMCAyNDQuNVE1NTcgMjMyIDU1NSAyMTlIMTQ2VjMwMUg0MjFRNDE4IDM1MCAzODYuNSAzNzguMFEzNTUgNDA2IDMwOCA0MDZRMjc0IDQwNiAyNDUuMCAzOTAuNVEyMTYgMzc1IDE5OS41IDM0My4wUTE4MyAzMTEgMTgzIDI2MlYyMzNRMTgzIDE5MiAxOTguNSAxNjEuNVEyMTQgMTMxIDI0Mi4wIDExNC41UTI3MCA5OCAzMDcgOThRMzQ0IDk4IDM2OC41IDExNC4wUTM5MyAxMzAgNDA1IDE1NUg1NDNRNTI5IDEwOCA0OTYuMCA3MC4wUTQ2MyAzMiA0MTUuMCAxMC4wUTM2NyAtMTIgMzA4IC0xMloiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMTExIDApIiBkPSJNNjkgMFY1MDRIMjA0VjBaTTEzNyA1NzNRMTAxIDU3MyA3Ny41IDU5NC41UTU0IDYxNiA1NCA2NDlRNTQgNjgyIDc3LjUgNzAzLjVRMTAxIDcyNSAxMzcgNzI1UTE3NCA3MjUgMTk3LjUgNzAzLjVRMjIxIDY4MiAyMjEgNjQ5UTIyMSA2MTYgMTk3LjUgNTk0LjVRMTc0IDU3MyAxMzcgNTczWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEzNTkgMCkiIGQ9Ik02NiAwVjUwNEgxODZMMTk5IDQxMVEyMTcgNDQ0IDI0NC41IDQ2Ny4wUTI3MiA0OTAgMzA3LjUgNTAzLjBRMzQzIDUxNiAzODYgNTE2VjM3M0gzNDBRMzEwIDM3MyAyODQuNSAzNjYuMFEyNTkgMzU5IDI0MC4wIDM0My41UTIyMSAzMjggMjExLjAgMzAxLjBRMjAxIDI3NCAyMDEgMjMzVjBaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTczNiAwKSIgZD0iTTIzNiAtMTJRMTczIC0xMiAxMzIuMCA4LjVROTEgMjkgNzEuNSA2My41UTUyIDk4IDUyIDE0MFE1MiAxODYgNzUuNSAyMjEuMFE5OSAyNTYgMTQ2LjUgMjc2LjBRMTk0IDI5NiAyNjYgMjk2SDM5MVEzOTEgMzMzIDM4MS4wIDM1Ny41UTM3MSAzODIgMzUwLjAgMzk0LjBRMzI5IDQwNiAyOTQgNDA2UTI1NiA0MDYgMjI5LjUgMzg5LjVRMjAzIDM3MyAxOTcgMzM5SDY2UTcxIDM5MyAxMDEuNSA0MzIuNVExMzIgNDcyIDE4Mi41IDQ5NC4wUTIzMyA1MTYgMjk1IDUxNlEzNjYgNTE2IDQxOC4wIDQ5Mi4wUTQ3MCA0NjggNDk4LjAgNDIzLjBRNTI2IDM3OCA1MjYgMzEyVjBINDEyTDM5NyA3N1EzODYgNTcgMzcxLjAgNDEuMFEzNTYgMjUgMzM2LjAgMTMuMFEzMTYgMSAyOTEuMCAtNS41UTI2NiAtMTIgMjM2IC0xMlpNMjY4IDkyUTI5NCA5MiAzMTQuNSAxMDEuNVEzMzUgMTExIDM1MC4wIDEyNy41UTM2NSAxNDQgMzczLjUgMTY1LjVRMzgyIDE4NyAzODUgMjEyVjIxM0gyODJRMjUxIDIxMyAyMzEuNSAyMDUuNVEyMTIgMTk4IDIwMy4wIDE4NC4wUTE5NCAxNzAgMTk0IDE1MlExOTQgMTMyIDIwMy4wIDExOS4wUTIxMiAxMDYgMjI5LjAgOTkuMFEyNDYgOTIgMjY4IDkyWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI1MzYgMCkiIGQ9Ik02OSAwVjcwMEgzMDNRNDI1IDcwMCA1MDQuNSA2NTYuNVE1ODQgNjEzIDYyMi41IDUzNC41UTY2MSA0NTYgNjYxIDM1MFE2NjEgMjQ0IDYyMi41IDE2NS41UTU4NCA4NyA1MDUuMCA0My41UTQyNiAwIDMwMyAwWk0yMDQgMTE2SDI5NlEzODIgMTE2IDQzMS41IDE0NC4wUTQ4MSAxNzIgNTAyLjAgMjI0LjVRNTIzIDI3NyA1MjMgMzUwUTUyMyA0MjQgNTAyLjAgNDc2LjVRNDgxIDUyOSA0MzEuNSA1NTcuMFEzODIgNTg1IDI5NiA1ODVIMjA0WiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDMyMTEgMCkiIGQ9Ik0zMDQgLTEyUTIzMiAtMTIgMTc0LjUgMjEuNVExMTcgNTUgODMuNSAxMTQuNVE1MCAxNzQgNTAgMjUxUTUwIDMzMCA4My41IDM4OS41UTExNyA0NDkgMTc1LjAgNDgyLjVRMjMzIDUxNiAzMDUgNTE2UTM3OCA1MTYgNDM1LjUgNDgyLjVRNDkzIDQ0OSA1MjYuNSAzODkuNVE1NjAgMzMwIDU2MCAyNTJRNTYwIDE3NCA1MjYuNSAxMTQuNVE0OTMgNTUgNDM1LjAgMjEuNVEzNzcgLTEyIDMwNCAtMTJaTTMwNCAxMDVRMzM4IDEwNSAzNjQuNSAxMjEuMFEzOTEgMTM3IDQwNi41IDE3MC4wUTQyMiAyMDMgNDIyIDI1MlE0MjIgMzAxIDQwNi41IDMzMy41UTM5MSAzNjYgMzY0LjUgMzgyLjVRMzM4IDM5OSAzMDUgMzk5UTI3MyAzOTkgMjQ2LjAgMzgyLjVRMjE5IDM2NiAyMDMuNSAzMzMuNVExODggMzAxIDE4OCAyNTJRMTg4IDIwMyAyMDMuNSAxNzAuMFEyMTkgMTM3IDI0NS41IDEyMS4wUTI3MiAxMDUgMzA0IDEwNVoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzNzkyIDApIiBkPSJNMjU0IC0xMlExOTMgLTEyIDE0OS41IDEzLjVRMTA2IDM5IDgzLjAgODguNVE2MCAxMzggNjAgMjExVjUwNEgxOTVWMjI1UTE5NSAxNjQgMjIwLjUgMTMzLjBRMjQ2IDEwMiAyOTkgMTAyUTMzMyAxMDIgMzU5LjAgMTE3LjVRMzg1IDEzMyA0MDAuNSAxNjIuNVE0MTYgMTkyIDQxNiAyMzVWNTA0SDU1MFYwSDQzMkw0MjEgODJRMzk5IDM5IDM1Ni4wIDEzLjVRMzEzIC0xMiAyNTQgLTEyWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQzODIgMCkiIGQ9Ik02NiAwVjUwNEgxODZMMTk5IDQxMVEyMTcgNDQ0IDI0NC41IDQ2Ny4wUTI3MiA0OTAgMzA3LjUgNTAzLjBRMzQzIDUxNiAzODYgNTE2VjM3M0gzNDBRMzEwIDM3MyAyODQuNSAzNjYuMFEyNTkgMzU5IDI0MC4wIDM0My41UTIyMSAzMjggMjExLjAgMzAxLjBRMjAxIDI3NCAyMDEgMjMzVjBaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNDc1MiAwKSIgZD0iTTMwNCAtMTJRMjMyIC0xMiAxNzQuNSAyMS41UTExNyA1NSA4My41IDExNC41UTUwIDE3NCA1MCAyNTFRNTAgMzMwIDgzLjUgMzg5LjVRMTE3IDQ0OSAxNzUuMCA0ODIuNVEyMzMgNTE2IDMwNSA1MTZRMzc4IDUxNiA0MzUuNSA0ODIuNVE0OTMgNDQ5IDUyNi41IDM4OS41UTU2MCAzMzAgNTYwIDI1MlE1NjAgMTc0IDUyNi41IDExNC41UTQ5MyA1NSA0MzUuMCAyMS41UTM3NyAtMTIgMzA0IC0xMlpNMzA0IDEwNVEzMzggMTA1IDM2NC41IDEyMS4wUTM5MSAxMzcgNDA2LjUgMTcwLjBRNDIyIDIwMyA0MjIgMjUyUTQyMiAzMDEgNDA2LjUgMzMzLjVRMzkxIDM2NiAzNjQuNSAzODIuNVEzMzggMzk5IDMwNSAzOTlRMjczIDM5OSAyNDYuMCAzODIuNVEyMTkgMzY2IDIwMy41IDMzMy41UTE4OCAzMDEgMTg4IDI1MlExODggMjAzIDIwMy41IDE3MC4wUTIxOSAxMzcgMjQ1LjUgMTIxLjBRMjcyIDEwNSAzMDQgMTA1WiIvPjwvZz48ZyBmaWxsPSIjRTJGMEYyIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLjM1IDY5LjEwNSkgc2NhbGUoMC4wMjQ2IC0wLjAyNDYpIj48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtNzUgMCkiIGQ9Ik03NSAwVjcwMEg1MDhWNjMxSDE1OVYzODdINDc4VjMxOUgxNTlWNjlINTA4VjBaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNDk5IDApIiBkPSJNMjYwIC0xMlExOTcgLTEyIDE1MC41IDkuMFExMDQgMzAgNzYuNSA2Ny41UTQ5IDEwNSA0MyAxNTZIMTI5UTEzNCAxMzAgMTUwLjAgMTA4LjBRMTY2IDg2IDE5My41IDcyLjVRMjIxIDU5IDI2MSA1OVEyOTYgNTkgMzE5LjAgNjkuNVEzNDIgODAgMzUzLjUgOTguMFEzNjUgMTE2IDM2NSAxMzdRMzY1IDE2OCAzNTAuNSAxODQuMFEzMzYgMjAwIDMwOC4wIDIwOS41UTI4MCAyMTkgMjQwIDIyNlEyMDcgMjMyIDE3NS4wIDI0Mi4wUTE0MyAyNTIgMTE4LjAgMjY4LjVROTMgMjg1IDc4LjUgMzA5LjBRNjQgMzMzIDY0IDM2OFE2NCA0MTEgODYuMCA0NDQuNVExMDggNDc4IDE0OS41IDQ5Ny4wUTE5MSA1MTYgMjQ2IDUxNlEzMjcgNTE2IDM3Ny4wIDQ3Ny4wUTQyNyA0MzggNDM2IDM2NEgzNTNRMzQ4IDQwMiAzMjAuNSA0MjMuNVEyOTMgNDQ1IDI0NSA0NDVRMTk4IDQ0NSAxNzMuNSA0MjYuMFExNDkgNDA3IDE0OSAzNzZRMTQ5IDM1NiAxNjIuNSAzNDAuNVExNzYgMzI1IDIwMi41IDMxNC4wUTIyOSAzMDMgMjY4IDI5NlEzMTggMjg3IDM1OS4wIDI3Mi4wUTQwMCAyNTcgNDI1LjUgMjI3LjVRNDUxIDE5OCA0NTEgMTQ0UTQ1MSA5NyA0MjcuNSA2Mi4wUTQwNCAyNyAzNjEuMCA3LjVRMzE4IC0xMiAyNjAgLTEyWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDk4OCAwKSIgZD0iTTI2OCAwUTIyMyAwIDE5MC4wIDE0LjBRMTU3IDI4IDEzOS41IDYxLjVRMTIyIDk1IDEyMiAxNTJWNDMzSDM0VjUwNEgxMjJMMTMzIDYyNkgyMDZWNTA0SDM1MlY0MzNIMjA2VjE1MlEyMDYgMTA1IDIyNS4wIDg4LjVRMjQ0IDcyIDI5MiA3MkgzNDZWMFoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMzg5IDApIiBkPSJNMjM0IC0xMlExNzMgLTEyIDEzMi4wIDkuNVE5MSAzMSA3MS4wIDY2LjVRNTEgMTAyIDUxIDE0NFE1MSAxOTUgNzcuNSAyMzAuNVExMDQgMjY2IDE1Mi41IDI4NC41UTIwMSAzMDMgMjY3IDMwM0g0MDBRNDAwIDM1MCAzODUuNSAzODEuNVEzNzEgNDEzIDM0My41IDQyOS4wUTMxNiA0NDUgMjc1IDQ0NVEyMjcgNDQ1IDE5Mi4wIDQyMS4wUTE1NyAzOTcgMTQ5IDM1MEg2M1E2OSA0MDQgOTkuNSA0NDAuNVExMzAgNDc3IDE3Ny4wIDQ5Ni41UTIyNCA1MTYgMjc1IDUxNlEzNDUgNTE2IDM5MS41IDQ5MC41UTQzOCA0NjUgNDYxLjAgNDE5LjVRNDg0IDM3NCA0ODQgMzEyVjBINDA5TDQwNCA4OVEzOTQgNjggMzc4LjUgNDkuNVEzNjMgMzEgMzQyLjAgMTcuNVEzMjEgNCAyOTQuNSAtNC4wUTI2OCAtMTIgMjM0IC0xMlpNMjQ3IDU5UTI4MiA1OSAzMTAuNSA3My41UTMzOSA4OCAzNTkuMCAxMTMuNVEzNzkgMTM5IDM4OS41IDE3MC4wUTQwMCAyMDEgNDAwIDIzNVYyMzhIMjc0UTIyNSAyMzggMTk1LjAgMjI2LjVRMTY1IDIxNSAxNTIuMCAxOTQuNVExMzkgMTc0IDEzOSAxNDhRMTM5IDEyMSAxNTEuNSAxMDEuMFExNjQgODEgMTg4LjUgNzAuMFEyMTMgNTkgMjQ3IDU5WiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE5NDIgMCkiIGQ9Ik0yOTcgLTEyUTIyNiAtMTIgMTY5LjUgMjEuMFExMTMgNTQgODEuMCAxMTMuNVE0OSAxNzMgNDkgMjUxUTQ5IDMzMSA4MS4wIDM5MC4wUTExMyA0NDkgMTY5LjUgNDgyLjVRMjI2IDUxNiAyOTcgNTE2UTM4NyA1MTYgNDQ3LjAgNDY5LjVRNTA3IDQyMyA1MjMgMzQ1SDQzN1E0MjcgMzkyIDM4OC4wIDQxOC4wUTM0OSA0NDQgMjk2IDQ0NFEyNTMgNDQ0IDIxNi4wIDQyMi41UTE3OSA0MDEgMTU3LjAgMzU4LjBRMTM1IDMxNSAxMzUgMjUyUTEzNSAyMDUgMTQ4LjAgMTY4LjVRMTYxIDEzMiAxODMuMCAxMDguMFEyMDUgODQgMjM0LjUgNzEuNVEyNjQgNTkgMjk2IDU5UTMzMiA1OSAzNjEuMCA3MC41UTM5MCA4MiA0MTAuMCAxMDUuMFE0MzAgMTI4IDQzNyAxNTlINTIzUTUwNyA4MyA0NDYuNSAzNS41UTM4NiAtMTIgMjk3IC0xMlpNMjE5IC0yNjBWLTIwN0gzMTFRMzQ2IC0yMDcgMzYyLjUgLTE5NS4wUTM3OSAtMTgzIDM3OSAtMTU5UTM3OSAtMTM3IDM2Mi41IC0xMjUuNVEzNDYgLTExNCAzMTEgLTExNEgyNjJWNkgzMThWLTY0UTM1NiAtNjMgMzg1LjAgLTczLjVRNDE0IC04NCA0MzAuNSAtMTA2LjBRNDQ3IC0xMjggNDQ3IC0xNjBRNDQ3IC0xOTEgNDMxLjUgLTIxMy41UTQxNiAtMjM2IDM4OC41IC0yNDguMFEzNjEgLTI2MCAzMjYgLTI2MFoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNTIzIDApIiBkPSJNMjM0IC0xMlExNzMgLTEyIDEzMi4wIDkuNVE5MSAzMSA3MS4wIDY2LjVRNTEgMTAyIDUxIDE0NFE1MSAxOTUgNzcuNSAyMzAuNVExMDQgMjY2IDE1Mi41IDI4NC41UTIwMSAzMDMgMjY3IDMwM0g0MDBRNDAwIDM1MCAzODUuNSAzODEuNVEzNzEgNDEzIDM0My41IDQyOS4wUTMxNiA0NDUgMjc1IDQ0NVEyMjcgNDQ1IDE5Mi4wIDQyMS4wUTE1NyAzOTcgMTQ5IDM1MEg2M1E2OSA0MDQgOTkuNSA0NDAuNVExMzAgNDc3IDE3Ny4wIDQ5Ni41UTIyNCA1MTYgMjc1IDUxNlEzNDUgNTE2IDM5MS41IDQ5MC41UTQzOCA0NjUgNDYxLjAgNDE5LjVRNDg0IDM3NCA0ODQgMzEyVjBINDA5TDQwNCA4OVEzOTQgNjggMzc4LjUgNDkuNVEzNjMgMzEgMzQyLjAgMTcuNVEzMjEgNCAyOTQuNSAtNC4wUTI2OCAtMTIgMjM0IC0xMlpNMjQ3IDU5UTI4MiA1OSAzMTAuNSA3My41UTMzOSA4OCAzNTkuMCAxMTMuNVEzNzkgMTM5IDM4OS41IDE3MC4wUTQwMCAyMDEgNDAwIDIzNVYyMzhIMjc0UTIyNSAyMzggMTk1LjAgMjI2LjVRMTY1IDIxNSAxNTIuMCAxOTQuNVExMzkgMTc0IDEzOSAxNDhRMTM5IDEyMSAxNTEuNSAxMDEuMFExNjQgODEgMTg4LjUgNzAuMFEyMTMgNTkgMjQ3IDU5Wk0zMjQgNTcwUTI5NyA1NzAgMjc5LjAgNTgyLjBRMjYxIDU5NCAyNDUuNSA2MDUuNVEyMzAgNjE3IDIwOSA2MTdRMTkzIDYxNyAxODEuNSA2MDYuMFExNzAgNTk1IDE2NyA1NzJIMTE4UTEyNSA2MjIgMTUwLjUgNjQ3LjVRMTc2IDY3MyAyMTMgNjczUTI0MCA2NzMgMjU3LjUgNjYxLjVRMjc1IDY1MCAyOTEuMCA2MzguMFEzMDcgNjI2IDMyOCA2MjZRMzQ1IDYyNiAzNTYuNSA2MzcuNVEzNjggNjQ5IDM3MSA2NzFINDIwUTQxNCA2MjIgMzg4LjAgNTk2LjBRMzYyIDU3MCAzMjQgNTcwWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDMwNzYgMCkiIGQ9Ik0yOTUgLTEyUTIyNSAtMTIgMTY5LjAgMjAuNVExMTMgNTMgODEuMCAxMTIuNVE0OSAxNzIgNDkgMjUxUTQ5IDMzMiA4MS41IDM5MS41UTExNCA0NTEgMTcwLjUgNDgzLjVRMjI3IDUxNiAyOTcgNTE2UTM2OSA1MTYgNDI0LjUgNDgzLjVRNDgwIDQ1MSA1MTIuNSAzOTEuNVE1NDUgMzMyIDU0NSAyNTJRNTQ1IDE3MiA1MTIuMCAxMTIuNVE0NzkgNTMgNDIzLjAgMjAuNVEzNjcgLTEyIDI5NSAtMTJaTTI5NiA2MFEzMzkgNjAgMzc2LjAgODEuNVE0MTMgMTAzIDQzNi4wIDE0Ni4wUTQ1OSAxODkgNDU5IDI1MlE0NTkgMzE2IDQzNi41IDM1OC41UTQxNCA0MDEgMzc3LjUgNDIyLjVRMzQxIDQ0NCAyOTcgNDQ0UTI1NSA0NDQgMjE3LjUgNDIyLjVRMTgwIDQwMSAxNTcuNSAzNTguNVExMzUgMzE2IDEzNSAyNTJRMTM1IDE4OSAxNTcuNSAxNDYuMFExODAgMTAzIDIxNi41IDgxLjVRMjUzIDYwIDI5NiA2MFoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgzOTYzIDApIiBkPSJNNzUgMFY3MDBIMTczTDQyMCAyMTFMNjY4IDcwMEg3NjdWMEg2ODNWNTUwTDQ1MiA5OEgzODlMMTU5IDU0OFYwWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ4MTMgMCkiIGQ9Ik0yOTEgLTEyUTIyMCAtMTIgMTY1LjUgMjEuMFExMTEgNTQgODAuMCAxMTMuNVE0OSAxNzMgNDkgMjUyUTQ5IDMzMiA3OS41IDM5MS4wUTExMCA0NTAgMTY1LjUgNDgzLjBRMjIxIDUxNiAyOTMgNTE2UTM2NyA1MTYgNDE4LjUgNDgzLjBRNDcwIDQ1MCA0OTcuNSAzOTYuNVE1MjUgMzQzIDUyNSAyNzlRNTI1IDI2OSA1MjUuMCAyNTguMFE1MjUgMjQ3IDUyNCAyMzNIMTEyVjI5OEg0NDNRNDQwIDM2NyAzOTcuNSA0MDYuMFEzNTUgNDQ1IDI5MSA0NDVRMjQ4IDQ0NSAyMTEuNSA0MjUuNVExNzUgNDA2IDE1My4wIDM2OC41UTEzMSAzMzEgMTMxIDI3NVYyNDdRMTMxIDE4NSAxNTMuNSAxNDMuMFExNzYgMTAxIDIxMi41IDgwLjBRMjQ5IDU5IDI5MSA1OVEzNDQgNTkgMzc4LjUgODIuNVE0MTMgMTA2IDQyOCAxNDZINTExUTQ5OSAxMDEgNDY5LjAgNjUuMFE0MzkgMjkgMzk0LjUgOC41UTM1MCAtMTIgMjkxIC0xMloiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1MzczIDApIiBkPSJNMjY4IDBRMjIzIDAgMTkwLjAgMTQuMFExNTcgMjggMTM5LjUgNjEuNVExMjIgOTUgMTIyIDE1MlY0MzNIMzRWNTA0SDEyMkwxMzMgNjI2SDIwNlY1MDRIMzUyVjQzM0gyMDZWMTUyUTIwNiAxMDUgMjI1LjAgODguNVEyNDQgNzIgMjkyIDcySDM0NlYwWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDU3NjAgMCkiIGQ9Ik0yOTEgLTEyUTIyMCAtMTIgMTY1LjUgMjEuMFExMTEgNTQgODAuMCAxMTMuNVE0OSAxNzMgNDkgMjUyUTQ5IDMzMiA3OS41IDM5MS4wUTExMCA0NTAgMTY1LjUgNDgzLjBRMjIxIDUxNiAyOTMgNTE2UTM2NyA1MTYgNDE4LjUgNDgzLjBRNDcwIDQ1MCA0OTcuNSAzOTYuNVE1MjUgMzQzIDUyNSAyNzlRNTI1IDI2OSA1MjUuMCAyNTguMFE1MjUgMjQ3IDUyNCAyMzNIMTEyVjI5OEg0NDNRNDQwIDM2NyAzOTcuNSA0MDYuMFEzNTUgNDQ1IDI5MSA0NDVRMjQ4IDQ0NSAyMTEuNSA0MjUuNVExNzUgNDA2IDE1My4wIDM2OC41UTEzMSAzMzEgMTMxIDI3NVYyNDdRMTMxIDE4NSAxNTMuNSAxNDMuMFExNzYgMTAxIDIxMi41IDgwLjBRMjQ5IDU5IDI5MSA1OVEzNDQgNTkgMzc4LjUgODIuNVE0MTMgMTA2IDQyOCAxNDZINTExUTQ5OSAxMDEgNDY5LjAgNjUuMFE0MzkgMjkgMzk0LjUgOC41UTM1MCAtMTIgMjkxIC0xMloiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2MzM3IDApIiBkPSJNMjk1IC0xMlEyMjUgLTEyIDE2OS4wIDIwLjVRMTEzIDUzIDgxLjAgMTEyLjVRNDkgMTcyIDQ5IDI1MVE0OSAzMzIgODEuNSAzOTEuNVExMTQgNDUxIDE3MC41IDQ4My41UTIyNyA1MTYgMjk3IDUxNlEzNjkgNTE2IDQyNC41IDQ4My41UTQ4MCA0NTEgNTEyLjUgMzkxLjVRNTQ1IDMzMiA1NDUgMjUyUTU0NSAxNzIgNTEyLjAgMTEyLjVRNDc5IDUzIDQyMy4wIDIwLjVRMzY3IC0xMiAyOTUgLTEyWk0yOTYgNjBRMzM5IDYwIDM3Ni4wIDgxLjVRNDEzIDEwMyA0MzYuMCAxNDYuMFE0NTkgMTg5IDQ1OSAyNTJRNDU5IDMxNiA0MzYuNSAzNTguNVE0MTQgNDAxIDM3Ny41IDQyMi41UTM0MSA0NDQgMjk3IDQ0NFEyNTUgNDQ0IDIxNy41IDQyMi41UTE4MCA0MDEgMTU3LjUgMzU4LjVRMTM1IDMxNiAxMzUgMjUyUTEzNSAxODkgMTU3LjUgMTQ2LjBRMTgwIDEwMyAyMTYuNSA4MS41UTI1MyA2MCAyOTYgNjBaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNjkzOSAwKSIgZD0iTTcwIDBWNTA0SDE0NkwxNTIgNDA4UTE2OSA0NDIgMTk1LjUgNDY2LjBRMjIyIDQ5MCAyNTkuNSA1MDMuMFEyOTcgNTE2IDM0NSA1MTZWNDI4SDMxNFEyODIgNDI4IDI1My4wIDQxOS41UTIyNCA0MTEgMjAxLjUgMzkyLjBRMTc5IDM3MyAxNjYuNSAzNDAuNVExNTQgMzA4IDE1NCAyNjBWMFoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg3Mjk5IDApIiBkPSJNMjk1IC0xMlEyMjUgLTEyIDE2OS4wIDIwLjVRMTEzIDUzIDgxLjAgMTEyLjVRNDkgMTcyIDQ5IDI1MVE0OSAzMzIgODEuNSAzOTEuNVExMTQgNDUxIDE3MC41IDQ4My41UTIyNyA1MTYgMjk3IDUxNlEzNjkgNTE2IDQyNC41IDQ4My41UTQ4MCA0NTEgNTEyLjUgMzkxLjVRNTQ1IDMzMiA1NDUgMjUyUTU0NSAxNzIgNTEyLjAgMTEyLjVRNDc5IDUzIDQyMy4wIDIwLjVRMzY3IC0xMiAyOTUgLTEyWk0yOTYgNjBRMzM5IDYwIDM3Ni4wIDgxLjVRNDEzIDEwMyA0MzYuMCAxNDYuMFE0NTkgMTg5IDQ1OSAyNTJRNDU5IDMxNiA0MzYuNSAzNTguNVE0MTQgNDAxIDM3Ny41IDQyMi41UTM0MSA0NDQgMjk3IDQ0NFEyNTUgNDQ0IDIxNy41IDQyMi41UTE4MCA0MDEgMTU3LjUgMzU4LjVRMTM1IDMxNiAxMzUgMjUyUTEzNSAxODkgMTU3LjUgMTQ2LjBRMTgwIDEwMyAyMTYuNSA4MS41UTI1MyA2MCAyOTYgNjBaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNzkwMSAwKSIgZD0iTTcwIDBWNzIwSDE1NFYwWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDgxMzMgMCkiIGQ9Ik0yOTUgLTEyUTIyNSAtMTIgMTY5LjAgMjAuNVExMTMgNTMgODEuMCAxMTIuNVE0OSAxNzIgNDkgMjUxUTQ5IDMzMiA4MS41IDM5MS41UTExNCA0NTEgMTcwLjUgNDgzLjVRMjI3IDUxNiAyOTcgNTE2UTM2OSA1MTYgNDI0LjUgNDgzLjVRNDgwIDQ1MSA1MTIuNSAzOTEuNVE1NDUgMzMyIDU0NSAyNTJRNTQ1IDE3MiA1MTIuMCAxMTIuNVE0NzkgNTMgNDIzLjAgMjAuNVEzNjcgLTEyIDI5NSAtMTJaTTI5NiA2MFEzMzkgNjAgMzc2LjAgODEuNVE0MTMgMTAzIDQzNi4wIDE0Ni4wUTQ1OSAxODkgNDU5IDI1MlE0NTkgMzE2IDQzNi41IDM1OC41UTQxNCA0MDEgMzc3LjUgNDIyLjVRMzQxIDQ0NCAyOTcgNDQ0UTI1NSA0NDQgMjE3LjUgNDIyLjVRMTgwIDQwMSAxNTcuNSAzNTguNVExMzUgMzE2IDEzNSAyNTJRMTM1IDE4OSAxNTcuNSAxNDYuMFExODAgMTAzIDIxNi41IDgxLjVRMjUzIDYwIDI5NiA2MFpNMjAwIDU0NyAxOTEgNjA3IDM5MiA3MzUgNDA0IDY2M1oiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg4NzE0IDApIiBkPSJNMjY5IC0yMzJRMjAxIC0yMzIgMTQ4LjUgLTIxNC41UTk2IC0xOTcgNjcuMCAtMTYxLjBRMzggLTEyNSAzOCAtNzJRMzggLTQ5IDQ3LjUgLTIzLjBRNTcgMyA4MC41IDI4LjBRMTA0IDUzIDE0NyA3M0wyMDUgMzlRMTUyIDE3IDEzNi4wIC0xMS41UTEyMCAtNDAgMTIwIC02NFExMjAgLTk3IDEzOS4wIC0xMTkuMFExNTggLTE0MSAxOTIuMCAtMTUyLjBRMjI2IC0xNjMgMjY5IC0xNjNRMzEyIC0xNjMgMzQzLjAgLTE1MS4wUTM3NCAtMTM5IDM5MS4wIC0xMTcuMFE0MDggLTk1IDQwOCAtNjVRNDA4IC0zMCAzODIuMCAtNi41UTM1NiAxNyAyODMgMjFRMjI0IDI1IDE4NC4wIDMyLjBRMTQ0IDM5IDExOC4wIDQ4LjVROTIgNTggNzQuNSA3MC4wUTU3IDgyIDQzIDk1VjExOEwxNDAgMjE0TDIxMyAxODhMMTEzIDk4TDEyNiAxMzNRMTM3IDEyNSAxNDcuMCAxMTguMFExNTcgMTExIDE3NC4wIDEwNi4wUTE5MSAxMDEgMjIxLjUgOTcuMFEyNTIgOTMgMzAyIDg5UTM3MSA4NCA0MTIuNSA2NS4wUTQ1NCA0NiA0NzIuNSAxNC4wUTQ5MSAtMTggNDkxIC02MlE0OTEgLTEwNSA0NjcuNSAtMTQzLjVRNDQ0IC0xODIgMzk1LjAgLTIwNy4wUTM0NiAtMjMyIDI2OSAtMjMyWk0yNjggMTU4UTIwNSAxNTggMTYwLjUgMTgyLjBRMTE2IDIwNiA5My4wIDI0Ni41UTcwIDI4NyA3MCAzMzdRNzAgMzg3IDkzLjUgNDI3LjBRMTE3IDQ2NyAxNjEuMCA0OTEuNVEyMDUgNTE2IDI2OCA1MTZRMzMxIDUxNiAzNzUuMCA0OTEuNVE0MTkgNDY3IDQ0Mi4wIDQyNy4wUTQ2NSAzODcgNDY1IDMzN1E0NjUgMjg3IDQ0Mi4wIDI0Ni41UTQxOSAyMDYgMzc1LjAgMTgyLjBRMzMxIDE1OCAyNjggMTU4Wk0yNjggMjI3UTMyMiAyMjcgMzUzLjAgMjU1LjBRMzg0IDI4MyAzODQgMzM3UTM4NCAzOTAgMzUzLjAgNDE4LjBRMzIyIDQ0NiAyNjggNDQ2UTIxNSA0NDYgMTgyLjUgNDE4LjBRMTUwIDM5MCAxNTAgMzM3UTE1MCAyODMgMTgyLjAgMjU1LjBRMjE0IDIyNyAyNjggMjI3Wk0zNTAgNDMzIDMyNSA1MDRINTMxVjQ0MVoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg5MjgxIDApIiBkPSJNNzggMFY1MDRIMTYyVjBaTTEyMCA2MTFROTUgNjExIDc4LjUgNjI3LjVRNjIgNjQ0IDYyIDY2OVE2MiA2OTQgNzguNSA3MDkuNVE5NSA3MjUgMTIwIDcyNVExNDQgNzI1IDE2MS4wIDcwOS41UTE3OCA2OTQgMTc4IDY2OVExNzggNjQ0IDE2MS4wIDYyNy41UTE0NCA2MTEgMTIwIDYxMVoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSg5NTMwIDApIiBkPSJNMjk3IC0xMlEyMjYgLTEyIDE2OS41IDIxLjBRMTEzIDU0IDgxLjAgMTEzLjVRNDkgMTczIDQ5IDI1MVE0OSAzMzEgODEuMCAzOTAuMFExMTMgNDQ5IDE2OS41IDQ4Mi41UTIyNiA1MTYgMjk3IDUxNlEzODcgNTE2IDQ0Ny4wIDQ2OS41UTUwNyA0MjMgNTIzIDM0NUg0MzdRNDI3IDM5MiAzODguMCA0MTguMFEzNDkgNDQ0IDI5NiA0NDRRMjUzIDQ0NCAyMTYuMCA0MjIuNVExNzkgNDAxIDE1Ny4wIDM1OC4wUTEzNSAzMTUgMTM1IDI1MlExMzUgMjA1IDE0OC4wIDE2OC41UTE2MSAxMzIgMTgzLjAgMTA4LjBRMjA1IDg0IDIzNC41IDcxLjVRMjY0IDU5IDI5NiA1OVEzMzIgNTkgMzYxLjAgNzAuNVEzOTAgODIgNDEwLjAgMTA1LjBRNDMwIDEyOCA0MzcgMTU5SDUyM1E1MDcgODMgNDQ2LjUgMzUuNVEzODYgLTEyIDI5NyAtMTJaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTAxMTEgMCkiIGQ9Ik0yMzQgLTEyUTE3MyAtMTIgMTMyLjAgOS41UTkxIDMxIDcxLjAgNjYuNVE1MSAxMDIgNTEgMTQ0UTUxIDE5NSA3Ny41IDIzMC41UTEwNCAyNjYgMTUyLjUgMjg0LjVRMjAxIDMwMyAyNjcgMzAzSDQwMFE0MDAgMzUwIDM4NS41IDM4MS41UTM3MSA0MTMgMzQzLjUgNDI5LjBRMzE2IDQ0NSAyNzUgNDQ1UTIyNyA0NDUgMTkyLjAgNDIxLjBRMTU3IDM5NyAxNDkgMzUwSDYzUTY5IDQwNCA5OS41IDQ0MC41UTEzMCA0NzcgMTc3LjAgNDk2LjVRMjI0IDUxNiAyNzUgNTE2UTM0NSA1MTYgMzkxLjUgNDkwLjVRNDM4IDQ2NSA0NjEuMCA0MTkuNVE0ODQgMzc0IDQ4NCAzMTJWMEg0MDlMNDA0IDg5UTM5NCA2OCAzNzguNSA0OS41UTM2MyAzMSAzNDIuMCAxNy41UTMyMSA0IDI5NC41IC00LjBRMjY4IC0xMiAyMzQgLTEyWk0yNDcgNTlRMjgyIDU5IDMxMC41IDczLjVRMzM5IDg4IDM1OS4wIDExMy41UTM3OSAxMzkgMzg5LjUgMTcwLjBRNDAwIDIwMSA0MDAgMjM1VjIzOEgyNzRRMjI1IDIzOCAxOTUuMCAyMjYuNVExNjUgMjE1IDE1Mi4wIDE5NC41UTEzOSAxNzQgMTM5IDE0OFExMzkgMTIxIDE1MS41IDEwMS4wUTE2NCA4MSAxODguNSA3MC4wUTIxMyA1OSAyNDcgNTlaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTA5NDkgMCkiIGQ9Ik0yOTIgLTEyUTIxOSAtMTIgMTY0LjAgMjIuNVExMDkgNTcgNzkuMCAxMTcuMFE0OSAxNzcgNDkgMjUzUTQ5IDMyOSA3OS4wIDM4OC41UTEwOSA0NDggMTY0LjUgNDgyLjBRMjIwIDUxNiAyOTMgNTE2UTM1NSA1MTYgNDAxLjUgNDkxLjBRNDQ4IDQ2NiA0NzMgNDIxVjcyMEg1NTdWMEg0ODFMNDc0IDgzUTQ1OCA1OCA0MzMuMCAzNi41UTQwOCAxNSAzNzMuMCAxLjVRMzM4IC0xMiAyOTIgLTEyWk0zMDIgNjFRMzUyIDYxIDM5MC4wIDg1LjBRNDI4IDEwOSA0NDkuMCAxNTEuNVE0NzAgMTk0IDQ3MCAyNTJRNDcwIDMwOSA0NDkuMCAzNTIuMFE0MjggMzk1IDM5MC4wIDQxOS4wUTM1MiA0NDMgMzAyIDQ0M1EyNTMgNDQzIDIxNS4wIDQxOS4wUTE3NyAzOTUgMTU2LjAgMzUyLjBRMTM1IDMwOSAxMzUgMjUyUTEzNSAxOTQgMTU2LjAgMTUxLjVRMTc3IDEwOSAyMTUuMCA4NS4wUTI1MyA2MSAzMDIgNjFaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTE1ODUgMCkiIGQ9Ik0yOTEgLTEyUTIyMCAtMTIgMTY1LjUgMjEuMFExMTEgNTQgODAuMCAxMTMuNVE0OSAxNzMgNDkgMjUyUTQ5IDMzMiA3OS41IDM5MS4wUTExMCA0NTAgMTY1LjUgNDgzLjBRMjIxIDUxNiAyOTMgNTE2UTM2NyA1MTYgNDE4LjUgNDgzLjBRNDcwIDQ1MCA0OTcuNSAzOTYuNVE1MjUgMzQzIDUyNSAyNzlRNTI1IDI2OSA1MjUuMCAyNTguMFE1MjUgMjQ3IDUyNCAyMzNIMTEyVjI5OEg0NDNRNDQwIDM2NyAzOTcuNSA0MDYuMFEzNTUgNDQ1IDI5MSA0NDVRMjQ4IDQ0NSAyMTEuNSA0MjUuNVExNzUgNDA2IDE1My4wIDM2OC41UTEzMSAzMzEgMTMxIDI3NVYyNDdRMTMxIDE4NSAxNTMuNSAxNDMuMFExNzYgMTAxIDIxMi41IDgwLjBRMjQ5IDU5IDI5MSA1OVEzNDQgNTkgMzc4LjUgODIuNVE0MTMgMTA2IDQyOCAxNDZINTExUTQ5OSAxMDEgNDY5LjAgNjUuMFE0MzkgMjkgMzk0LjUgOC41UTM1MCAtMTIgMjkxIC0xMloiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMjQ0NyAwKSIgZD0iTTc1IDBWNzAwSDMwMVEzODMgNzAwIDQzNS4wIDY3Mi41UTQ4NyA2NDUgNTEyLjAgNTk5LjBRNTM3IDU1MyA1MzcgNDk1UTUzNyA0MzkgNTExLjUgMzkyLjBRNDg2IDM0NSA0MzMuMCAzMTcuMFEzODAgMjg5IDI5NyAyODlIMTU5VjBaTTQ0NSAwIDI5MSAzMTNIMzg1TDU0NCAwWk0xNTkgMzU1SDI5NVEzNzUgMzU1IDQxMi41IDM5NC4wUTQ1MCA0MzMgNDUwIDQ5NFE0NTAgNTU2IDQxMy41IDU5Mi41UTM3NyA2MjkgMjk0IDYyOUgxNTlaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTMwMzYgMCkiIGQ9Ik0yMzQgLTEyUTE3MyAtMTIgMTMyLjAgOS41UTkxIDMxIDcxLjAgNjYuNVE1MSAxMDIgNTEgMTQ0UTUxIDE5NSA3Ny41IDIzMC41UTEwNCAyNjYgMTUyLjUgMjg0LjVRMjAxIDMwMyAyNjcgMzAzSDQwMFE0MDAgMzUwIDM4NS41IDM4MS41UTM3MSA0MTMgMzQzLjUgNDI5LjBRMzE2IDQ0NSAyNzUgNDQ1UTIyNyA0NDUgMTkyLjAgNDIxLjBRMTU3IDM5NyAxNDkgMzUwSDYzUTY5IDQwNCA5OS41IDQ0MC41UTEzMCA0NzcgMTc3LjAgNDk2LjVRMjI0IDUxNiAyNzUgNTE2UTM0NSA1MTYgMzkxLjUgNDkwLjVRNDM4IDQ2NSA0NjEuMCA0MTkuNVE0ODQgMzc0IDQ4NCAzMTJWMEg0MDlMNDA0IDg5UTM5NCA2OCAzNzguNSA0OS41UTM2MyAzMSAzNDIuMCAxNy41UTMyMSA0IDI5NC41IC00LjBRMjY4IC0xMiAyMzQgLTEyWk0yNDcgNTlRMjgyIDU5IDMxMC41IDczLjVRMzM5IDg4IDM1OS4wIDExMy41UTM3OSAxMzkgMzg5LjUgMTcwLjBRNDAwIDIwMSA0MDAgMjM1VjIzOEgyNzRRMjI1IDIzOCAxOTUuMCAyMjYuNVExNjUgMjE1IDE1Mi4wIDE5NC41UTEzOSAxNzQgMTM5IDE0OFExMzkgMTIxIDE1MS41IDEwMS4wUTE2NCA4MSAxODguNSA3MC4wUTIxMyA1OSAyNDcgNTlaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTM1ODkgMCkiIGQ9Ik03MCAwVjUwNEgxNDZMMTUwIDQxNlExNzQgNDYzIDIxOC41IDQ4OS41UTI2MyA1MTYgMzIwIDUxNlEzNzkgNTE2IDQyMi4wIDQ5Mi41UTQ2NSA0NjkgNDg5LjAgNDIxLjVRNTEzIDM3NCA1MTMgMzAxVjBINDI5VjI5MlE0MjkgMzY4IDM5NS41IDQwNi4wUTM2MiA0NDQgMzAxIDQ0NFEyNTkgNDQ0IDIyNi4wIDQyMy41UTE5MyA0MDMgMTczLjUgMzY0LjVRMTU0IDMyNiAxNTQgMjY5VjBaIi8+PHBhdGggdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTQxNzIgMCkiIGQ9Ik03MCAwVjcyMEgxNTRWNDE5UTE3OSA0NjQgMjI0LjUgNDkwLjBRMjcwIDUxNiAzMjQgNTE2UTM4MiA1MTYgNDI1LjAgNDkyLjVRNDY4IDQ2OSA0OTEuMCA0MjEuMFE1MTQgMzczIDUxNCAzMDBWMEg0MzFWMjkxUTQzMSAzNjcgMzk5LjAgNDA1LjVRMzY3IDQ0NCAzMDYgNDQ0UTI2MyA0NDQgMjI4LjUgNDIzLjBRMTk0IDQwMiAxNzQuMCAzNjMuMFExNTQgMzI0IDE1NCAyNjdWMFoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxNDc1NiAwKSIgZD0iTTIzNCAtMTJRMTczIC0xMiAxMzIuMCA5LjVROTEgMzEgNzEuMCA2Ni41UTUxIDEwMiA1MSAxNDRRNTEgMTk1IDc3LjUgMjMwLjVRMTA0IDI2NiAxNTIuNSAyODQuNVEyMDEgMzAzIDI2NyAzMDNINDAwUTQwMCAzNTAgMzg1LjUgMzgxLjVRMzcxIDQxMyAzNDMuNSA0MjkuMFEzMTYgNDQ1IDI3NSA0NDVRMjI3IDQ0NSAxOTIuMCA0MjEuMFExNTcgMzk3IDE0OSAzNTBINjNRNjkgNDA0IDk5LjUgNDQwLjVRMTMwIDQ3NyAxNzcuMCA0OTYuNVEyMjQgNTE2IDI3NSA1MTZRMzQ1IDUxNiAzOTEuNSA0OTAuNVE0MzggNDY1IDQ2MS4wIDQxOS41UTQ4NCAzNzQgNDg0IDMxMlYwSDQwOUw0MDQgODlRMzk0IDY4IDM3OC41IDQ5LjVRMzYzIDMxIDM0Mi4wIDE3LjVRMzIxIDQgMjk0LjUgLTQuMFEyNjggLTEyIDIzNCAtMTJaTTI0NyA1OVEyODIgNTkgMzEwLjUgNzMuNVEzMzkgODggMzU5LjAgMTEzLjVRMzc5IDEzOSAzODkuNSAxNzAuMFE0MDAgMjAxIDQwMCAyMzVWMjM4SDI3NFEyMjUgMjM4IDE5NS4wIDIyNi41UTE2NSAyMTUgMTUyLjAgMTk0LjVRMTM5IDE3NCAxMzkgMTQ4UTEzOSAxMjEgMTUxLjUgMTAxLjBRMTY0IDgxIDE4OC41IDcwLjBRMjEzIDU5IDI0NyA1OVoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxNTMwOSAwKSIgZD0iTTI5MiAtMTJRMjE5IC0xMiAxNjQuMCAyMi41UTEwOSA1NyA3OS4wIDExNy4wUTQ5IDE3NyA0OSAyNTNRNDkgMzI5IDc5LjAgMzg4LjVRMTA5IDQ0OCAxNjQuNSA0ODIuMFEyMjAgNTE2IDI5MyA1MTZRMzU1IDUxNiA0MDEuNSA0OTEuMFE0NDggNDY2IDQ3MyA0MjFWNzIwSDU1N1YwSDQ4MUw0NzQgODNRNDU4IDU4IDQzMy4wIDM2LjVRNDA4IDE1IDM3My4wIDEuNVEzMzggLTEyIDI5MiAtMTJaTTMwMiA2MVEzNTIgNjEgMzkwLjAgODUuMFE0MjggMTA5IDQ0OS4wIDE1MS41UTQ3MCAxOTQgNDcwIDI1MlE0NzAgMzA5IDQ0OS4wIDM1Mi4wUTQyOCAzOTUgMzkwLjAgNDE5LjBRMzUyIDQ0MyAzMDIgNDQzUTI1MyA0NDMgMjE1LjAgNDE5LjBRMTc3IDM5NSAxNTYuMCAzNTIuMFExMzUgMzA5IDEzNSAyNTJRMTM1IDE5NCAxNTYuMCAxNTEuNVExNzcgMTA5IDIxNS4wIDg1LjBRMjUzIDYxIDMwMiA2MVoiLz48cGF0aCB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxNTk0NSAwKSIgZD0iTTI5NSAtMTJRMjI1IC0xMiAxNjkuMCAyMC41UTExMyA1MyA4MS4wIDExMi41UTQ5IDE3MiA0OSAyNTFRNDkgMzMyIDgxLjUgMzkxLjVRMTE0IDQ1MSAxNzAuNSA0ODMuNVEyMjcgNTE2IDI5NyA1MTZRMzY5IDUxNiA0MjQuNSA0ODMuNVE0ODAgNDUxIDUxMi41IDM5MS41UTU0NSAzMzIgNTQ1IDI1MlE1NDUgMTcyIDUxMi4wIDExMi41UTQ3OSA1MyA0MjMuMCAyMC41UTM2NyAtMTIgMjk1IC0xMlpNMjk2IDYwUTMzOSA2MCAzNzYuMCA4MS41UTQxMyAxMDMgNDM2LjAgMTQ2LjBRNDU5IDE4OSA0NTkgMjUyUTQ1OSAzMTYgNDM2LjUgMzU4LjVRNDE0IDQwMSAzNzcuNSA0MjIuNVEzNDEgNDQ0IDI5NyA0NDRRMjU1IDQ0NCAyMTcuNSA0MjIuNVExODAgNDAxIDE1Ny41IDM1OC41UTEzNSAzMTYgMTM1IDI1MlExMzUgMTg5IDE1Ny41IDE0Ni4wUTE4MCAxMDMgMjE2LjUgODEuNVEyNTMgNjAgMjk2IDYwWiIvPjxwYXRoIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE2NTQ3IDApIiBkPSJNMjYwIC0xMlExOTcgLTEyIDE1MC41IDkuMFExMDQgMzAgNzYuNSA2Ny41UTQ5IDEwNSA0MyAxNTZIMTI5UTEzNCAxMzAgMTUwLjAgMTA4LjBRMTY2IDg2IDE5My41IDcyLjVRMjIxIDU5IDI2MSA1OVEyOTYgNTkgMzE5LjAgNjkuNVEzNDIgODAgMzUzLjUgOTguMFEzNjUgMTE2IDM2NSAxMzdRMzY1IDE2OCAzNTAuNSAxODQuMFEzMzYgMjAwIDMwOC4wIDIwOS41UTI4MCAyMTkgMjQwIDIyNlEyMDcgMjMyIDE3NS4wIDI0Mi4wUTE0MyAyNTIgMTE4LjAgMjY4LjVROTMgMjg1IDc4LjUgMzA5LjBRNjQgMzMzIDY0IDM2OFE2NCA0MTEgODYuMCA0NDQuNVExMDggNDc4IDE0OS41IDQ5Ny4wUTE5MSA1MTYgMjQ2IDUxNlEzMjcgNTE2IDM3Ny4wIDQ3Ny4wUTQyNyA0MzggNDM2IDM2NEgzNTNRMzQ4IDQwMiAzMjAuNSA0MjMuNVEyOTMgNDQ1IDI0NSA0NDVRMTk4IDQ0NSAxNzMuNSA0MjYuMFExNDkgNDA3IDE0OSAzNzZRMTQ5IDM1NiAxNjIuNSAzNDAuNVExNzYgMzI1IDIwMi41IDMxNC4wUTIyOSAzMDMgMjY4IDI5NlEzMTggMjg3IDM1OS4wIDI3Mi4wUTQwMCAyNTcgNDI1LjUgMjI3LjVRNDUxIDE5OCA0NTEgMTQ0UTQ1MSA5NyA0MjcuNSA2Mi4wUTQwNCAyNyAzNjEuMCA3LjVRMzE4IC0xMiAyNjAgLTEyWiIvPjwvZz48L2c+PC9nPjwvc3ZnPg==">${demo?`<small class="demolabel">${t('Demo · Dados simulados','Demo · Simulated data')} · 17/12/26</small>`:''}`;
 const tools=`<div class="language" role="group" aria-label="${t('Idioma','Language')}"><button data-lang="pt" aria-pressed="${lang==='pt'}" lang="pt-PT">PT</button><button data-lang="en" aria-pressed="${lang==='en'}" lang="en">EN</button></div>`;
 const menu=`<button class="morebtn${firstNav.includes(page)?'':' current-more'}" data-menu aria-controls="v-drawer" aria-expanded="false">${t('Mais','More')}<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>`;
 const sub=groupedNav().map(([name,keys])=>`<section class="dirgroup"><div class="over">${name}</div>${keys.map(k=>go(k,navName(k))).join('')}</section>`).join('');
 const prompt=t('Procurar no site','Search the site');
 return `<a class="skip" href="#main-content">${t('Saltar para o conteúdo','Skip to content')}</a>
 <header class="mast"><div class="wrap topnav">${go('now',logo,{},'logolink')}<nav aria-label="${t('Principal','Main')}">${primary}</nav>${menu}<div class="top-options">${appearance()}${tools}</div></div>
 <div id="v-drawer" class="directory" hidden><div class="dirin"><div class="diredit"><input type="search" autocomplete="off" id="v-search" aria-label="${prompt}" placeholder="${prompt}…" aria-controls="v-results"><button class="symbol" data-menu aria-expanded="false" aria-label="${t('Fechar menu','Close menu')}">${lines('close')}</button></div>
 <nav id="v-overflow" aria-label="${t('Outras áreas','Other sections')}"><div class="pocket">${['radar','records','reports'].map(k=>go(k)).join('')}</div>
 <div class="dirbody">${sub}</div>${extra?`<div class="dirplus">${extra}</div>`:''}</nav><nav id="v-results" hidden aria-label="${prompt}" aria-live="polite"></nav></div></div></header>
 <div class="wrap" id="v-banners" aria-live="polite"></div><main class="wrap" tabindex="-1" id="main-content"></main>
 <nav class="mobnav" aria-label="${t('Acesso rápido','Quick access')}">${mobile}<button data-menu aria-controls="v-drawer" aria-expanded="false">${lines('menu')}<span>Menu</span></button></nav>
 <footer class="bottom"><div class="wrap"><div>${go('now',`<img class="brand" alt="Meteo Beira Douro" src="${asset('marca/marca-horizontal-branco.svg')}">`)}<small>Ranhados · Mêda · 4.3.1</small></div><nav>${go('station')}${go('status')}${go('data')}${go('contact')}${go('privacy')}</nav><details id="v-visits" hidden></details></div></footer>`;
}
function searchSite(text){
 const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const query=plain(text),terms=query.split(/\s+/),all=[];
 const add=(k,name,p={},group='',alias='')=>{const title=plain(name),whole=plain([group,name,alias].join(' '));if(terms.every(v=>whole.includes(v)))all.push({k,p,name,group,score:title===query?0:title.startsWith(query)?1:title.includes(query)?2:3})};
 const synonyms={camera:'webcam imagem',skill:'modelos erro forecasts',status:'problema sensor',year:'calendário calendário dias',explore:'histórico leituras chart',events:'fenómenos tempestades storm',reports:'pdf boletim mensal anual sazonal report',forecast:'hora a hora modelos 15 dias',observatory:'vento rajadas',station:'ranhados meda'};
 for(const k of Object.keys(routes))add(k,navName(k),{},'',synonyms[k]);
 for(const [key,name] of climateSections())add('climate',name,{section:key},label('climate'),key==='hydro'?'chuva outubro':key==='waves'?'frio calor':'');
 for(const [g,[name,opts]] of Object.entries(recordOptions()))for(const m of opts)add('records',m.label,{group:g,metric:m.id},label('records')+' · '+name,g==='runs'?'duração consecutivos seguidos':'');
 for(const k of ['monthly','seasonal','annual'])add('reports',editionName(k),{kind:k},label('reports'),'pdf relatório');
 add('forecast',t('Hora a hora','Hourly'),{panel:'hourly'},label('forecast'));
 add('forecast',t('Modelos · 15 dias','Models · 15 days'),{panel:'models'},label('forecast'),'ifs gfs aifs icon arpege');
 return all.sort((a,b)=>a.score-b.score).slice(0,7).map(r=>go(r.k,`<b>${esc(r.name)}</b><small>${esc(r.group)} ↗</small>`,r.p)).join('')||`<p>${t('Sem resultados. Experimenta «chuva» ou «máxima».','No matches. Try “rain” or “high”.')}</p>`;
}
let menuOpener=null;
function toggleMenu(force,origin){
 const el=$('#v-drawer');if(!el)return;
 const open=force??el.hidden;if(open===!el.hidden)return;
 el.hidden=!open;$$('[data-menu]').forEach(x=>x.setAttribute('aria-expanded',String(open)));
 if(open){
  menuOpener=origin;
  const input=$('#v-search');input.value='';$('#v-results').hidden=true;$('#v-overflow').hidden=false;
  el.scrollTop=0;
  if(window.innerWidth>930||origin?.matches?.(':focus-visible'))input.focus({preventScroll:true});
  else $('.diredit button')?.focus({preventScroll:true});
 }else if(origin)menuOpener?.focus({preventScroll:true});
}


async function messages(turn){
 const [warnings,st]=await Promise.all([get(api('warnings'),60000),get(api('status'),60000)]);
 if(turn!==epoch)return;
 visitorCounter(st?.stale?null:st?.visits);
 const status=$('.service'),ok=st?.overall;
 if(status){status.dataset.status=choice(ok,['ok','attention','critical'],'unknown');$('span',status).textContent=ok==='ok'?t('Estação OK','Station OK'):statusText(ok)}
 const lvl={red:t('Vermelho','Red'),orange:t('Laranja','Orange'),yellow:t('Amarelo','Yellow')};
 const active=(warnings?.warnings||[]).filter(w=>Object.hasOwn(lvl,w.level)&&(!w.endTime||!(Date.parse(w.endTime)<+now())));
 const order={red:3,orange:2,yellow:1};active.sort((a,b)=>order[b.level]-order[a.level]);
 const warn=active.map(w=>`<details class="notice ${w.level}"><summary>IPMA · ${lvl[w.level]} · ${esc(w.type)} · ${esc(warnings.area_name||'Guarda')} ${w.endTime?' · '+timestamp(w.endTime):''}${warnings.stale?t(' · Em cache',' · Cached'):''}</summary><p>${w.startTime?timestamp(w.startTime):''} – ${w.endTime?timestamp(w.endTime):''}</p><p lang="pt-PT">${esc(w.text||w.description||'')}</p></details>`).join('');
 const storms=(warnings?.named_storms||[]).map(r=>`<div class="context"><b>${t('Sistema nomeado','Named storm')} · ${esc(r.name)}</b> · ${r.status==='active'?t('Período documentado','Documented period'):t('Próximas 48 h','Next 48 h')} · ${t('Nota da estação, sem nível de aviso IPMA.','Station note with no IPMA warning level.')} ${/^https:\/\/(?:www\.ipma\.pt|www\.aemet\.es|www\.meteofrance\.fr)\//.test(r.source_url||'')?`<a href="${safeUrl(r.source_url)}">${t('Fonte','Source')} ↗</a>`:''}</div>`).join('');
 const offline=!demo&&(!navigator.onLine||st?.stale);
 $('#v-banners').innerHTML=(offline?`<div class="context">${t('Últimos dados guardados. A informação pode estar desatualizada.','Saved data may be out of date.')}</div>`:'')+(!demo&&(!warnings||warnings.available===false||warnings.stale)&&!active.length?`<div class="context">${t('Avisos IPMA por atualizar.','IPMA warnings not up to date.')}</div>`:'')+warn+storms;
}
let remember='';
function patch(key,v){
 const reset=['metric','compare','period','from','to','lead','span','variable','mode','field','origin','model','year','day','kind','section','horizon','threshold','month','group','window','yearMode','season','measure','subject','family','sort','scale','basis','end','bucket','chart'].includes(key)?{a:'',i:'',r:'',l:'',hide:''}:{};
 if(page==='reports'&&['kind','year','month','season'].includes(key)){
   reset.i='';reset.a='';reset.l='';reset.r='';reset.chart='';
   if(key==='kind'){reset.year='';reset.month='';reset.season=''}
 }
 if(key==='group'){reset.metric='';reset.count='';reset.month='';reset.year=''}
 if(key==='metric'&&page==='records')reset.count='';
 if(key==='year'&&page==='year'&&isISO(params.day))reset.day=v+params.day.slice(4);
 if(key==='origin'&&v==='runs'&&params.model==='local')reset.model='best_match';
 if(key==='metric'&&params.compare===v)reset.compare='';
 if(page==='observatory'&&['year','month'].includes(key))reset.sector='';

 if(key==='model'&&page==='skill'&&v==='local')reset.origin='published';
 if(key==='period'&&v!=='custom'){reset.from='';reset.to=''}
 if(key==='day'&&!isISO(v))return;
 remember=key;
 urlSet({...reset,[key]:v},true,true);
}
async function draw(top=false){
 const id=++epoch;
 if(activeHref&&activeHref!==location.href)lastPage=activeHref;activeHref=location.href;
 repaint=null;controller?.abort();controller=new AbortController();observer?.disconnect();clearInterval(clock);clearInterval(warningClock);
 document.body.classList.remove('vlock');
 document.documentElement.lang=lang==='en'?'en':'pt-PT';document.title=label(page)+' — Meteo Beira Douro';
 const oldY=top?0:window.scrollY;
 const oldFocus=remember;remember='';
 const first=!rendered;
 if(!rendered){mount.innerHTML=chrome();$('#main-content').innerHTML=`<div class="empty" role="status">${t('A carregar…','Loading…')}</div>`}
 const main=$('#main-content');main?.setAttribute('aria-busy','true');
 let content,init;
 try{[content,init]=await (views[page]||serviceView)()}catch(e){console.error(e);content=head(label(page))+empty(t('Não foi possível carregar esta área.','Unable to load this section.'),go(page,t('Tentar de novo','Retry'),params,'pill'))}
 if(id!==epoch)return;
 rendered=true;mount.innerHTML=chrome();const el=$('#main-content');el.innerHTML=content;el.dataset.page=page;
 if(top)window.scrollTo(0,0);
 try{init?.()}catch(e){console.error(e);el.insertAdjacentHTML('beforeend',empty(t('Interação indisponível.','Interaction unavailable.'),go(page,t('Recarregar','Reload'),{},'pill')))}
 if(!top&&!$('#v-tip')?.textContent?.includes(t('Intervalo mais próximo','Closest interval')))window.scrollTo(0,oldY);
 if(oldFocus)$('[data-set="'+oldFocus+'"],[data-choose="'+oldFocus+'"][aria-pressed=true]')?.focus({preventScroll:true});
 if(!first&&top)el.focus({preventScroll:true});
 if(params.menu==='search'){
  urlSet({menu:''});
  toggleMenu(true,window.innerWidth>930?$('.topnav [data-menu]'):$('.mobnav [data-menu]'));
  $('#v-search')?.focus({preventScroll:true});
 }
 messages(id);
 if(!demo)warningClock=setInterval(()=>messages(id),180000);
 on($('#v-share'),'click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href);b.textContent=t('Endereço copiado','Link copied')}catch{window.prompt(t('Copia este endereço','Copy this link'),location.href)}});
}
mount.addEventListener('click',e=>{
 const a=e.target.closest('a[data-route]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();activate(a);return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.themeChoice){
   scheme=themeValue(b.dataset.themeChoice);kv.write('theme',scheme);setAppearance();dismissTheme(true);
 }
 else if(b.dataset.lang){const l=b.dataset.lang;kv.write('lang',l);lang=l;urlSet({},true)}
 else if(b.hasAttribute('data-menu'))toggleMenu(undefined,b);
 else if(b.dataset.choose)patch(b.dataset.choose,b.value);
});
mount.addEventListener('change',e=>{
 const {set:key,context}=e.target.dataset;
 if(context==='climate')visit('climate',{section:e.target.value});
 else if(context==='records')visit('records',{group:e.target.value});
 else if(key)patch(key,e.target.value)
});
mount.addEventListener('input',e=>{
 if(e.target.id!=='v-search')return;
 const query=e.target.value.trim(),out=$('#v-results');
 $('#v-overflow').hidden=!!query;out.hidden=!query;out.innerHTML=query?searchSite(query):'';
});
mount.addEventListener('keydown',e=>{
 if(e.target.id!=='v-search'||!e.target.value.trim())return;
 const link=$('#v-results a');if(link&&['Enter','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='Enter')activate(link);else link.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('#v-drawer,[data-menu]'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#v-drawer')?.hidden){toggleMenu(false,true)}});
document.addEventListener('click',e=>{if(!e.target.closest('#v-drawer,[data-menu]'))toggleMenu(false)});
setAppearance(false);
systemTheme?.addEventListener?.('change',()=>{if(scheme==='system')setAppearance()});
window.addEventListener('storage',e=>{if(e.key==='mbd4_theme'||e.key===null){scheme=themeValue(e.newValue);setAppearance()}});
for(const k of ['click','focusin'])document.addEventListener(k,e=>{if(!e.target.closest('#v-theme'))dismissTheme()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissTheme(true)});
window.addEventListener('popstate',()=>{readUrl();draw(true)});
window.addEventListener('online',()=>{local.clear();draw(false)});
window.addEventListener('offline',()=>{messages(epoch)});
if(!demo&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js?v=4.3.1',{scope:'/'}).catch(()=>{});
readUrl();draw(true);
})();

