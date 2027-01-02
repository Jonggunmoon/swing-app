{
/* ───── 기본 도구 ───── */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{say('이 핸드폰에 저장하지 못했어요');return false}};
const toast=$('toast');let tt;      /* 창 안으로 옮겨 다녀 창과 함께 지워질 수 있으므로 붙잡아 둔다 */
const say=t=>{const el=toast;el.textContent=t;const d=document.querySelector('dialog[open]');(d||document.body).append(el);clearTimeout(tt);tt=setTimeout(()=>el.textContent='',2800)};
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,NA='확인 불가';
const nn=v=>{const x=+String(v).replace(/[^\d.]/g,'');return x>0&&isFinite(x)?x:null};
const num=(v,k=0)=>Number(v).toLocaleString('ko-KR',{maximumFractionDigits:k});
const pct=(v,k=1)=>v==null?NA:`<span class="num ${v>0?'up':v<0?'down':''}">${v>0?'+':''}${Number(v).toFixed(k)}%</span>`;
const isUS=r=>r.mk==='us';
const cash=(us,v)=>v==null?NA:us?'$'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):num(Math.round(v))+'원';
const money=(r,v)=>cash(isUS(r),v);
const eok=v=>Math.abs(v)>=10000?num(v/10000,1)+'조 원':num(v,Math.abs(v)<10?1:0)+'억 원';                         /* 억 원 단위 숫자 */
const mil=v=>{const a=Math.abs(v);return a>=1e6?num(v/1e6,2)+'조 달러':a>=100?num(v/100,a<1000?1:0)+'억 달러':num(v*100)+'만 달러'};   /* 백만 달러 단위 숫자 */
const size=(r,v)=>v==null?NA:isUS(r)?mil(v):eok(v);
const josa=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<11172?c%28?a:b:/[013678LMNRlmnr]$/.test(w)?a:b)};
const nowDay=()=>{const n=new Date();return`${n.getFullYear()}${String(n.getMonth()+1).padStart(2,'0')}${String(n.getDate()).padStart(2,'0')}`};
const iso=t=>t?`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}`:'',md=t=>`${+t.slice(4,6)}월 ${+t.slice(6,8)}일`;
const ago=t=>{const d=Math.round((new Date(iso(nowDay()))-new Date(iso(t)))/864e5);return d<=0?`오늘 ${t.slice(8,10)}:${t.slice(10,12)}`:d===1?'어제':d<7?`${d}일 전`:(t.slice(0,4)===nowDay().slice(0,4)?'':t.slice(0,4)+'년 ')+md(t)};
const pill=(k,t)=>`<span class="pill ${k}">${t}</span>`,LV={g:'좋음',n:'보통',b:'주의',x:'모름'};

/* ───── 자료 ───── */
const M={kr:null,us:null},X={kr:null,us:null},by={};            /* M 시장과 종목, X 뉴스·실적 */
let mk='kr',old=load('plus-v1',{}),fav=old.fav||{};
const store=()=>save('plus-v1',old={...old,fav});
/* 예전에 산 종목으로 적어 둔 것은 한 번만 관심 종목으로 옮긴다. 원래 기록은 핸드폰에 그대로 둔다 */
if(!old.moved){for(const c of Object.keys(load('swing-hold-v1',{})))fav[c]??={g:'기본'};old.moved=1;store()}
const meta=r=>M[r.mk].meta,info=r=>X[r.mk]?.[r.c]||{},INDEX=r=>isUS(r)?'S&P 500':'코스피';
/* 최근 60거래일 종가만 쓴다 */
const calc=r=>{const h=r.h||[],n=h.length,m=k=>avg(h.slice(-k));if(n>=60)r.z={m20:m(20),line:m(5)>m(20)&&m(20)>m(60),dd:(h[n-1]/Math.max(...h)-1)*100,turn:h[n-1]>m(20)&&h[n-6]<=avg(h.slice(-25,-5))}};
const median=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n?n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2:null};
/* 같은 업종의 가운데값. 다섯 곳이 안 되면 비교하지 않는다 */
let SEC={};const peers=r=>{const k=r.mk+r.s;if(!r.s||r.s==='ETF')return{};return SEC[k]??=(()=>{const L=M[r.mk].rows.filter(x=>x.s===r.s),of=f=>{const a=L.map(f).filter(v=>v!=null);return a.length>=5?median(a):null};return{L,m:of(x=>x.m),per:of(x=>info(x).per>0?info(x).per:null)}})()};
const market=r=>{const v=meta(r).index;return v?.length>=21?(v.at(-1)/v.at(-21)-1)*100:null};

/* ───── 숫자를 사람 말로 ───── */
const human=w=>{let m;
 if(w==='주봉 방향이 하락')return'몇 달째 내려가는 흐름이에요';if(w==='주봉 방향이 옆걸음')return'오르는 흐름이 아직 뚜렷하지 않아요';if(w.startsWith('주봉 방향이'))return'큰 흐름을 알기엔 자료가 부족해요';
 if(w==='20일 평균 아래')return'한 달 평균 가격보다 낮아 힘이 약해요';if(m=w.match(/^손익비 ([\d.]+)/))return+m[1]<1?'오를 자리보다 떨어질 자리가 더 넓어요':'오를 자리가 떨어질 자리의 2배가 안 돼요';
 if(w.startsWith('받쳐 주는'))return'떨어질 때 받쳐 줄 가격이 멀리 있어요';if(w.startsWith('아래에 받쳐'))return'떨어질 때 받쳐 줄 가격이 안 보여요';
 if(w.startsWith('RSI'))return'짧은 기간에 사려는 사람이 너무 몰렸어요';if(m=w.match(/^20일 평균보다 (\d+)%/))return`한 달 평균 가격보다 ${m[1]}% 비싸요`;if(m=w.match(/^5일 동안 (\d+)%/))return`5일 만에 ${m[1]}% 올랐어요`;
 return w.startsWith('시세가')?'상장한 지 얼마 안 돼 자료가 부족해요':w};
const earn=d=>{const q=d.q,a=q?.at(-1),mo=s=>+s.slice(0,4)*12+ +s.slice(4),b=a&&q.find(x=>Math.abs(mo(a[0])-mo(x[0])-12)<=1);   /* 꼭 1년 전 분기와 비교한다 */
 if(!a)return null;const name=`${+a[0].slice(4)}월에 끝난 분기`,p=a[2],o=b?.[2];
 if(o==null)return{k:p>0?'n':'b',t:p>0?'지난 분기에 이익을 냈어요':'지난 분기에 손해를 봤어요',name};
 if(p<=0)return{k:'b',t:o>0?'1년 전엔 이익이었는데 지난 분기엔 손해를 봤어요':'1년 전에 이어 지난 분기에도 손해를 봤어요',name};
 if(o<=0)return{k:'g',t:'1년 전 손해에서 이익으로 돌아섰어요',name,up:1};const g=(p/o-1)*100;
 return g>10?{k:'g',t:g>=300?'이익이 1년 전의 '+num(p/o,1)+'배로 늘었어요':`이익이 1년 전보다 ${g.toFixed(0)}% 늘었어요`,name,up:1}:g<-10?{k:'b',t:`이익이 1년 전보다 ${(-g).toFixed(0)}% 줄었어요`,name}:{k:'n',t:'이익이 1년 전과 비슷해요',name}};
