/* feat-feedback.js — 배프 앱 화면 피드백(2026.12.02) 반영분
   index.html 맨 끝(feat-auth.js · feat-outing.js 다음)에서 읽혀요. index.html 의 전역(S·SC·A·render 등)을 써요.

   1. 입력 자동화      시연('demo') 모드에서 회원가입·선생님 등록을 열면 이름을 뺀 나머지 칸을 기본값으로 채워요 (직접 바꿀 수 있어요)
   2. 전화번호 형식    숫자만 눌러도 010-1234-5678 처럼 '-' 자리가 고정돼요 (inputmode="tel" 칸 모두)
   3. 주소 검색        카카오 주소·장소 검색으로 '서천'처럼 일부만 써도 후보 목록이 떠요 (쓰는 동안 바로 찾아요)
                      카카오 키가 없거나 막히면 예전처럼 앱에 들어 있는 주소 목록에서 찾아요
   4. 키오스크 연습    app-config.js 의 BAEP_KIOSK_URL 주소를 앱 안에서 열어요. 비어 있으면 practice.html 의 키오스크 연습
   5. 결제            '누가 결제할까요?' 단계를 없애요 (신청한 사람이 바로 결제)
   6. 수업 예약        2:1 수업(배움님 두 분이 함께) 고르기
   7. 장소 협의        '예약 후 프렌드와 장소 정하기' → 프렌드가 제안 → 배움님이 좋다고 하면 확정
   8. 프렌드 수락      '바로수락'(열어둔 시간)과 '수락하기'(원하는 날짜 요청 → 가능한지 확인 후 수락) 구분 */