const TAG=[['증자',/유상증자|전환사채|CB 발행|신주인수권/,'b'],['소송·조사',/소송|고발|압수수색|횡령|배임|과징금|검찰|제재|리콜/,'b'],['거래정지',/거래정지|상장폐지|관리종목/,'b'],['실적',/영업이익|매출|실적|흑자|적자|어닝|순이익/],['계약',/수주|공급계약|계약 체결|납품|수출/],['주주환원',/배당|자사주|소각/],['증권사 의견',/목표가|목표주가|투자의견|리포트/],['투자·인수',/인수|합병|지분|투자 유치/],['신제품',/출시|신제품|임상|품목허가/]];
const tagOf=n=>TAG.find(t=>t[1].test(n[0]));
/* 판단 재료 여섯 가지: [이름, 신호, 한 낱말, 한 문장, 자세히 볼 곳] */
const axes=r=>{const d=info(r),us=isUS(r),wait=!X[r.mk],e=earn(d),p=peers(r),x=d.per>0&&p.per?d.per/p.per:null,g=market(r),b=r.m!=null&&g!=null?r.m-g:null,w=d.w,pc=v=>Math.abs(v).toFixed(0);
 const na=wait?'불러오는 중이에요':'자료가 없어요',W={상승:['g','오르는 중','몇 달째 오르는 흐름이에요'],하락:['b','내리는 중','몇 달째 내려가는 흐름이에요'],옆걸음:['n','제자리','뚜렷한 방향 없이 오르내려요']}[r.wk]||['x','모름','큰 흐름은 자료가 부족해요'];
 const thin=us?r.amt<100:r.amt<50,etf=r.s==='ETF',n=Math.abs(r.lev||0),none=['x','없음','여러 종목이나 자산을 묶은 상품이라 따지지 않아요'];
 return[['흐름',...W,'s-ch'],
 ['회사 실적',...(etf?none:e?[e.k,{g:'좋아짐',n:'비슷',b:'나빠짐'}[e.k],e.t]:['x','모름',na]),'s-earn'],
 ['가격',...(etf?none:x==null?['x','모름',wait?na:d.per>0?'비교할 회사가 부족해요':'이익이 없어 비싼지 따지기 어려워요']:x<=.7?['g','싼 편','버는 돈에 비해 같은 업종보다 싸요']:x>=1.5?['b','비싼 편','버는 돈에 비해 같은 업종보다 비싸요']:['n','보통','같은 업종과 비슷한 가격이에요']),'s-price'],
 us?['거래',...(thin?['b','적음','거래가 적어 원하는 가격에 못 팔 수 있어요']:['g','활발','거래가 많아 사고팔기 쉬워요']),'s-num']
 :['큰손',...(!w?['x','모름',na]:w[0]>0&&w[1]>0?['g','사는 중','외국인과 기관이 함께 사고 있어요']:w[0]<0&&w[1]<0?['b','파는 중','외국인과 기관이 함께 팔고 있어요']:['n','엇갈림','외국인과 기관이 서로 다르게 움직여요']),'s-who'],
 ['시장보다',...(b==null?['x','모름','비교할 자료가 부족해요']:b>=3?['g','앞섬',`한 달 동안 ${INDEX(r)}보다 ${pc(b)}%p 더 좋았어요`]:b<=-3?['b','뒤처짐',`한 달 동안 ${INDEX(r)}보다 ${pc(b)}%p 뒤처졌어요`]:['n','비슷',`한 달 동안 ${INDEX(r)}와 비슷했어요`]),'s-cmp'],
 ['위험',...(r.lev?['b','큼',`하루 움직임의 ${r.lev<0?'반대로 ':''}${n}배로 움직이는 상품이에요. 오래 들고 있으면 손해가 커지기 쉬워요`]:etf?['n','보통','배수를 키운 상품은 아니에요. 그래도 담은 것이 내리면 같이 내려요']:us?['x','모름','미국 공시는 확인하지 못해요. 뉴스를 꼭 보세요']:r.ok==='제외'?['b','있음',r.why]:r.ok!=='통과'?['x','모름','위험 공시를 확인하지 못했어요']:r.warn?['b','확인',`살펴볼 공시: ${r.warn}`]:['g','없음','최근 위험한 공시가 없어요']),'s-news']]};
/* 한 종목의 결론, 좋은 점, 조심할 점 */
const read=r=>{const A=axes(r),d=info(r),us=isUS(r),why=(r.vw||[]).map(human),good=A.filter(a=>a[1]==='g'&&!(us&&a[0]==='거래')).map(a=>a[3]),bad=A.filter(a=>a[1]==='b').sort((a,b)=>(b[0]==='위험')-(a[0]==='위험')).map(a=>a[3]);let k,t,s;
 if(r.hi>=90&&r.v!=='추격 금지')good.push('1년 중 가장 높은 가격 근처예요. 힘이 센 편이에요');if(d.dv>=4)good.push(`배당이 많아요 (1년에 ${num(d.dv,1)}%)`);
 if(r.v==='추격 금지')bad.unshift(...why);else if(r.stop&&r.rr!=null&&r.rr<.8)bad.push('오를 자리보다 떨어질 자리가 더 넓어요');
 if(!us&&r.amt<50)bad.push('거래가 적어 원하는 가격에 못 팔 수 있어요');if(d.t&&d.t<r.p)bad.push('증권사 평균 목표가보다 이미 비싸요');
 if(!us&&r.ok==='제외')[k,t,s]=['b','위험해요',r.why];
 else if(r.v==='추격 금지')[k,t,s]=['b','너무 올랐어요','지금 따라 사면 비싸게 살 수 있어요'];
 else if(r.lev)[k,t,s]=['b','조심하세요',r.lev<0?`오르면 잃고, 내리면 ${-r.lev}배로 버는 상품이에요`:`하루에 ${r.lev}배로 오르내리는 상품이에요`];
 else if(r.sc&&r.ok!=='통과')[k,t,s]=['n','더 지켜봐요','위험 공시를 확인하지 못했어요'];
 else if(r.sc)[k,t,s]=[level(r),worst(r)?'피하면 좋은 순위예요':`${LEVEL[level(r)]} 순위예요`,`비슷한 순위였던 종목은 100개 중 ${r.sc[2]}개${r.sc[2]<50?'만':'가'} 올랐어요`];
 else if(us&&r.v==='진입 가능')[k,t,s]=['g','조건은 좋아요','오른다는 보장은 아니에요'];
 else if(r.v==='진입 가능'||r.v==='대기')[k,t,s]=['n','더 지켜봐요',why[0]&&r.v==='대기'?why[0]:r.ok==='통과'?'순위를 매기지 않는 종목이에요':'위험 공시를 확인하지 못했어요'];
 else[k,t,s]=['x','아직 몰라요','자료가 부족해요'];
 return{k,t,s,A,good,bad}};
/* 오를 가능성 점수 (win_model.py). sc = [점수, 순위, 과거에 오른 비율%, 코스피를 이긴 비율%, 오를 때 평균%, 내릴 때 평균%, 모두 합친 평균%]. 미국은 시험에 떨어져 점수가 없다 */
const HIGH=90,LOW=30,safe=r=>r.ok==='통과'&&!r.lev,level=r=>r.sc?(r.sc[0]>HIGH&&r.ok==='통과'?'g':r.sc[0]<=LOW?'b':'n'):'x',LEVEL={g:'앞쪽',n:'중간',b:'뒤쪽'},worst=r=>r.sc?.[0]<=10;   /* 순위는 확률이 아니므로 "오를 가능성"이라고 쓰지 않는다. 가장 쓸모 있는 것은 맨 뒤 10%를 피하는 것 */
const why=s=>(s||'').split(' / ').filter(Boolean);
const ring=(r,big)=>r.sc?`<span class="ring ${level(r)} ${big?'xl':''}" style="--v:${r.sc[0]}"><b class="num">${r.sc[1]}</b><small>위</small></span>`:'';
const tops=()=>(M.kr?.rows||[]).filter(r=>r.sc?.[0]>HIGH&&safe(r)).sort((a,b)=>a.sc[1]-b.sc[1]);
const ICON={g:'M5 12.5l4.5 4.5L19 7.5',n:'M7 12h10',b:'M12 6v7.5M12 17.6v.1',x:'M9.3 9.3a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.9M12 17.4v.1'};
const lamp=(k,big)=>`<span class="lamp ${k} ${big?'xl':''}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${ICON[k]}"/></svg></span>`;

/* ───── 현재가: 앱을 열 때와 보는 동안 TradingView 에서 받는다(최대 20분 늦음). 신호와 차트는 마지막으로 만든 자료 그대로 둔다 ─────
   보는 종목을 알리지 않도록 늘 전 종목을 한 번에 묻는다. 못 받으면 마지막 종가를 그대로 보여 준다 */
const ETF='ETF',isETF=r=>r.s===ETF,LIVE={kr:null,us:null},busy={};
const TILE={kr:{'코스피':'KRX:KOSPI','코스닥':'KRX:KOSDAQ','원/달러 환율':'FX_IDC:USDKRW'},us:{'S&P 500':'SP:SPX','나스닥':'NASDAQ:IXIC','반도체 지수':'NASDAQ:SOX','원/달러 환율':'FX_IDC:USDKRW'}};
/* 미국 정규장 밖의 가격 (swift 가 채운다) */
const quick=r=>r.rt&&Date.now()-r.rt<120000,extra=r=>r.ex?`<span class="ex">${r.ex.n} <b class="num">${money(r,r.ex.p)}</b> ${pct(r.ex.d)}<span class="sub"> ${r.ex.t}</span></span>`:'';
/* 실적일은 그 나라 날짜라 남은 날도 그 나라 오늘로 센다 */
const left=r=>r.er?Math.round((new Date(iso(r.er))-new Date(new Date().toLocaleDateString('sv',{timeZone:isUS(r)?'America/New_York':'Asia/Seoul'})))/864e5):-1;
/* 담은 뒤 성적: 담은 가격과 바로 비교하면 주식을 쪼갰을 때 반토막으로 보인다. 새 자료(쪼갠 것을 고친 종가)가 올 때마다 그사이 등락을 곱해 이어 간다. k = {d 어디까지 계산했는지, x 담은 뒤 몇 배} */
const chain=(f,h,D)=>{const at=d=>{const i=D.indexOf(d);return i<0?null:h.at(i-D.length)};let k=f.k;if(!k){const x=at(f.t)/f.p;if(!(x>.7&&x<1.43))return null;k={d:f.t,x}}const a=at(k.d);return a?{d:D.at(-1),x:k.x*h.at(-1)/a}:null};
const grow=()=>{let dirty=false;for(const c in fav){const f=fav[c],r=by[c];if(!r||!(f.p>0)||!f.t||f.k?.d===meta(r).date)continue;const k=chain(f,r.h||[],meta(r).days||[]);if(k){f.k=k;dirty=true}}if(dirty)store()};
const since=r=>{const f=fav[r.c],k=f?.k,h=r.h?.at(-1);let x=null;
 if(k?.d===meta(r).date){if(!r.lv)x=k.x;else if(Math.abs(r.p/(1+r.d/100)/h-1)<.05)x=k.x*r.p/h}      /* 쪼갠 날에는 어제 가격이 맞지 않아 보여 주지 않는다 */
 else if(f?.p>0&&f.t===r.lv)x=r.p/f.p;
 return x>0?`${md(f.t)}에 담은 뒤 ${pct((x-1)*100)}`:''};
const PX={er:r=>left(r)>=0&&left(r)<=120?`다음 실적 발표 <b>${md(r.er)}쯤</b>${isUS(r)?'(미국 날짜)':''} · ${left(r)?left(r)+'일 남음':'오늘'}`:'',soon:r=>left(r)>=0&&left(r)<=14?pill('b',left(r)?`실적 발표 ${left(r)}일 전쯤`:'오늘 실적 발표 예상'):'',since,row:r=>`<b class="num">${money(r,r.p)}</b>${pct(r.d)}`,cmp:r=>`${money(r,r.p)} ${pct(r.d)}${extra(r)}`,big:r=>`<p class="big num">${money(r,r.p)}</p><p class="dd">${pct(r.d)} <span class="sub">${r.lv?md(r.lv)+(quick(r)?' 방금 가격':' 가격(최대 20분 늦음)'):md(meta(r).date)+' 종가'}, 전날보다</span></p>${extra(r)}`,mv:r=>`<span class="${r.d>0?'up':'down'}">${r.d>0?'+':''}${r.d.toFixed(1)}%</span>`,tile:x=>`<b class="num">${num(x[1],x[1]<2000?1:0)}</b>${pct(x[2])}`};
const px=(f,r)=>`data-f="${f}" data-p="${esc(r.c)}"`;
const rising=k=>{const L=M[k].rows.filter(r=>r.lv&&!isETF(r)&&r.d!=null);return L.length>500?Math.round(L.filter(r=>r.d>0).length/L.length*100):M[k].meta.up};
const patch=()=>{document.querySelectorAll('[data-p]').forEach(e=>{const r=by[e.dataset.p];if(r)e.innerHTML=PX[e.dataset.f](r)});document.querySelectorAll('[data-tile]').forEach(e=>{const x=M[mk]?.meta.tiles[e.dataset.tile];if(x)e.innerHTML=PX.tile(x)});when()};
const quotes=async k=>{const m=M[k];if(!m||busy[k])return;busy[k]=1;
 try{const T=TILE[k],own={},ask=Object.values(T);
  for(const r of m.rows)for(const s of r.tv?[r.tv]:k==='kr'?['KRX:'+r.c]:['NASDAQ:','NYSE:','AMEX:','CBOE:'].map(x=>x+r.c.replace('-','.'))){own[s]=r;ask.push(s)}
  const res=await fetch('https://scanner.tradingview.com/global/scan',{method:'POST',body:JSON.stringify({symbols:{tickers:ask},columns:['close','change','time','earnings_release_next_date']}),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});
  if(!res.ok)throw Error(res.status);const got=Object.fromEntries((await res.json()).data.map(x=>[x.s,x.d])),day=t=>new Date(t*1e3).toISOString().slice(0,10).replaceAll('-',''),first=!m.got,fresh=[];let last='';
  for(const s in own){const v=got[s],r=own[s];if(!v)continue;r.tv=s;r.er=v[3]?day(v[3]):null;const d=day(v[2]);if(!(v[0]>0)||v[1]==null||d<=m.meta.date||quick(r))continue;fresh.push([r,v,d])}
  /* 장이 열리기 전에 몇 종목만 날짜가 먼저 바뀔 때가 있다. 열에 하나는 바뀌어야 새 거래일로 본다 */
  if(fresh.length>m.rows.length/10)for(const[r,v,d]of fresh){r.p=v[0];r.d=Math.round(v[1]*10)/10;r.lv=d;if(d>last)last=d}
  if(last){for(const x of m.meta.tiles){const v=got[T[x[0]]];if(v?.[0]>0&&v[1]!=null&&day(v[2])>m.meta.date){x[1]=v[0];x[2]=Math.round(v[1]*10)/10}}const i=got[ask[0]],b=m.meta.index?.at(-1);LIVE[k]={d:last,at:new Date(),gap:!!(i&&b&&day(i[2])===last&&Math.abs(i[0]/(1+i[1]/100)/b-1)>.001)}}
  m.got=1;if(first&&!document.querySelector('#home details[open],#mine details[open]')){home();mineView();if(k===mk&&!$('q').value)find()}patch()}catch(e){console.warn('현재가',k,String(e))}busy[k]=0};
/* 장이 열리는 시간(UTC). 미국은 여름과 겨울 시간을 모두 덮는다 */
const trading=k=>{const n=new Date(),t=n.getUTCHours()*60+n.getUTCMinutes(),w=n.getUTCDay();return w>0&&w<6&&(k==='kr'?t<430:t>=810&&t<1285)};
setInterval(()=>{if(!document.hidden)for(const k of['kr','us'])if(trading(k))quotes(k)},60000);
/* 미국 관심 종목과 보고 있는 종목은 CNBC 에서 늦지 않은 가격과 장 전·장 뒤 가격을 받는다. 이 종목들의 코드만 CNBC 에 전달된다. 못 받으면 위의 가격을 쓴다 */
let swiftBusy=0;const swift=async()=>{if(!M.us||swiftBusy)return;const L=[...new Set([cur,...Object.keys(fav)])].map(c=>by[c]).filter(r=>r&&isUS(r)).slice(0,60);if(!L.length)return;swiftBusy=1;
 try{const own=Object.fromEntries(L.map(r=>[r.c.replace('-','.'),r])),v=s=>s==='UNCH'?0:s?+String(s).replace(/[,%+]/g,''):NaN;
  const res=await fetch('https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?'+new URLSearchParams({symbols:Object.keys(own).join('|'),requestMethod:'itv',noform:1,partnerId:2,fund:1,exthrs:1,output:'json'}),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error(res.status);
  for(const x of[].concat((await res.json()).FormattedQuoteResult.FormattedQuote)){const r=own[x.symbol],p=v(x.last),d=v(x.change_pct),day=(x.last_time||'').slice(0,10).replaceAll('-',''),e=x.ExtendedMktQuote,n={PRE_MKT:'장 시작 전',POST_MKT:'장 마감 뒤'}[e?.type],ep=v(e?.last),ed=v(e?.change_pct);if(!r||x.code)continue;
   if(p>0&&isFinite(d)&&day>meta(r).date){r.p=p;r.d=Math.round(d*10)/10;r.lv=day;r.rt=Date.now()}
   r.ex=n&&x.curmktstatus!=='REG_MKT'&&ep>0&&isFinite(ed)?{n,p:ep,d:Math.round(ed*10)/10,t:new Date(e.last_time.replace(/([+-]\d\d)(\d\d)$/,'$1:$2')).toTimeString().slice(0,5)}:null}
  patch()}catch(e){console.warn('빠른 가격',String(e))}swiftBusy=0};
/* 뉴욕 04:00~20:00 (UTC, 여름과 겨울을 모두 덮는다) 에 종목 화면이나 관심 화면을 보고 있을 때만 */
setInterval(()=>{const n=new Date(),t=n.getUTCHours()*60+n.getUTCMinutes(),w=n.getUTCDay();if(!document.hidden&&(cur&&isUS(by[cur])||!$('mine').hidden)&&(t>=480&&w>0&&w<6||t<60&&w>1))swift()},20000);
/* 새 자료가 나왔어야 할 시각이 지났는지: 한국은 그날 21:30, 미국은 다음 날 08:00 (서울). d 는 현재가의 거래일 */
const overdue=(k,d,now)=>now>=Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8),k==='kr'?12:23,k==='kr'?30:0);
const late=k=>{const m=M[k]?.meta,L=LIVE[k];return!!m&&(L?L.gap||overdue(k,L.d,Date.now()):Date.now()-new Date(iso(m.date))>10*864e5)};

/* 기사 본문은 종목 뉴스를 펼칠 때 조각 파일에서 받는다 (web_detail.save_bodies) */
let RAW='';const PART={},piece=c=>{let h=0;for(const x of c)h=(h*31+x.charCodeAt(0))%360;return h%64};
const body=async(k,c,i)=>{const n=`n-${k}-${piece(c)}.bin`;try{return(await(PART[n]??=get(n).then(b=>unlock(b,RAW))))[c]?.[i]||''}catch{delete PART[n];return''}};
const paras=s=>esc(s).split('\n').map(x=>`<p>${x}</p>`).join('');
document.addEventListener('toggle',async e=>{const b=e.target.open&&e.target.querySelector?.(':scope>[data-n]');if(!b)return;const[k,c,i]=b.dataset.n.split('|');delete b.dataset.n;const t=await body(k,c,+i);if(t)b.querySelector('.tx').innerHTML=paras(t);else b.dataset.n=[k,c,i].join('|')},true);