(function(){
'use strict';
if(window.__BAEP_FB_LOADED)return;window.__BAEP_FB_LOADED=true;
if(typeof S==='undefined'||typeof SC==='undefined'||typeof A==='undefined'||typeof render!=='function'){console.warn('[feat-feedback] 앱 본문을 찾지 못해 건너뛰어요');return}
const E=v=>(typeof esc==='function'?esc(v):String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'));
const T=(m,ms)=>{try{toast(m,ms)}catch(e){}};
const PH=()=>document.getElementById('phone');
const digits=n=>{let x='';for(let i=0;i<n;i++)x+=Math.floor(Math.random()*10);return x};

/* ===================== 1. 입력 자동화 (시연 모드) ===================== */
const DEF_ROAD=(typeof ROADS!=='undefined'&&ROADS[0])||['경기 수원시 영통구 청명로 21','영통동 1012-3','청명마을 주공아파트','수원시','영통구','영통동',37.2562,127.0668];
function fillSenior(){const s=S.sr,soc=!!window.BAEP_SOCIAL;
 if(!soc){s.name='';if(!s.id)s.id='baep'+digits(4);if(!s.pw){s.pw='123456';s.pw2='123456'}}
 if(!s.phone)s.phone='010-2345-6789';S.sms.ph=s.phone;
 if(!(s.age>=50))s.age=74;
 if(!s.road){Object.assign(s,{road:DEF_ROAD[0],jibun:DEF_ROAD[1],city:DEF_ROAD[3],gu:DEF_ROAD[4],dong:DEF_ROAD[5],apt:'401동 1203호',addr:DEF_ROAD[2],area:DEF_ROAD[5]+' '+DEF_ROAD[2]});try{setHome()}catch(e){}}
 if(!s.cphone)s.cphone='010-9876-5432';
 s.agree=[true,true,true];if(!s.topics||!s.topics.length)s.topics=['taxi']}
function fillFriend(){const u=S.tu,soc=!!window.BAEP_SOCIAL;
 if(!soc){u.name='';if(!u.id)u.id='baepfr'+digits(4);if(!u.pw){u.pw='123456';u.pw2='123456'}}
 Object.assign(u,{photo:u.photo||'sample',school:u.school||'경희대학교',major:u.major||'산업경영공학과',grade:u.grade||'3학년',age:u.age||'22',gender:u.gender||'여'});
 if(!u.road)Object.assign(u,{road:DEF_ROAD[0],jibun:DEF_ROAD[1],city:DEF_ROAD[3],gu:DEF_ROAD[4],dong:DEF_ROAD[5],area:DEF_ROAD[5]});
 if(!u.rad)u.rad=3;if(!u.wdays||!u.wdays.length)u.wdays=['수','토'];if(!u.times||!u.times.length)u.times=['14:00','16:00'];
 if(!u.topics||!u.topics.length)u.topics=['taxi','kiosk'];
 if(!u.intro)u.intro='참을성이 좋아요. 같은 걸 열 번 물어보셔도 웃으면서 다시 알려드려요.';
 if(!u.phone)u.phone='010-1234-5678';u.codeSent=false;u.phoneOk=true;   // 시연용: 기본 번호는 인증된 상태로 시작 (번호를 바꾸면 다시 인증해요)
 if(!u.bank)u.bank='국민은행';if(!u.acct)u.acct='12345678901';u.agree=[true,true]}
/* 인증은 '인증한 그 번호'에만 유효해요: 번호를 바꾸면 phoneOk 가 다시 false 가 돼요 */
function guardPhoneOk(u){if(!u||Object.getOwnPropertyDescriptor(u,'phoneOk')?.get)return;let ok=!!u.phoneOk,okPh=ok?u.phone:null;
 Object.defineProperty(u,'phoneOk',{configurable:true,enumerable:true,get(){return ok&&okPh===this.phone},set(v){ok=!!v;okPh=ok?this.phone:null}})}
guardPhoneOk(S.tu);
let phT=0;
document.addEventListener('input',e=>{if(e.target.id!=='tu-phone')return;clearTimeout(phT);
 phT=setTimeout(()=>{const shown=!!document.querySelector('[data-a="tu-code"]');if(shown===!S.tu.phoneOk)return;   // 화면과 인증 상태가 다르면 다시 그려요
  const pos=e.target.selectionStart;render();const el=document.getElementById('tu-phone');if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(x){}}},250)});
/* 인증 완료 뒤에도 번호를 바꿀 수 있게 '번호 바꾸기' 버튼 */
const _ts3=SC.tsign3;
SC.tsign3=()=>_ts3().replace(/(<div class="sms-ok">[\s\S]*?본인인증 완료<\/span>)(<\/div>)/,'$1<button class="link" data-a="tu-phone-change" style="margin-left:auto">번호 바꾸기</button>$2');
A['tu-phone-change']=()=>{S.tu.phoneOk=false;S.tu.codeSent=false;render();setTimeout(()=>{const el=document.getElementById('tu-phone');if(el){el.focus();el.select()}},60)};
const _join=A.join;
A.join=v=>{guardPhoneOk(S.tu);if(DEMO_MODE){try{v==='mentor'?fillFriend():fillSenior()}catch(e){console.warn(e)}}_join(v);S.payer='self'};

/* ===================== 2. 전화번호 형식 ===================== */
const fmtPhone=v=>{const d=String(v||'').replace(/\D/g,'').slice(0,11);
 if(d.length<4)return d;if(d.length<8)return d.slice(0,3)+'-'+d.slice(3);
 if(d.length===10&&!/^010/.test(d))return d.slice(0,3)+'-'+d.slice(3,6)+'-'+d.slice(6);   // 011-123-4567 같은 옛 번호
 return d.slice(0,3)+'-'+d.slice(3,7)+'-'+d.slice(7)};
const isTel=el=>el&&el.tagName==='INPUT'&&(el.getAttribute('inputmode')==='tel'||el.type==='tel');
/* 앱의 입력 처리(BIND)보다 먼저 값을 맞춰요 (capture) */
document.addEventListener('input',e=>{const el=e.target;if(!isTel(el))return;const v=el.value,f=fmtPhone(v);if(v===f)return;
 const atEnd=el.selectionStart===v.length;el.value=f;if(atEnd)try{el.setSelectionRange(f.length,f.length)}catch(x){}},true);
const markTel=()=>{const p=PH();if(!p)return;p.querySelectorAll('input').forEach(el=>{if(!isTel(el))return;el.maxLength=13;el.autocomplete='tel';if(/\d/.test(el.value)){const f=fmtPhone(el.value);if(f!==el.value)el.value=f}})};

/* ===================== 3. 주소 검색 (카카오) ===================== */
let KK=null,KK_FAIL=0;
function kakaoReady(){if(window.kakao&&kakao.maps&&kakao.maps.services)return Promise.resolve(true);
 const key=window.BAEP_KAKAO_JS_KEY;if(!key||Date.now()-KK_FAIL<60000)return Promise.resolve(false);if(KK)return KK;
 KK=new Promise(res=>{let done=false;const fin=v=>{if(done)return;done=true;clearTimeout(to);if(!v){KK_FAIL=Date.now();KK=null}res(v)};
  const to=setTimeout(()=>fin(false),5000);const sc=document.createElement('script');
  sc.src='https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&libraries=services&appkey='+encodeURIComponent(key);
  sc.onload=()=>{if(!window.kakao||!kakao.maps){fin(false);return}try{kakao.maps.load(()=>fin(!!kakao.maps.services))}catch(e){fin(false)}};
  sc.onerror=()=>fin(false);document.head.appendChild(sc)});
 return KK}
const SIDO={'서울':'서울시','부산':'부산시','대구':'대구시','인천':'인천시','광주':'광주시','대전':'대전시','울산':'울산시','세종':'세종시','세종특별자치시':'세종시'};
/* '경기 용인시 기흥구 서천동 750' → {city:'용인시',gu:'기흥구',dong:'서천동',rest:'750'} */
function splitAddr(a){const t=String(a||'').trim().split(/\s+/);if(t.length<2)return null;let city,gu,dong,i;
 if(/시$/.test(t[1])&&/구$/.test(t[2]||'')){city=t[1];gu=t[2];i=3}
 else if(/(구|군)$/.test(t[1])){city=SIDO[t[0]]||t[0];gu=t[1];i=2}
 else{city=t[1];gu='';i=2}
 dong=t[i]||'';return {city,gu,dong,rest:t.slice(i+1).join(' ')}}
const AK={};   // 접두어(sr·tu)별 검색 상태 {q, st:'loading'|'ok'|'empty'|'error'|'local', items:[]}
async function kSearch(q){const g=new kakao.maps.services.Geocoder(),ps=new kakao.maps.services.Places();
 const home=(typeof HOME!=='undefined'&&HOME&&isFinite(HOME.lat))?HOME:{lat:37.2560,lon:127.0665};
 const addr=new Promise(r=>{try{g.addressSearch(q,(rows,st)=>r(st===kakao.maps.services.Status.OK?rows:[]),{size:10})}catch(e){r([])}});
 const kw=new Promise(r=>{try{ps.keywordSearch(q,(rows,st)=>r(st===kakao.maps.services.Status.OK?rows:[]),{location:new kakao.maps.LatLng(home.lat,home.lon),size:15})}catch(e){r([])}});
 const [A1,K1]=await Promise.all([addr,kw]);const out=[],seen=new Set();
 A1.forEach(x=>{const j=x.address,rd=x.road_address;const full=(rd&&rd.address_name)||(j&&j.address_name)||x.address_name;const sp=splitAddr((j&&j.address_name)||x.address_name);if(!sp||!sp.dong)return;
  const it={title:full,sub:j&&rd?'지번 '+j.address_name.replace(/^\S+\s+/,''):(x.address_type==='REGION'?'동네 전체 · 아래에 상세주소를 적어요':''),road:full,jibun:j?(sp.dong+(sp.rest?' '+sp.rest:'')):'',name:(rd&&rd.building_name)||'',city:sp.city,gu:sp.gu,dong:sp.dong,lat:+x.y,lon:+x.x};
  if(!seen.has(it.title)){seen.add(it.title);out.push(it)}});
 const home1=K1.filter(x=>/아파트|주거|주택|빌라|오피스텔/.test(x.category_name||'')),other=K1.filter(x=>!home1.includes(x));
 home1.concat(other).forEach(x=>{const sp=splitAddr(x.address_name);if(!sp||!sp.dong)return;const road=x.road_address_name||x.address_name;
  const it={title:x.place_name,sub:road,road,jibun:sp.dong+(sp.rest?' '+sp.rest:''),name:x.place_name,city:sp.city,gu:sp.gu,dong:sp.dong,lat:+x.y,lon:+x.x};
  const k=it.title+'|'+road;if(!seen.has(k)){seen.add(k);out.push(it)}});
 return out.filter(it=>it.lat>=33&&it.lat<=39&&it.lon>=124&&it.lon<=132).slice(0,15)}
function localSearch(q){return (typeof addrSearch==='function'?addrSearch(q):[]).map(([r])=>({title:r[0],sub:'지번 '+r[1]+' · '+r[2],road:r[0],jibun:r[1],name:r[2],city:r[3],gu:r[4],dong:r[5],lat:r[6],lon:r[7]}))}
window.addrResHTML=p=>{const a=AK[p];if(!a||!a.q)return '';
 if(a.st==='loading')return `<p class="small muted" style="margin:0" role="status">주소를 찾고 있어요…</p>`;
 if(!a.items.length)return `<p class="small muted" style="margin:0" role="status">${a.st==='error'?'지금은 주소를 찾지 못했어요. 잠시 뒤 다시 찾아 주세요.':'찾은 주소가 없어요. 동 이름이나 도로명으로 다시 찾아보세요.'}</p>`;
 return `<div class="ares" role="list">${a.items.map((it,i)=>`<button role="listitem" data-a="kaddr-pick" data-v="${p}:${i}"><b>${E(it.title)}</b>${it.sub?`<small>${E(it.sub)}</small>`:''}</button>`).join('')}</div>`};
const paintRes=p=>{const box=document.getElementById(p+'-ares');if(box)box.innerHTML=window.addrResHTML(p)};
let qSeq=0;
async function runAddr(p,q){q=String(q||'').trim();S.aq=S.aq||{};S.aq[p]=q;if(S.ares)S.ares[p]=null;
 if(!q){AK[p]=null;paintRes(p);return}
 const id=++qSeq;AK[p]={q,st:'loading',items:[]};paintRes(p);
 let items=[],st='ok';
 if(await kakaoReady()){try{items=await kSearch(q)}catch(e){st='error'}}
 else{items=localSearch(q);st='local'}
 if(id!==qSeq||!AK[p]||AK[p].q!==q)return;   // 그사이 글자를 더 쳤어요
 AK[p]={q,st:items.length?st:(st==='error'?'error':'empty'),items};paintRes(p)}
A['addr-search']=p=>{const el=document.getElementById(p+'-q');const q=el?el.value:'';if(!q.trim()){T('동 이름이나 도로명을 적어 주세요');return}runAddr(p,q)};
let qT=0;
document.addEventListener('input',e=>{const m=e.target.id&&e.target.id.match(/^(sr|tu)-q$/);if(!m)return;clearTimeout(qT);const v=e.target.value;
 qT=setTimeout(()=>{if([...v.trim()].length>=2)runAddr(m[1],v);else{AK[m[1]]=null;paintRes(m[1])}},350)});
A['kaddr-pick']=v=>{const [p,i]=String(v).split(':');const a=AK[p];const it=a&&a.items[+i];if(!it)return;const o=p==='sr'?S.sr:S.tu;
 Object.assign(o,{road:it.road,jibun:it.jibun,city:it.city,gu:it.gu,dong:it.dong,apt:''});
 if(typeof DONGS!=='undefined'&&isFinite(it.lat)&&isFinite(it.lon))DONGS[it.dong]=[it.lat,it.lon];
 if(typeof ADDR!=='undefined'){ADDR[it.city]=ADDR[it.city]||{};const g=it.gu||it.city;ADDR[it.city][g]=ADDR[it.city][g]||[];if(!ADDR[it.city][g].includes(it.dong))ADDR[it.city][g].push(it.dong)}
 if(p==='sr'){o.addr=it.name||it.dong;o.area=(it.dong+' '+(it.name||'')).trim();try{setHome()}catch(e){}}else o.area=it.dong;
 AK[p]=null;if(S.ares)S.ares[p]=null;render();setTimeout(()=>document.getElementById(p+'-apt')?.focus(),60)};
const _reset=A['addr-reset'];A['addr-reset']=p=>{AK[p]=null;_reset(p)};

/* ===================== 4. 키오스크 연습 ===================== */
/* 주소가 비어 있으면 practice.html?run=kiosk (index.html 의 XK 에 kiosk 를 넣어 뒀어요) */
A.cwprac=v=>{if(!S.paid){A['prac-locked']();return}const url=String(window.BAEP_KIOSK_URL||'').trim();
 if(!url){A.xprac('kiosk-'+(v==='m'?'m':'f'));return}
 S.ad.practiceRuns++;document.querySelector('.pxo')?.remove();
 let src=url;try{const u=new URL(url,location.href);u.searchParams.set('mode',v==='m'?'practice':'test');u.searchParams.set('embed','1');src=u.href}catch(e){}
 const o=document.createElement('div');o.className='pxo tx';o.dataset.k='kiosk';
 o.innerHTML=`<div class="tx-bar"><b>키오스크 주문 연습</b><button class="tx-x" data-a="tx-exit">나가기</button></div><iframe title="키오스크 주문 연습" allow="autoplay; microphone" src="${E(src)}"></iframe>`;
 (PH()||document.body).appendChild(o)};
/* 바깥 키오스크 연습장이 결과를 보내 주면 숙지도에 넣어요 ({type:'baepu:practice-result', kind:'kiosk', success, solo}) */
addEventListener('message',e=>{const o=document.querySelector('.pxo.tx[data-k="kiosk"]');if(!o)return;const f=o.querySelector('iframe');if(!f||e.source!==f.contentWindow)return;
 const d=e.data;if(!d||typeof d!=='object'||d.kind!=='kiosk')return;
 if(d.type==='baepu:practice-result'){const s=S.skills.kiosk;if(s){s.last='방금 연습';
  if(d.steps&&typeof d.steps==='object'&&s.steps)Object.keys(s.steps).forEach(k=>{if(d.steps[k]===true)s.steps[k]=true});
  if(d.success===true)s.score=Math.min(100,s.score+(d.solo?15:6))}
  S.ad.practiceRuns++;render()}   // 결과 화면은 연습장이 보여 줘요. 창은 '끝내기'(practice-exit)나 나가기로 닫혀요
 if(d.type==='baepu:practice-exit'){o.remove();render()}});

/* ===================== 5. '누가 결제할까요?' 삭제 ===================== */
const PAYER_RE=/<div class="sec">누가 결제할까요\?<\/div><div class="seg">[\s\S]*?<\/div>/;
const _scPay=SC.pay;
SC.pay=()=>{if(S.payer==='child'){S.payer='self';S.childSent=false}return _scPay().replace(PAYER_RE,'')};
const _who=A['sr-who'];A['sr-who']=v=>{_who(v);S.payer='self'};
const _payer=A.payer;A.payer=()=>{S.payer='self';S.childSent=false;render()};

/* ===================== 6. 2:1 수업 ===================== */
if(S.pair===undefined)S.pair=false;
const _detail=SC.detail;
SC.detail=()=>{let h=_detail();if(!S.slot)return h;
 const seg=`<div class="sec">${I('users')}함께 배우는 사람</div>
 <div class="durs pairs"><button class="dur${S.pair?'':' on'}" data-a="pair" data-v="0" aria-pressed="${!S.pair}"><b>1:1 수업</b><span class="tabnum">혼자 배워요</span><small>프렌드 1명 · 배움님 1명</small></button>
 <button class="dur${S.pair?' on':''}" data-a="pair" data-v="1" aria-pressed="${!!S.pair}"><b>2:1 수업</b><span class="tabnum">둘이 함께</span><small>배우자·친구와 같이 · 2명 요금</small></button></div>`;
 return h.replace(/(<div class="durs">[\s\S]*?<\/div>)(\s*<\/main>)/,`$1${seg}$2`)};
A.pair=v=>{S.pair=v==='1';render()};

/* ===================== 택시 연습 안내 (미션 = 아주대병원까지 따라 하기 · 자유 = 아무 장소나) ===================== */
const _prac=SC.practice;
SC.practice=()=>{let h=_prac();
 return h.replace(/(<div class="pr-card"><div class="pr-top">[\s\S]*?<b>택시 부르기[\s\S]*?<b>미션 연습<\/b><small>)할 일을 따라 해요(<\/small>[\s\S]*?<b>자유 연습<\/b><small>)[^<]*(<\/small>)/,'$1아주대병원까지 따라 해요$2가고 싶은 곳 아무 데나$3')};

/* ===================== 7. 장소 협의 ===================== */
const TALK_STEPS=`<ol class="fb-steps"><li>지금 예약하고 결제해요</li><li>프렌드가 하루 안에 만날 곳을 제안해요 (배움님 댁 · 주민센터 · 복지관처럼 조용하고 사람이 있는 곳)</li><li>배움님이 <b>좋아요</b>를 누르면 장소가 정해져요. 다른 곳이 좋으면 다시 부탁할 수 있어요</li><li>수업 하루 전까지 정해지지 않으면 고객센터(1588-0000)가 전화로 도와드려요</li></ol>`;
const _place=SC.place;
SC.place=()=>{if(DEMO_MODE&&!S.place)S.place='home';   // 시연: '우리 집'을 미리 골라 둬요
 let h=_place();if(S.place==='talk')h=h.replace(/(data-a="place" data-v="talk">[\s\S]*?<\/button>)/,`$1<div class="note small fb-talk">${TALK_STEPS}</div>`);return h};
/* 협의로 정해진 이름 (plT 가 씀) */
window.placeTalkName=()=>{const b=S.booking;return b&&b.place==='talk'&&b.placeTalk&&b.placeTalk.st==='ok'?b.placeTalk.name:''};
const PT=()=>{const b=S.booking;if(!b||b.place!=='talk')return null;b.placeTalk=b.placeTalk||{st:'wait',prop:'',name:''};return b.placeTalk};
/* 요청 문서에서 프렌드 제안을 읽어 와요 (이 기기 안 요청 · 서버 요청) */
async function pullTalk(){const b=S.booking,t=PT();if(!t||!b.rid||t.st==='ok')return;let d=null;
 try{if(!b.remote){d=(typeof lreqAll==='function'?lreqAll():{})[b.rid]||null}
  else if(typeof myDB==='function'){const db=await myDB();if(db){const sn=await db.doc('baep_requests/'+b.rid).get();d=sn.exists?sn.data():null}}}catch(e){}
 if(!d)return;if(d.placeSt==='prop'&&d.placeProp&&(t.st!=='prop'||t.prop!==d.placeProp)){Object.assign(t,{st:'prop',prop:String(d.placeProp).slice(0,80)});try{noti('장소 제안',`프렌드가 '${t.prop}'에서 만나자고 했어요`)}catch(e){}render()}}
/* 실시간 반영: 요청 문서를 지켜보다가 상대가 바꾸면 바로 화면에 넣어요
   배움님: 프렌드의 제안(placeSt 'prop')  ·  프렌드: 배움님의 답(placeSt 'ok' / 'again') */
let WT={key:'',un:null};
function stopWatch(){if(WT.un){try{WT.un()}catch(e){}}WT={key:'',un:null}}
function onTalkDoc(d){if(!d)return;
 const b=S.booking,t=PT();
 if(t&&b&&t.st!=='ok'&&d.placeSt==='prop'&&d.placeProp&&(t.st!=='prop'||t.prop!==d.placeProp)){Object.assign(t,{st:'prop',prop:String(d.placeProp).slice(0,80)});try{noti('장소 제안',`프렌드가 '${t.prop}'에서 만나자고 했어요`)}catch(e){}render();return}
 const c=S.tc;if(c&&c.pk==='talk'&&c.talk){
  if(d.placeSt==='ok'&&c.talk.st!=='ok'){c.talk={st:'ok',prop:String(d.place||c.talk.prop||'').slice(0,80)};c.place=c.talk.prop;try{tnoti('장소가 정해졌어요',`${c.who} 배움님이 '${c.talk.prop}'에서 만나자고 했어요`)}catch(e){}render()}
  else if(d.placeSt==='again'&&c.talk.st==='prop'){c.talk={st:'wait',prop:'',again:true};try{tnoti('다른 장소를 부탁했어요',`${c.who} 배움님이 다른 곳을 원해요. 다시 제안해 주세요`)}catch(e){}render()}}}
function ensureWatch(){let rid=null,remote=false;
 const b=S.booking,t=PT();if(t&&b.rid&&t.st!=='ok'&&S.role!=='mentor'){rid=b.rid;remote=!!b.remote}
 const c=S.tc;if(!rid&&c&&c.pk==='talk'&&c.rid&&S.role==='mentor'&&(!c.talk||c.talk.st!=='ok')){rid=c.rid;remote=!!c.remote}
 const key=rid?(remote?'r:':'l:')+rid:'';if(key===WT.key)return;stopWatch();if(!rid)return;WT.key=key;
 if(!remote){WT.un=lreqOn(all=>onTalkDoc(all[rid]));return}
 myDB().then(db=>{if(!db||WT.key!==key)return;try{const un=db.doc('baep_requests/'+rid).onSnapshot(sn=>onTalkDoc(sn.exists?sn.data():null),e=>console.warn('[배프] 장소 협의 지켜보기 실패',e));if(WT.key===key)WT.un=un;else un()}catch(e){console.warn(e)}})}
const talkCard=()=>{const t=PT();if(!t)return '';const tn=(tutor(S.booking.tid)||{name:'프렌드'}).name;
 if(t.st==='ok')return `<div class="card fb-place ok">${I('check')}<span><b>만날 곳이 정해졌어요</b><small>${E(t.name)}</small></span></div>`;
 if(t.st==='prop')return `<div class="card fb-place"><span class="c-pill">장소 제안</span><b>${E(tn)} 프렌드가<br>'${E(t.prop)}'에서 만나자고 해요</b>
  <div class="row2"><button class="btn ghost" data-a="talk-no">다른 곳이 좋아요</button><button class="btn y" data-a="talk-ok">이 장소로 할게요</button></div></div>`;
 return `<div class="card fb-place"><span class="c-pill">장소 정하는 중</span><b>${E(tn)} 프렌드가 만날 곳을<br>제안하면 알려드릴게요</b><span class="small muted">${t.asked?'다른 곳을 부탁했어요. ':''}보통 하루 안에 와요</span>
  ${demo([['프렌드가 장소 제안','talk-demo']])}</div>`};
A['talk-ok']=()=>{const t=PT();if(!t||!t.prop)return;Object.assign(t,{st:'ok',name:t.prop});const b=S.booking;
 if(b.rid)reqUpdate(b.rid,{placeSt:'ok',place:t.prop,updated:Date.now()},!!b.remote);render();T(`'${t.prop}'에서 만나요`)};
A['talk-no']=()=>{const t=PT();if(!t)return;Object.assign(t,{st:'wait',prop:'',asked:true});const b=S.booking;
 if(b.rid)reqUpdate(b.rid,{placeSt:'again',updated:Date.now()},!!b.remote);render();T('프렌드에게 다른 장소를 부탁했어요')};
A['talk-demo']=()=>{const t=PT();if(!t)return;Object.assign(t,{st:'prop',prop:t.asked?'영통도서관 1층 쉼터':'영통동 행정복지센터 1층 카페'});try{noti('장소 제안',`프렌드가 '${t.prop}'에서 만나자고 했어요`)}catch(e){}render()};
const _home=SC.home;
SC.home=()=>{let h=_home();if(PT()&&hstate()==='before'){const at=h.indexOf('</button>',h.indexOf('class="next"'));if(at>0)h=h.slice(0,at+9)+talkCard()+h.slice(at+9);setTimeout(pullTalk,0)}return h};
const _done=SC.done;
SC.done=()=>{let h=_done();if(PT()){const at='<div class="card smscard">';if(h.includes(at))h=h.replace(at,talkCard()+at);setTimeout(pullTalk,0)}return h};
/* 프렌드: 장소 제안 보내기 */
const FPLACES=['배움님 댁','영통동 행정복지센터 1층 카페','영통종합사회복지관 로비','영통도서관 1층 쉼터'];
const _thome=SC.thome;
SC.thome=()=>{let h=_thome();const c=S.tc;if(!c||c.pk!=='talk'||!['pay','conf','today'].includes(c.st))return h;
 c.talk=c.talk||{st:c.placeSt==='ok'?'ok':c.placeSt==='prop'?'prop':'wait',prop:c.placeSt==='ok'||c.placeSt==='prop'?(c.placeProp||''):''};const t=c.talk;
 const card=t.st==='ok'?`<div class="card fb-place ok">${I('check')}<span><b>만날 곳이 정해졌어요</b><small>${E(t.prop)}</small></span></div>`
  :t.st==='prop'?`<div class="card fb-place"><span class="c-pill">제안 보냄</span><b>'${E(t.prop)}'을(를) 제안했어요</b><span class="small muted">${E(c.who)} 배움님이 좋다고 하면 알려드려요</span><button class="link" data-a="ftalk-edit">다시 고르기</button></div>`
  :`<div class="card fb-place"><span class="c-pill">${t.again?'다른 장소를 원해요':'장소 제안이 필요해요'}</span><b>${E(c.who)} 배움님이 ${t.again?'다른 곳에서 만나고 싶어 해요':'만날 곳을<br>정해 달라고 했어요'}</b>
   <span class="small muted">조용하고 사람이 있는 곳을 골라 주세요. 배움님 휴대폰 와이파이가 되는 곳이면 더 좋아요</span>
   <div class="chips">${FPLACES.map(x=>`<button class="chip${t.pick===x?' on':''}" data-a="ftalk-pick" data-v="${E(x)}">${E(x)}</button>`).join('')}</div>
   <input id="ftalk-txt" placeholder="직접 적기 (예: ○○아파트 관리사무소 앞)" value="${E(t.pick&&!FPLACES.includes(t.pick)?t.pick:'')}" maxlength="80">
   <button class="btn b" data-a="ftalk-send">이 장소 제안하기</button></div>`;
 const at='<button class="link" data-a="go" data-v="feedback">앱이 불편하면 알려주세요</button></main>';
 return h.includes(at)?h.replace(at,card+at):h};
A['ftalk-pick']=v=>{const c=S.tc;if(!c)return;c.talk=c.talk||{st:'wait',prop:''};c.talk.pick=v;render()};
A['ftalk-edit']=()=>{const c=S.tc;if(!c||!c.talk)return;c.talk.st='wait';render()};
A['ftalk-send']=()=>{const c=S.tc;if(!c)return;const el=document.getElementById('ftalk-txt');const v=((el&&el.value.trim())||(c.talk&&c.talk.pick)||'').slice(0,80);
 if(!v){T('만날 곳을 고르거나 적어 주세요');return}c.talk={st:'prop',prop:v};
 if(c.rid)reqUpdate(c.rid,{placeSt:'prop',placeProp:v,updated:Date.now()},!!c.remote);
 render();T('배움님께 장소를 제안했어요')};

/* ===================== 8. 프렌드: 바로수락 / 수락하기 ===================== */
let ACC=null;
function accSheet(){document.querySelectorAll('.fb-acc').forEach(x=>x.remove());if(!ACC)return;const r=S.reqs.find(x=>x.id===ACC.id);if(!r){ACC=null;return}
 const el=document.createElement('div');el.className='ovl fb-acc';
 el.innerHTML=`<div class="dsheet" role="dialog" aria-label="수락 확인"><div class="grab"></div>
 <h3>이 날짜에 수업할 수 있나요?</h3><p class="small muted" style="margin:0">배움님이 원하는 날짜라 프렌드님 일정을 먼저 확인해 주세요</p>
 <div class="card"><b class="tw">${when(r.day,range(r.time,r.dur))}</b><div class="small muted">${E(r.who)} 배움님 · ${durL(r.dur,r.pair)} · ${E(r.place)}</div></div>
 <button class="opt${ACC.ok?' on':''}" data-a="acc-check"><span class="oi">${I(ACC.ok?'check':'cal')}</span><span><b>이 시간에 다른 일정이 없어요</b><small>가는 시간까지 생각해 주세요</small></span></button>
 <div class="row2"><button class="btn ghost" data-a="acc-close">돌아가기</button><button class="btn b" data-a="acc-ok" ${ACC.ok?'':'disabled'}>수락하기</button></div></div>`;
 el.addEventListener('click',e=>{if(e.target===el){ACC=null;accSheet()}});(PH()||document.body).appendChild(el)}
const _acc=A['t-accept'];
A['t-accept']=v=>{const r=S.reqs.find(x=>x.id===v);if(!r)return;if(r.inst){_acc(v);return}ACC={id:v,ok:false};accSheet()};
A['acc-check']=()=>{if(!ACC)return;ACC.ok=!ACC.ok;accSheet()};
A['acc-close']=()=>{ACC=null;accSheet()};
A['acc-ok']=()=>{if(!ACC||!ACC.ok)return;const id=ACC.id;ACC=null;accSheet();_acc(id)};

/* ===================== 그리기 뒤처리 ===================== */
const _render=render;
render=function(){_render.apply(this,arguments);try{markTel()}catch(e){}try{ensureWatch()}catch(e){}if(!['thome','treqs'].includes(S.screen)&&ACC){ACC=null;accSheet()}};
window.addEventListener('load',()=>{try{markTel()}catch(e){}});

/* 작은 모양 */
const st=document.createElement('style');st.textContent=`
.fb-steps{margin:.2em 0 0;padding-left:1.25em;display:flex;flex-direction:column;gap:.25em}
.fb-talk{margin-top:-.2em}
.fb-place{display:flex;flex-direction:column;gap:.55em}
.fb-place.ok{flex-direction:row;align-items:center;gap:.6em}
.fb-place.ok span{display:flex;flex-direction:column}
.fb-place input{font:inherit;padding:.7em .85em;border:1.5px solid var(--line);border-radius:14px;background:var(--paper);color:var(--ink)}
.fb-place .chips{display:flex;flex-wrap:wrap;gap:.4em}
.fb-acc .dsheet{display:flex;flex-direction:column;gap:.7em}
.durs.pairs .dur span.tabnum{font-weight:700}
`;document.head.appendChild(st);
})();