/* ───── 공통 조각 ───── */
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h};
const logo=r=>`<span class="logo" style="--h:${hue(r.c)}" aria-hidden="true">${esc([...r.n][0])}</span>`;
/* 한 줄 설명: 점수가 있으면 점수를 가장 많이 움직인 이유 */
const hint=(r,R)=>R.k==='b'&&!safe(r)?R.t:r.sc?why(level(r)==='b'?r.sb:r.sg)[0]||tally(R):tally(R);
const tally=R=>R.k==='b'?R.t:`좋은 점 ${R.good.length} · 조심 ${R.bad.length}`;
const row=(r,t,x)=>{const R=read(r);return`<button type="button" class="row" data-c="${esc(r.c)}">${ring(r)||logo(r)}<span><span class="nm">${esc(r.n)}</span><span class="ds ${t?'':'lit '+R.k}">${esc(t||hint(r,R))}</span>${x?`<span class="ds">${esc(x)}</span>`:''}</span><span class="pr" ${px('row',r)}>${PX.row(r)}</span></button>`};
const spark=(h,up)=>{const lo=Math.min(...h),hi=Math.max(...h);return`<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline stroke="var(--${up?'up':'down'})" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="${h.map((v,i)=>`${(i/(h.length-1)*100).toFixed(1)},${(28-(v-lo)/((hi-lo)||1)*26).toFixed(1)}`).join(' ')}"/></svg>`};
const news=(L,who)=>L.map(n=>{const g=who!==0&&tagOf(n);return`<details><summary><span><span class="t">${esc(n[0])}</span><span class="m">${who?who(n):''}${g?pill(g[2]||'',g[0]):''}${esc(n[1])} · ${ago(n[2])}${n[4]>1?` · 비슷한 기사 ${n[4]}개`:''}</span></span></summary><div ${n.at?`data-n="${esc(n.at)}"`:''}><div class="tx">${n[3]?paras(n[3]):'기사 내용을 받지 못했어요.'}</div>${n[5]?`<a href="${esc(n[5])}" target="_blank" rel="noopener noreferrer">출처: ${esc(n[1])||'원문'}</a>`:''}</div></details>`}).join('');
const fold=(L,n,f,word='더 보기')=>L.slice(0,n).map(f).join('')+(L.length>n?`<details class="fold"><summary>${L.length-n}개 ${word}</summary>${L.slice(n).map(f).join('')}</details>`:'');
/* 가운데에서 좌우로 뻗는 막대 [이름, 값, 보여 줄 글, 강조] */
const sides=L=>{const mx=Math.max(...L.map(x=>Math.abs(x[1])))||1;return`<ul class="who">${L.map(([n,v,t,on])=>`<li class="${on?'on':''}"><span>${esc(n)}</span><span class="ax ${v>=0?'up':'down'}"><i style="${v>=0?'left':'right'}:50%;width:${Math.abs(v)/mx*50}%"></i></span><span class="num ${v>0?'up':v<0?'down':''}">${t}</span></li>`).join('')}</ul>`};
/* 낮은 곳과 높은 곳 사이 어디쯤인지 */
const ruler=(lo,v,hi,a,b)=>{const x=Math.max(2,Math.min(98,(v-lo)/((hi-lo)||1)*100));return`<div class="trk"><i style="width:${x}%"></i><u style="left:${x}%"></u></div><div class="ends"><span>${a}</span><span>${b}</span></div>`};

/* ───── 관심 종목에서 달라진 신호: 지난번에 본 날의 신호를 이 핸드폰에 적어 두고 비교한다 ───── */
const SEEN='swing-seen-v1';
const changes=()=>{const seen=load(SEEN,{}),now={},out=[];let dirty=false;
 for(const c of Object.keys(fav)){const r=by[c],s=seen[c];if(!r||!X[r.mk]){if(s)now[c]=s;continue}const d=meta(r).date;
  if(s?.d===d)now[c]=s;else{const a=Object.fromEntries(axes(r).map(x=>[x[0],[x[1],x[2]]]));dirty=true;
   now[c]={d,a,from:s?.d,ch:s?Object.keys(a).filter(n=>s.a[n]&&s.a[n][0]!==a[n][0]&&s.a[n][0]!=='x'&&a[n][0]!=='x').map(n=>[n,s.a[n][1],...a[n]]):[]}}
  if(now[c].ch.length)out.push([r,now[c]])}
 if(dirty||Object.keys(seen).length!==Object.keys(now).length)try{localStorage.setItem(SEEN,JSON.stringify(now))}catch{}
 return out};

/* 오늘의 예상 종목. 텔레그램 아침 메시지와 같은 종목이고, 점수가 맞았던 정도를 바로 아래에 함께 보여 준다 */
const odds=(p,all)=>`<div class="split" aria-hidden="true"><i style="width:${p}%"></i></div><div class="ends"><span>오른 종목 <b class="up">${p}개</b></span><span>내린 종목 <b class="down">${100-p}개</b></span></div>${all?`<p class="sub">아무 종목이나 골랐을 때는 ${Math.round(all)}개가 올랐어요.</p>`:''}`;
const guess=()=>{const m=M.kr.meta;if(mk==='us')return'<section class="card"><h2>순위가 앞선 종목</h2><p>미국은 아직 보여 드리지 않아요. 과거로 시험해 보니 순위가 높아도 더 잘 오르지 않았어요.</p></section>';
 const L=(m.picks?.best||[]).map(x=>by[x[0]]).filter(r=>r?.sc),T=tops();if(!L.length)return`<section class="card"><h2>순위가 앞선 종목</h2><p>${m.picks?.best?'오늘은 새로 고른 종목이 없어요.':'확인 불가. 순위나 위험 공시를 확인하지 못해 고르지 않았어요.'}</p></section>`;
 const p=Math.round(avg(L.map(r=>r.sc[2]))),a=avg(L.map(r=>r.sc[6]));
 return`<section class="card guess"><h2>순위가 앞선 종목</h2><p class="sub">한 달쯤 들고 있을 때를 보고 ${m.score?`${m.score.n}개 종목을`:'종목을'} 줄 세운 순위예요. 앞 순위끼리는 차이가 거의 없어요.</p>${L.map(r=>row(r,'',`과거 100개 중 ${r.sc[2]}개 상승`)).join('')}${T.length>L.length?`<button type="button" class="soft wide" data-act="tops">순위 높은 종목 ${T.length}개 모두 보기</button>`:''}
 <div class="fact"><h3>이 순위, 얼마나 맞았나요?</h3><p>과거에 이런 종목 <b>100개</b>를 샀다면</p>${odds(p,m.score?.all)}<p class="sub">${p<50?'오른 것보다 내린 것이 많았어요. ':''}모두 합치면 한 종목에 평균 ${a>0?'+':''}${a.toFixed(1)}%${m.score?`, 같은 때 코스피는 ${m.score.kospi>0?'+':''}${m.score.kospi.toFixed(1)}%`:''}였어요. 이것만 보고 사지 마세요.</p></div></section>`};

/* ───── 홈: 내 종목이 먼저, 시장은 그다음 ───── */
const said=r=>{const b=info(r).b?.[0];return b&&!b.includes('찾지 못했')?b:''},named=r=>(info(r).n||[]).find(n=>n[2].slice(0,8)>=meta(r).date&&n[0].includes(r.n.split(' ')[0]));
const own=()=>{const CH=new Map(changes().map(([r,s])=>[r.c,s])),all=Object.keys(fav),F=all.map(c=>by[c]).filter(Boolean).sort((a,b)=>Math.abs(b.d||0)-Math.abs(a.d||0));
 if(!all.length)return'<section class="card"><h2>내 종목</h2><p>가진 종목이나 궁금한 종목을 담아 두면, 가격과 새 소식, 실적 발표일을 여기서 먼저 보여 드려요.</p><a class="main wide go" href="#find">종목 찾아 담기</a></section>';
 const one=r=>{const s=CH.get(r.c),n=named(r)||(info(r).n||[]).find(n=>Date.now()-new Date(iso(n[2]))<7*864e5),t=said(r),old=r.lv&&r.lv>meta(r).date;return`<button type="button" class="cmp" data-c="${esc(r.c)}"><span class="top"><b>${esc(r.n)}</b><span class="num" ${px('cmp',r)}>${PX.cmp(r)}</span></span><span class="tx">${t?`${old?md(meta(r).date)+' 소식: ':''}${esc(t)}`:n?`${ago(n[2])} 뉴스: ${esc(n[0])}`:X[r.mk]?'새 소식이 없어요':'소식을 불러오는 중이에요'}</span><span class="tips">${r.sc?pill(level(r)==='n'?'':level(r),`${r.sc[1]}위${worst(r)?' · 피하면 좋은 순위':''}`):''}<span ${px('soon',r)}>${PX.soon(r)}</span>${s?`<span class="sub">${md(s.from)} 이후</span>`+s.ch.map(x=>pill(x[2],`${x[0]}: ${x[1]} → ${x[3]}`)).join(''):''}</span></button>`};
 return F.length?`<section class="card mine"><h2>내 종목</h2>${fold(F,5,one)}</section>`:''};
const MOOD={방어:['b','조심할 때예요'],나쁨:['b','조심할 때예요'],주의:['b','조심할 때예요'],공격:['g','분위기가 좋아요'],좋음:['g','분위기가 좋아요']};
const SAY={'미국 증시(S&P500)':'미국 증시','공포지수(VIX)':'투자자들의 불안','미국 10년 금리(5일 변화)':'미국 금리','국제 유가(5일 변화)':'기름값','원/달러 환율(5일 변화)':'원/달러 환율','코스피 큰 흐름':'코스피의 큰 흐름','S&P500 큰 흐름':'미국 증시의 큰 흐름'};
const home=()=>{const m=M[mk]?.meta;if(!m){$('home').innerHTML='<section class="card"><p class="say">미국 자료를 불러오지 못했어요</p></section>';return}
 const us=mk==='us',[mc,mt]=MOOD[m.stance]||['n','보통이에요'],G=(m.market||[]).map(s=>s.match(/^(.+?): (.+) \((.+)\)$/)).filter(Boolean).map(x=>[SAY[x[1]]||x[1],x[2],x[3]]),kind=s=>s==='좋음'?'g':s==='보통'?'':'b';
 const up=rising(mk),m0=m.tiles[0];
 $('home').innerHTML=`${own()}${guess()}<section class="hero"><p class="tag ${mc}">${lamp(mc)}${us?'미국':'한국'} 시장, ${mt}</p>
 <div class="idx"><div><span>${esc(m0[0])}</span><span class="tl" data-tile="0">${PX.tile(m0)}</span></div>${spark(m0[4].slice(-22),m0[4].at(-1)>=m0[4].at(-22))}</div>
 <div class="mini">${m.tiles.slice(1).map((x,i)=>`<div><span>${esc(x[0].replace('원/달러 환율','환율'))}</span><span class="tl" data-tile="${i+1}">${PX.tile(x)}</span></div>`).join('')}</div>
 <div class="split" aria-hidden="true"><i style="width:${up}%"></i></div><div class="ends"><span>오른 종목 <b class="up">${up}%</b></span><span>내리거나 그대로 <b class="down">${100-up}%</b></span></div>
 <details><summary>왜 그런가요?</summary><ul class="marks">${G.map(g=>`<li><span>${esc(g[0])}<br><span class="sub num">${esc(g[1])}</span></span>${pill(kind(g[2]),esc(g[2]))}</li>`).join('')}</ul>${(m.flows||[]).map(f=>`<p class="note">${esc(f)}</p>`).join('')}</details></section>
 ${m.news?.length?`<section class="card news"><h2>오늘의 뉴스</h2>${fold(m.news,3,n=>news([n],0))}</section>`:''}`};
/* ───── 찾기 ───── */
/* [이름, 설명, 조건, 나라, 뉴스·실적 자료가 있어야 하는지] */
const IDEA=[['전체','',()=>true],
['순위 앞선','순위가 상위 10% 안이고 위험한 공시가 없는 종목이에요. 그래도 과거에는 절반이 안 되게 올랐어요.',r=>r.sc?.[0]>HIGH&&safe(r),'kr'],
['피하면 좋은','순위가 아래쪽 10%예요. 이런 종목은 과거에 셋 중 둘이 내렸고, 한 종목에 평균 4% 가까이 잃었어요.',worst,'kr'],
['꾸준히 오르는','몇 달째 오르고 있고 1년 최고가에 가까워요.',r=>r.wk==='상승'&&r.z?.line&&r.hi>=90&&r.v!=='추격 금지'],
['돈 버는데 싼','이익이 늘었는데 같은 업종보다 싼 종목이에요. 싼 이유가 있는지 뉴스를 꼭 보세요.',r=>{if(!earn(info(r))?.up)return false;const a=info(r).per,b=peers(r).per;return a>0&&b&&a/b<=.7},0,1],
['큰손이 사는','최근 5거래일 동안 외국인과 기관이 둘 다 샀어요. 많이 산다고 더 오르지는 않았어요.',r=>{const w=info(r).w;return w&&w[0]>0&&w[1]>0},'kr',1],
['배당이 많은','지금 가격 기준으로 1년 배당이 4%를 넘어요. 주가가 많이 떨어져 높아 보일 수도 있어요.',r=>info(r).dv>=4,0,1],
[ETF,'여러 종목이나 자산을 한 번에 담은 상품이에요. 2배, 3배 상품은 손해도 그만큼 커요.',isETF]];
let idea=0,shown=30;
/* 고른 나라에 없으면 다른 나라에서 찾은 것을 바로 보여 준다 */
const hit=(r,q)=>r.n.toLowerCase().replace(/\s/g,'').includes(q)||r.c.toLowerCase().startsWith(q)||r.en?.toLowerCase().replace(/\s/g,'').includes(q)||isETF(r)&&info(r).a?.replace(/\s/g,'').includes(q);
const other=q=>{const k=mk==='kr'?'us':'kr',L=q?(M[k]?.rows||[]).filter(r=>hit(r,q)).sort((a,b)=>(b.c.toLowerCase()===q)-(a.c.toLowerCase()===q)||b.amt-a.amt):[];return L.length?`<p class="sub" style="padding:12px 0 0">${k==='us'?'미국':'한국'}에서 찾았어요</p>${L.slice(0,20).map(r=>row(r)).join('')}`:''};
const find=()=>{const m=M[mk];$('ideas').innerHTML=IDEA.map((x,i)=>x[3]&&x[3]!==mk?'':`<button type="button" data-i="${i}" aria-pressed="${i===idea}">${x[0]}</button>`).join('');$('sort').options[0].text=mk==='us'||IDEA[idea][0]===ETF?'큰 회사 순':'순위 높은 순';$('sort').options[5].hidden=$('sort').options[0].text==='큰 회사 순';if(!m){$('list').innerHTML='<p>미국 자료를 불러오지 못했어요.</p>';$('cnt').textContent='';return}
 const q=$('q').value.trim().toLowerCase().replace(/\s/g,''),sec=$('sec').value,k=$('sort').value,I=IDEA[idea],s=k[0]==='-'?-1:1,f=r=>k==='sc'?(r.sc?.[1]==null?null:-r.sc[1]):r[k.replace('-','')];
 const L=m.rows.filter(r=>q?hit(r,q):isETF(r)===(I[0]===ETF||sec===ETF)&&I[2](r)&&(!sec||r.s===sec)&&(k!=='d'&&k!=='-d'&&k!=='m'||r.amt>=10)).sort((a,b)=>{const x=f(a),y=f(b);return x==null?y==null?b.cap-a.cap:1:y==null?-1:s*(y-x)||b.cap-a.cap});
 $('why').textContent=q?'':!X[mk]&&I[4]?'자료를 더 불러오는 중이에요. 잠시만 기다려 주세요.':I[1];$('cnt').textContent=`${num(L.length)}개`;
 $('list').innerHTML=L.slice(0,shown).map(r=>row(r)).join('')||other(q)||'<p>맞는 종목이 없어요. 다른 조건을 눌러 보세요.</p>';$('more').hidden=L.length<=shown};
const secs=()=>{const m=M[mk];$('sec').innerHTML='<option value="">모든 업종</option>'+[...new Set((m?.rows||[]).map(r=>r.s).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')).map(s=>`<option>${esc(s)}</option>`).join('')};

/* ───── 관심 종목: 여섯 가지 신호를 나란히 놓고 비교한다 ───── */
const mineView=()=>{if(!M.kr)return;const F=Object.keys(fav).map(c=>by[c]).filter(Boolean).map(r=>[r,read(r)]);
 const N=F.flatMap(([r])=>(info(r).n||[]).map(n=>[r,n])).sort((a,b)=>b[1][2].localeCompare(a[1][2])).filter(([,n],i,a)=>a.findIndex(y=>y[1][0]===n[0])===i).slice(0,8);
 const table=(us,L)=>L.length?`<section class="card"><h2>${us?'미국':'한국'} 종목 비교</h2>${L.map(([r,R])=>`<button type="button" class="cmp" data-c="${esc(r.c)}"><span class="top"><b>${esc(r.n)}</b><span class="num" ${px('cmp',r)}>${PX.cmp(r)}</span></span><span class="sub" ${px('since',r)}>${since(r)}</span><span class="sub" ${px('er',r)}>${PX.er(r)}</span>${r.sc?`<span class="sub">순위 <b>${r.sc[1]}위</b> (${LEVEL[level(r)]})</span>`:''}<span class="ax6">${R.A.map(a=>`<span class="${a[1]}">${a[0].replace('회사 ','')}${lamp(a[1])}<b>${a[2]}</b></span>`).join('')}</span></button>`).join('')}</section>`:'';
 $('mine').innerHTML=F.length?table(false,F.filter(([r])=>!isUS(r)))+table(true,F.filter(([r])=>isUS(r)))+(N.length?`<section class="card news"><h2>관심 종목 뉴스</h2>${fold(N,4,([r,n])=>news([n],()=>pill('',esc(r.n))))}</section>`:'')
 :'<section class="card boss"><p class="say">비교하고 싶은 종목을<br>담아 보세요</p><p>종목 화면 아래의 "관심 종목에 담기"를 누르면 여기서 나란히 볼 수 있어요.</p><a class="main wide" href="#find">종목 찾기</a></section>'};

/* ───── 종목 상세 ───── */
let cur=null,per=60,ro=null;
const chart=()=>{const el=$('ch'),r=by[cur];if(!el||!r)return;const week=per===250,v=week?r.y:r.h.slice(-per),W=el.clientWidth,H=250,n=v.length;if(!W||n<2)return;
 const I=week?null:meta(r).index?.slice(-n),ix=I?.length===n?I.map(q=>q/I[0]*v[0]):null,lo0=Math.min(...v),hi0=Math.max(...v),lo=Math.min(lo0,...ix||[]),hi=Math.max(hi0,...ix||[]),x=i=>4+i/(n-1)*(W-8),y=p=>24+(hi-p)/((hi-lo)||1)*(H-50),c=v[n-1]>=v[0]?'up':'down',line=a=>a.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(p).toFixed(1)}`).join('');
 const mark=(i,t,dy)=>`<circle cx="${x(i)}" cy="${y(v[i])}" r="3" fill="var(--${c})"/><text x="${Math.max(50,Math.min(W-50,x(i)))}" y="${y(v[i])+dy}" text-anchor="middle">${t} ${money(r,v[i])}</text>`;
 el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.innerHTML=`<path fill="var(--${c})" opacity=".09" d="${line(v)}L${x(n-1)} ${H}L4 ${H}Z"/>${ix?`<path stroke="var(--mid)" stroke-width="1.6" stroke-dasharray="4 4" opacity=".75" d="${line(ix)}"/>`:''}<path stroke="var(--${c})" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" d="${line(v)}"/>${mark(v.indexOf(hi0),'최고',-9)}${mark(v.indexOf(lo0),'최저',18)}<g id="cx"></g>`;
 const base=()=>{$('rd').innerHTML=`${per===20?'한 달':week?'1년':'석 달'} 동안 <b>${pct((v[n-1]/v[0]-1)*100)}</b>${ix?` <span class="sub dash">${INDEX(r).replace('&','&amp;')} ${pct((I[n-1]/I[0]-1)*100)}</span>`:''}`};base();
 el.onpointermove=el.onpointerdown=e=>{const i=Math.max(0,Math.min(n-1,Math.round((e.clientX-el.getBoundingClientRect().left-4)/(W-8)*(n-1)))),b=(n-1-i)*(week?5:1);$('rd').innerHTML=`${b?b+'거래일 전':md(meta(r).date)} <b>${money(r,v[i])}</b>`;$('cx').innerHTML=`<line x1="${x(i)}" x2="${x(i)}" y1="10" y2="${H}" stroke="var(--mid)"/><circle cx="${x(i)}" cy="${y(v[i])}" r="5" fill="var(--${c})" stroke="var(--card)" stroke-width="2"/>`};
 el.onpointerleave=()=>{$('cx').innerHTML='';base()}};
const sect=(id,q,a,body)=>`<section class="card" id="${id}"><h3 class="ask">${q}</h3><p class="ans">${a}</p>${body}</section>`;
const profit=r=>{const d=info(r),q=d.q||[],e=earn(d);if(!q.length)return'';const mx=Math.max(...q.map(x=>Math.abs(x[2])))||1,us=isUS(r),jo=!us&&mx>=1e5,V=v=>us?num(v/100,1):jo?num(v/1e4,1):num(v);
 return sect('s-earn','돈을 잘 벌고 있나요?',esc(e.t),`<div class="bars">${q.map(x=>`<div class="${x[2]<0?'neg':''}"><b class="num">${V(x[2])}</b><i style="height:${Math.max(4,Math.abs(x[2])/mx*78)}px"></i>${x[0].slice(2,4)}년 ${+x[0].slice(4)}월</div>`).join('')}</div><p class="sub">석 달마다 번 돈 (${us?'억 달러':jo?'조 원':'억 원'})${q.some(x=>x[2]<0)?'. 주황색은 손해':''}</p>`)};
const price=r=>{const d=info(r),A=read(r).A[2],p=peers(r).per,lo=Math.min(...r.y,...r.h,r.p),hi=Math.max(...r.y,...r.h,r.p),mx=Math.max(d.per||0,p||0),bar=(n,v,on)=>`<div class="hb ${on?'on':''}"><span>${n}</span><i><u style="width:${v/mx*100}%"></u></i><b class="num">${num(v,1)}배</b></div>`,up=d.t?(d.t/r.p-1)*100:null;
 return sect('s-price','지금 가격은 비싼가요?',A[3],`${d.per>0&&p?`${bar('이 종목',d.per,1)}${bar('같은 업종',p)}<p class="sub">지금 이익으로 회사 값을 버는 데 걸리는 햇수예요(PER). 짧을수록 싸요.</p>`:''}
 ${r.hi!=null&&r.y.length>=40?`<h4>1년 동안의 가격 중 어디쯤?</h4>${ruler(lo,r.p,hi,`최저 <b class="num">${money(r,lo)}</b>`,`최고 <b class="num">${money(r,hi)}</b>`)}`:''}
 ${up!=null?`<p class="note">증권사들의 평균 목표가는 <b>${money(r,d.t)}</b>, 지금보다 ${pct(up,0)}예요. 대체로 높게 잡으니 참고만 하세요.</p>`:''}`)};
const buyers=r=>{const w=info(r).w;return w?sect('s-who','누가 사고 있나요?',read(r).A[3][3],`${sides(['외국인','기관','개인'].map((n,i)=>[n,w[i],(w[i]>0?'+':'')+eok(w[i])]))}<p class="sub">최근 5거래일 동안 산 돈에서 판 돈을 뺀 값이에요.</p>`):''};
const versus=r=>{const g=market(r),p=peers(r).m,L=[[r.n,r.m,1],[r.s,p],[INDEX(r),g]].filter(x=>x[1]!=null);return r.m!=null&&L.length>1?sect('s-cmp','남들보다 잘 가고 있나요?',esc(read(r).A[4][3]),`${sides(L.map(([n,v,on])=>[n,v,`${v>0?'+':''}${v.toFixed(1)}%`,on]))}<p class="sub">최근 한 달 동안 오르내린 정도예요. 업종은 가운데값이에요.</p>`):''};
/* web_brief.py 가 만든 세 줄. 없는 종목이 많으므로 없으면 아무것도 보여 주지 않는다 */
const brief=r=>{const b=info(r).b;return b?.length===3?`<section class="card brief" id="s-ai"><h3 class="ask">AI 세 줄 요약</h3><ul>${[['x','무슨 일',b[0]],['g','좋은 점',b[1]],['b','걱정',b[2]]].map(([k,n,x])=>`<li class="${k}"><b>${n}</b><span>${esc(x)}</span></li>`).join('')}</ul><p class="sub">AI가 뉴스와 실적을 읽고 썼어요. 틀릴 수 있으니 뉴스도 확인하세요.</p></section>`:''};
const similar=r=>{const L=(peers(r).L||[]).filter(x=>x!==r).sort((a,b)=>b.cap-a.cap).slice(0,4);return L.length?`<section class="card"><h3 class="ask">같은 업종의 다른 종목</h3><div style="margin-top:6px">${L.map(x=>row(x)).join('')}</div></section>`:''};
const figures=r=>{const d=info(r),us=isUS(r),K=[['시가총액',r.cap?size(r,r.cap):null,'회사 전체를 사는 데 드는 돈이에요.'],['하루 거래대금',size(r,r.amt),'하루 평균 얼마나 사고팔리는지예요.'],['PER',d.per?num(d.per,1)+'배':null,'지금 이익을 몇 년 모아야 회사 값이 되는지예요.'],['PBR',d.pbr?num(d.pbr,2)+'배':null,'회사가 가진 재산에 비해 몇 배로 거래되는지예요.'],['배당',d.dv?num(d.dv,2)+'%':null,'지금 가격에 사면 1년에 받는 배당의 비율이에요.']];
 return`<section class="card" id="s-num"><h3 class="ask">숫자로 보기</h3><dl class="kv">${K.filter(x=>x[1]!=null).map(x=>`<div><dt><span>${x[0]}</span><span class="num">${x[1]}</span></dt><dd>${x[2]}</dd></div>`).join('')}</dl></section>`};
const starred=()=>fav[cur]?'관심 종목에서 빼기':'관심 종목에 담기';
const detail=()=>{const r=by[cur],R=read(r),d=info(r),side=(k,t,L)=>`<div class="pc ${k}"><h3>${t} ${L.length}</h3>${L.length?`<ul>${L.slice(0,4).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="sub">찾지 못했어요</p>'}</div>`;
 $('dlg').innerHTML=`<div class="dh"><button type="button" data-act="back" aria-label="뒤로"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2 id="dn">${esc(r.n)}</h2></div>
 <div class="view"><div class="px"><h3>${esc(r.c)}${r.s?' · '+esc(r.s):''}</h3>${isETF(r)?`<p class="sub">${esc(r.en)}</p>`:''}<div ${px('big',r)}>${PX.big(r)}</div><p class="sub" ${px('er',r)}>${PX.er(r)}</p></div>
 <section class="wide-ch" id="s-ch"><p id="rd" class="num" style="min-height:24px"></p><svg id="ch" role="img" aria-label="${esc(r.n)} 가격 차트"></svg><div class="per" role="group" aria-label="차트 기간">${[[20,'한 달'],[60,'석 달'],[250,'1년']].map(p=>`<button type="button" data-per="${p[0]}" aria-pressed="${p[0]===per}">${p[1]}</button>`).join('')}</div></section>
 <section class="card verdict"><div class="vd">${ring(r,1)||lamp(R.k,1)}<div><p class="say">${R.t}</p><p>${esc(R.s)}</p></div></div>${r.sc?`${meta(r).score?`<p class="sub">${meta(r).score.n}개 종목 중 ${r.sc[1]}위예요.</p>`:''}${odds(r.sc[2],meta(r).score?.all)}<p class="sub">오르면 평균 +${r.sc[4]}%, 내리면 평균 ${r.sc[5]}%였어요. 한 달쯤 들고 있었을 때예요.</p>${why(r.sg).map(x=>`<p class="why">👍 ${esc(x)}</p>`).join('')}${why(r.sb).slice(0,level(r)==='b'?2:1).map(x=>`<p class="why">👀 ${esc(x)}</p>`).join('')}`:isUS(r)||isETF(r)?'':'<p class="sub">작은 회사, 우선주, 위험 종목은 순위를 매기지 않아요.</p>'}<div class="facts">${R.A.map(a=>`<button type="button" class="${a[1]}" data-go="${a[4]}">${lamp(a[1])}${a[0]}<b>${a[2]}</b></button>`).join('')}</div>${M.kr?.meta.grade?.kr?'<button type="button" class="togr" data-act="grade">이 신호들, 얼마나 맞았나요?</button>':''}<p class="sub" style="margin-top:10px">신호와 차트는 ${md(meta(r).date)} 종가로 만들었어요.</p></section>
 ${brief(r)}
 <section class="card points">${side('g','좋은 점',R.good)}${side('b','조심할 점',R.bad)}</section>
 <section class="card news" id="s-news"><h3 class="ask">무슨 일이 있었나요?</h3>${r.warn?`<p class="note b">공시: ${esc(r.warn)}</p>`:''}${d.n?fold(d.n,2,n=>news([n])):`<p class="sub">${X[r.mk]?'최근 뉴스가 없어요.':'불러오는 중이에요.'}</p>`}</section>
 ${profit(r)}${price(r)}${buyers(r)}${versus(r)}
 <details class="all"><summary>더 알아보기</summary><div class="stack">${d.a?`<section class="card"><h3 class="ask">${isETF(r)?'어떤 상품인가요?':'어떤 회사인가요?'}</h3><p>${esc(d.a)}</p></section>`:''}${similar(r)}${figures(r)}</div></details><p class="sub" style="padding:0 6px">좋은 점이 많다고 꼭 오르는 것은 아니에요. 참고용이에요.</p></div>
 <div class="dft"><button type="button" class="${fav[cur]?'soft':'main'}" data-act="fav">${starred()}</button></div>`;
 ro?.disconnect();ro=new ResizeObserver(chart);ro.observe($('ch'));chart()};
const open=c=>{if(!by[c])return;cur=c;detail();swift();const d=$('dlg');if(!d.open){d.showModal();history.pushState({d:1},'')}d.scrollTop=0};
const back=()=>history.back();
addEventListener('popstate',()=>{const d=$('dlg');if(d.open){d.close();cur=null;ro?.disconnect()}});
$('dlg').addEventListener('cancel',e=>{e.preventDefault();back()});

/* ───── 더보기 ───── */
/* 산 종목 알림을 없앴으므로, 남아 있는 GitHub 열쇠와 보내 둔 기록을 지울 수 있게 한다 */
const SEND='swing-send-v1';const clean=async b=>{const t=load(SEND,{}).t;b.disabled=true;let s=0;try{s=(await fetch(`https://api.github.com/repos/${M.kr.meta.repo}/actions/variables/HOLDINGS`,{method:'DELETE',headers:{Authorization:'Bearer '+t,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}})).status}catch{}
 if([204,404,401].includes(s)){localStorage.removeItem(SEND);say('지웠어요');etc()}else{b.disabled=false;say('지우지 못했어요. 인터넷 연결을 확인해 주세요')}};
const WORDS=[['거래일','주식시장이 열린 날만 센 날수예요. 10거래일은 보통 2주예요.'],['종가','그날 장이 끝났을 때의 마지막 가격이에요.'],['코스피, S&P 500','한국과 미국의 대표 회사들을 묶은 평균 성적표예요.'],['PER','지금 이익으로 회사 값을 버는 데 걸리는 햇수예요. 낮으면 싸 보이지만 이유가 있을 수 있어요.'],['공시','회사가 꼭 알려야 하는 중요한 소식이에요.'],['유상증자','회사가 새 주식을 만들어 파는 거예요. 내 몫이 줄어 주가가 떨어지는 일이 많아요.'],['외국인, 기관','외국 투자자와 연기금·펀드 같은 큰손이에요. 많이 산다고 꼭 오르지는 않아요.']];
/* 신호 성적표 (signal_log.py): 줄마다 [이름, 과거 결과, 매일 기록한 결과] */
const VERDICT={g:['g','맞는 편'],n:['n','차이 없음'],b:['b','거꾸로']};
const grade=()=>{const g=M.kr.meta.grade;if(!g?.kr)return'';
 const past=(mk,n)=>{const c=g[mk];if(!c)return'';const L=c.rows.filter(x=>x[1]),W=c.rows.filter(x=>!x[1]&&!(mk==='us'&&x[0]==='위험')).map(x=>x[0]),N=c.rows.filter(x=>x[2]);
  return`<h3>${n}</h3><div class="gt"><span></span><span>좋음</span><span>조심</span><span></span>${L.map(([k,h])=>`<b>${k}</b><span class="num">${h[1].toFixed(0)}%</span><span class="num">${h[3].toFixed(0)}%</span><em class="${VERDICT[h[0]][0]}">${VERDICT[h[0]][1]}</em>`).join('')}</div>
  ${N.length?`<details class="fold"><summary>매일 기록한 결과 (${c.done}일치)</summary><div class="gt"><span></span><span>좋음</span><span>조심</span><span></span>${N.map(([k,,r])=>`<b>${k}</b><span class="num">${r[1].toFixed(0)}%</span><span class="num">${r[3].toFixed(0)}%</span><em></em>`).join('')}</div></details>`:''}
  <p class="sub">${W.length?`${W.join(', ')}: 과거 자료가 없어 `:''}${md(c.since)}부터 매일 기록해요. ${c.done?'':c.wait>0?`첫 채점까지 ${c.wait}거래일 남았어요.`:''}</p>`};
 const any=['kr','us'].some(m=>g[m]?.rows.some(x=>x[1]?.[0]==='g'));
 return`<section class="card grade" id="s-grade"><h2>신호 성적표</h2><p class="say">${any?'맞는 편인 신호가 있어요':'신호만 보고 사면 안 돼요'}</p><p>${any?'아래에서 확인하세요.':'과거에는 신호가 좋든 나쁘든 오른 비율이 비슷했어요.'}</p>
 <p class="sub" style="margin-top:14px">10거래일 뒤 오른 종목 비율</p>${past('kr','한국')}${past('us','미국')}
 <details class="fold"><summary>어떻게 채점했나요?</summary><p class="sub">신호가 나온 다음 거래일 종가에 사서 10거래일 뒤 종가에 판 것으로 계산했어요. 흐름과 시장보다는 2015년 전후부터, 한국의 큰손은 300종목을 2023년부터 봤어요. 수수료와 세금은 빼지 않았어요. 미국은 상장폐지된 종목이 빠져 있어 실제보다 좋게 나왔을 수 있어요.</p></details></section>`};
const etc=()=>{if(!M.kr)return;
 $('etc').innerHTML=`${load(SEND,{}).t?'<section class="card"><h2>산 종목 알림은 없앴어요</h2><p>연결할 때 넣은 열쇠와 보내 둔 산 종목이 남아 있어요. 이제 쓰지 않으니 지워 주세요.</p><button type="button" class="main wide" style="margin-top:14px" data-act="clean">지우기</button></section>':''}
 ${grade()}
 <section class="card"><h2>신호 읽는 법</h2><ul class="legend"><li>${lamp('g')}좋은 신호예요</li><li>${lamp('n')}보통이에요</li><li>${lamp('b')}조심할 신호예요</li><li>${lamp('x')}자료가 없어 몰라요</li></ul></section>
 <section class="card"><h2>모르는 말</h2><dl class="kv">${WORDS.map(w=>`<div><dt>${esc(w[0])}</dt><dd>${w[1]}</dd></div>`).join('')}</dl></section>
 <section class="card"><h2>알아 두세요</h2><p><b>따라 사지 말고 살펴볼 목록으로만 쓰세요.</b> 순위가 높은 종목도 과거에는 절반이 안 되게 올랐어요.</p><p class="sub" style="margin-top:10px">가격은 앱을 열 때와 장이 열린 동안 1분마다 새로 받아요. 실제보다 최대 20분 늦어요. 미국 관심 종목과 보고 있는 종목은 더 빠른 가격과 장 시작 전, 마감 뒤 가격도 받아요. 이때 그 종목 코드만 CNBC에 전달돼요. 신호, 차트, 뉴스는 하루 한 번(한국은 저녁 8시 반쯤, 미국은 아침) 바뀌어요. 미국은 공시 위험을 확인하지 못해요. 실적 발표일은 예상이라 바뀔 수 있고, 한국 큰 회사는 잠정 실적을 더 일찍 알리기도 해요.</p><button type="button" class="soft wide" style="margin-top:14px" data-act="lock">이 핸드폰에서 앱 잠그기</button></section>`};

/* ───── 누르기 ───── */
const ACT={back,clean,tops:()=>{idea=1;shown=30;$('q').value='';$('sec').value='';$('sort').value='sc';find();location.hash='find'},grade:()=>{const d=$('dlg');history.replaceState(null,'','#etc');d.close();cur=null;ro?.disconnect();route();scrollTo(0,0)},lock:()=>{try{localStorage.removeItem(KEY)}catch{}location.reload()},
 fav:b=>{if(fav[cur]){delete fav[cur];say('관심 종목에서 뺐어요')}else{fav[cur]={g:'기본',p:by[cur].p,t:by[cur].lv||meta(by[cur]).date};say('관심 종목에 담았어요')}store();b.textContent=starred();b.className=fav[cur]?'soft':'main';mineView()}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.act)ACT[d.act](b);else if(d.c)open(d.c);
 else if(d.go){const s=$(d.go);if(!s)return say('보여 줄 자료가 없어요');const f=s.closest('details');if(f)f.open=true;s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 else if(d.per){per=+d.per;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));chart()}
 else if(d.i){idea=+d.i;if(IDEA[idea][0]===ETF)$('sec').value='';shown=30;$('q').value='';find();$('ideas').querySelector(`[data-i="${d.i}"]`).focus()}
 else if(d.mk&&d.mk!==mk){mk=d.mk;idea=0;shown=30;$('mk').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));secs();when();home();find()}});
$('more').onclick=()=>{shown+=30;find()};$('q').addEventListener('input',()=>{shown=30;find()});for(const i of['sec','sort'])$(i).onchange=()=>{if(i==='sec'&&IDEA[idea][0]===ETF)idea=0;shown=30;find()};
const T={home:'홈',find:'찾기',mine:'관심',etc:'더보기'},when=()=>{const d=M[mk]?.meta.date;$('asof').textContent=LIVE[mk]?`${md(LIVE[mk].d)} ${LIVE[mk].at.toTimeString().slice(0,5)} 확인 · 20분 늦음`:d?`${md(d)} ${mk==='us'?'미국 ':''}종가 기준`:'자료를 불러오지 못했어요';const l=late(mk);$('late').hidden=!l;if(l)$('late').textContent=`새 ${mk==='us'?'미국':'한국'} 자료가 늦어지고 있어요. 신호, 차트, 뉴스는 ${md(d)} 것이에요.`};
const route=()=>{const h=location.hash.slice(1),v={watch:'mine',guide:'etc'}[h]||(T[h]?h:'home');document.querySelectorAll('body>.view').forEach(x=>x.hidden=x.id!==v);$('ttl').textContent=T[v];$('mk').hidden=v==='mine'||v==='etc';$('tabs').querySelectorAll('a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(v==='mine'){mineView();swift()}};
addEventListener('hashchange',()=>{route();scrollTo(0,0)});

/* ───── 잠긴 자료 열기. 비밀번호로 만든 열쇠만 이 핸드폰에 저장한다 ───── */
const KEY='swing-key-v1',SALT='10bfbfaacc4c66b6ed82476f644ac683',hex=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
const unlock=async(box,raw)=>{const k=await crypto.subtle.importKey('raw',hex(raw),'AES-GCM',false,['decrypt']),z=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.slice(0,12)},k,box.slice(12));return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json()};
const derive=async p=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p.trim().normalize('NFC')),'PBKDF2',false,['deriveBits']);return[...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:hex(SALT),iterations:600000},k,256))].map(b=>b.toString(16).padStart(2,'0')).join('')};
const ask=box=>new Promise(done=>{$('lock').hidden=false;$('pw').focus();$('see').onchange=e=>$('pw').type=e.target.checked?'text':'password';
 $('lf').onsubmit=async e=>{e.preventDefault();$('lb').disabled=true;$('le').textContent='';try{const raw=await derive($('pw').value),d=await unlock(box,raw);try{localStorage.setItem(KEY,raw)}catch{}$('pw').value='';done([d,raw])}catch{$('le').textContent='비밀번호가 맞지 않아요';$('pw').select()}$('lb').disabled=false}});
/* 나만의 링크(#key=열쇠)로 열면 비밀번호를 묻지 않는다. 열쇠는 저장한 뒤 주소에서 바로 지운다 */
const LINK=/^#key=([0-9a-f]{64})$/;addEventListener('hashchange',()=>{if(LINK.test(location.hash))location.reload()});
const opened=async box=>{const m=location.hash.match(LINK);let raw=null;if(m){history.replaceState(null,'',location.pathname);try{const d=await unlock(box,m[1]);try{localStorage.setItem(KEY,m[1])}catch{}return[d,m[1]]}catch{}}try{raw=localStorage.getItem(KEY)}catch{}if(raw)try{return[await unlock(box,raw),raw]}catch{}return ask(box)};
let saved=false;const net=()=>{$('off').hidden=navigator.onLine&&!saved};addEventListener('online',net);addEventListener('offline',net);
const get=async n=>{const r=await fetch(n);if(!r.ok)throw Error(n+' '+r.status);if(r.headers.get('x-saved'))saved=true;return new Uint8Array(await r.arrayBuffer())};
const take=(k,d)=>{M[k]=d;for(const r of d.rows){r.mk=k;by[r.c]=r;calc(r)}};
/* 화면은 한국 자료로 먼저 열고, 미국 자료와 뉴스는 이어서 받는다 */
const start=async()=>{navigator.serviceWorker?.register('sw.js').catch(()=>{});let raw;
 try{const[d,k]=await opened(await get('data.bin'));raw=RAW=k;take('kr',d)}catch(e){console.error(e);$('lock').hidden=true;document.body.classList.remove('locked');$('asof').textContent='자료를 불러오지 못했어요. 앱을 다시 열어 주세요';return}
 $('lock').hidden=true;document.body.classList.remove('locked');net();const all=()=>{SEC={};grow();when();home();find();mineView();etc();if(cur&&$('dlg').open){const y=$('dlg').scrollTop;detail();$('dlg').scrollTop=y}};secs();route();all();quotes('kr');
 const mark=(k,d)=>{for(const c in d)d[c].n?.forEach((n,i)=>n.at=`${k}|${c}|${i}`);return X[k]=d};
 await Promise.all([['kr2.bin',d=>mark('kr',d)],['us.bin',d=>{take('us',d);if(mk==='us')secs();quotes('us');swift()}],['us2.bin',d=>mark('us',d)]].map(async([n,f])=>{try{f(await unlock(await get(n),raw));all()}catch(e){console.warn(n,String(e))}}));document.body.dataset.ready=1;net()};
document.addEventListener('visibilitychange',async()=>{if(document.hidden||!M.kr)return;quotes('kr');quotes('us');swift();if(document.querySelector('dialog[open]'))return;try{const m=(await(await fetch('meta.json')).json())[0];if(m.date!==M.kr.meta.date||m.us&&m.us!==M.us?.meta.date)location.reload()}catch{}});
start();
}
